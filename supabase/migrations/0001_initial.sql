-- Koya Proposals: tables and security rules.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Everything is one transaction, so if any line fails, nothing is changed.

begin;

-- New functions are callable by everyone unless we say otherwise. This closes that
-- for every function created from here on, before any exists.
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- Helpers live here, out of reach of the Supabase API.
create schema private;


-- 1. Tables ------------------------------------------------------------------

create table public.profiles (
  -- "restrict": an account with a profile can't be deleted, only deactivated.
  id uuid primary key references auth.users (id) on delete restrict,
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  email text not null check (length(email) between 3 and 254),
  role text not null check (role in ('salesperson', 'manager', 'admin')),
  is_active boolean not null default true,
  deactivated_at timestamptz,
  is_demo boolean not null default false,
  added_by uuid references public.profiles (id),
  password_set_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (is_active = (deactivated_at is null))
);
create unique index profiles_email_key on public.profiles (lower(email));

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  -- created_by never changes. owner_id does, when a proposal is reassigned.
  created_by uuid not null references public.profiles (id),
  owner_id uuid not null references public.profiles (id),
  salesperson_name text not null,
  status text not null default 'draft' check (status in
    ('draft', 'needs_input', 'pending_approval', 'approved', 'rejected', 'sent', 'delivery_failed')),

  client_name text not null check (length(trim(client_name)) between 1 and 200),
  client_email text not null check (length(client_email) between 3 and 254),
  company_name text not null check (length(trim(company_name)) between 1 and 200),
  date_of_call date not null,
  client_needs_summary text not null check (length(trim(client_needs_summary)) between 1 and 10000),
  -- Empty means "not provided", which the app shows as a gap.
  project_scope text not null default '' check (length(project_scope) <= 10000),
  goals_and_objectives text not null default '' check (length(goals_and_objectives) <= 10000),
  recommended_services text not null default '' check (length(recommended_services) <= 10000),
  proposed_timeline text not null default '' check (length(proposed_timeline) <= 500),
  estimated_pricing text not null default '' check (length(estimated_pricing) <= 500),
  supporting_material text not null default '' check (length(supporting_material) <= 20000),

  content_version integer not null default 1,
  busy_action text,
  busy_since timestamptz,
  last_problem jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((busy_action is null) = (busy_since is null))
);
create index proposals_owner_idx on public.proposals (owner_id, updated_at desc);
create index proposals_created_by_idx on public.proposals (created_by);

create table public.proposal_sections (
  proposal_id uuid not null references public.proposals (id),
  key text not null check (key in
    ('introduction', 'proposed_solution', 'deliverables', 'timeline', 'pricing', 'next_steps')),
  body text not null check (length(trim(body)) between 1 and 20000),
  written_by text not null check (written_by in ('claude', 'person')),
  checks jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key (proposal_id, key)
);

create table public.proposal_reviews (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id),
  content_version integer not null,
  snapshot jsonb not null,
  submitted_by uuid not null references public.profiles (id),
  submitted_at timestamptz not null default now(),
  decision text check (decision in ('approved', 'rejected')),
  decided_by uuid references public.profiles (id),
  decided_at timestamptz,
  comment text check (length(comment) <= 5000),
  share_token text unique check (length(share_token) >= 40),
  voided_at timestamptz,
  check ((decision is null) = (decided_by is null)),
  check ((decision is null) = (decided_at is null)),
  check (decided_by <> submitted_by),
  check (decision is distinct from 'rejected' or length(trim(coalesce(comment, ''))) > 0),
  -- Only an approved proposal has a client link.
  check ((decision is not distinct from 'approved') = (share_token is not null))
);
create index proposal_reviews_proposal_idx on public.proposal_reviews (proposal_id, submitted_at desc);
-- A proposal can only be waiting for one decision at a time.
create unique index proposal_reviews_one_waiting on public.proposal_reviews (proposal_id)
  where decision is null and voided_at is null;

create table public.email_sends (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid references public.proposals (id),
  review_id uuid references public.proposal_reviews (id),
  recipient_id uuid references public.profiles (id),
  kind text not null check (kind in ('manager_notice', 'decision_notice', 'client', 'invite')),
  to_email text not null,
  state text not null default 'sending' check (state in ('sending', 'sent', 'failed', 'unknown')),
  message_id text,
  error_detail text,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- An invitation is about a person. Every other email is about a proposal.
  check ((kind = 'invite') = (proposal_id is null)),
  check (kind <> 'invite' or recipient_id is not null)
);
create index email_sends_proposal_idx on public.email_sends (proposal_id, created_at desc);
create index email_sends_daily_cap_idx on public.email_sends (created_by, kind, created_at desc);
-- The duplicate protection: one client email per proposal, enforced by the database.
create unique index email_sends_one_client_email on public.email_sends (proposal_id)
  where kind = 'client' and state in ('sending', 'sent', 'unknown');

create table public.activity_log (
  id bigint generated always as identity primary key,
  proposal_id uuid references public.proposals (id),
  -- The person a Team action was about, e.g. who was deactivated.
  subject_id uuid references public.profiles (id),
  actor_id uuid references public.profiles (id),
  actor_name text not null,
  event text not null,
  message text not null,
  level text not null default 'info' check (level in ('info', 'warning', 'error')),
  error_detail text,
  created_at timestamptz not null default now()
);
create index activity_log_proposal_idx on public.activity_log (proposal_id, id desc);
create index activity_log_team_idx on public.activity_log (id desc) where proposal_id is null;

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id),
  proposal_id uuid references public.proposals (id),
  kind text not null check (kind in ('draft', 'section')),
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  outcome text not null,
  created_at timestamptz not null default now()
);
create index ai_usage_daily_cap_idx on public.ai_usage (user_id, created_at desc);


-- 2. Rules the tables keep by themselves --------------------------------------

create function private.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger set_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.proposals
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.proposal_sections
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.email_sends
  for each row execute function private.set_updated_at();

create function private.keep_one_active_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.role = 'admin' and new.is_active then
    return new;
  end if;
  -- One at a time, so two admins can't remove each other at the same moment.
  perform pg_advisory_xact_lock(hashtext('koya.keep_one_active_admin'));
  if not exists (
    select 1 from public.profiles
    where role = 'admin' and is_active and id <> old.id
  ) then
    raise exception 'last_active_admin' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end $$;

create trigger keep_one_active_admin before update or delete on public.profiles
  for each row when (old.role = 'admin' and old.is_active)
  execute function private.keep_one_active_admin();

create function private.keep_creator() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'created_by_cannot_change' using errcode = 'P0001';
end $$;

create trigger keep_creator before update on public.proposals
  for each row when (old.created_by is distinct from new.created_by)
  execute function private.keep_creator();


-- 3. Who may read what (row level security) -------------------------------------

-- The logged-in person's role, or nothing if they are deactivated.
create function private.active_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid()) and is_active
$$;

create function private.can_read_proposal(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case private.active_role()
    when 'salesperson' then exists (
      select 1 from public.proposals where id = target and owner_id = (select auth.uid()))
    when 'manager' then exists (
      select 1 from public.proposal_reviews where proposal_id = target)
    else false
  end
$$;

alter table public.profiles enable row level security;
alter table public.proposals enable row level security;
alter table public.proposal_sections enable row level security;
alter table public.proposal_reviews enable row level security;
alter table public.email_sends enable row level security;
alter table public.activity_log enable row level security;
alter table public.ai_usage enable row level security;

create policy "own profile, or everyone for admins and managers" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.active_role()) in ('admin', 'manager'));

create policy "readable proposals" on public.proposals
  for select to authenticated using (private.can_read_proposal(id));
create policy "sections of readable proposals" on public.proposal_sections
  for select to authenticated using (private.can_read_proposal(proposal_id));
create policy "reviews of readable proposals" on public.proposal_reviews
  for select to authenticated using (private.can_read_proposal(proposal_id));

create policy "emails of readable proposals, or invitations for admins" on public.email_sends
  for select to authenticated using (
    case when proposal_id is null then (select private.active_role()) = 'admin'
    else private.can_read_proposal(proposal_id) end);
create policy "activity of readable proposals, or team activity for admins" on public.activity_log
  for select to authenticated using (
    case when proposal_id is null then (select private.active_role()) = 'admin'
    else private.can_read_proposal(proposal_id) end);
-- ai_usage has no policy, so only the server can read it.


-- 4. Access ---------------------------------------------------------------------
-- Start from nothing, then allow exactly what is needed. Logged-in people can only
-- read; every write goes through our server.

revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

grant usage on schema public to authenticated, service_role;
grant select on public.profiles, public.proposals, public.proposal_sections,
  public.proposal_reviews, public.email_sends, public.activity_log to authenticated;

revoke all on all tables in schema public from service_role;
grant select, insert, update on public.profiles, public.proposals, public.proposal_reviews,
  public.email_sends to service_role;
grant select, insert, update, delete on public.proposal_sections to service_role;
-- History is only ever added to, never changed or removed.
grant select, insert on public.activity_log, public.ai_usage to service_role;

grant usage on schema private to authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.active_role(), private.can_read_proposal(uuid) to authenticated;

commit;
