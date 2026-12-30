-- Koya Proposals: once a manager has decided on a proposal, later submissions go to that manager.
-- Run once in Supabase, after 0006: SQL Editor > New query > paste all of this > Run.

begin;

-- Who decided on this proposal last, if they can still decide. Nobody, before the first decision, or once
-- they are deactivated or have another role. Cancelled approvals count: the same person knows the proposal.
create function private.usual_reviewer(p_proposal uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.id
  from (select decided_by from public.proposal_reviews
    where proposal_id = p_proposal and decision is not null order by decided_at desc limit 1) latest
  join public.profiles m on m.id = latest.decided_by and m.role = 'manager' and m.is_active
  join public.proposals p on p.id = p_proposal and m.id not in (p.created_by, p.owner_id)
$$;


-- As in 0004, except that a proposal with a usual reviewer emails only them. Any manager can still decide.
create or replace function public.start_notices(p_actor uuid, p_review uuid, p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor_name text := (select full_name from public.profiles where id = p_actor and is_active);
  v_proposal public.proposals;
  v public.proposal_reviews;
  v_reviewer uuid;
  v_people uuid[];
  v_emails jsonb;
begin
  select * into v_proposal from public.proposals
  where id = (select proposal_id from public.proposal_reviews where id = p_review) for update;
  if not found then return jsonb_build_object('error', 'review_not_found'); end if;
  select * into v from public.proposal_reviews where id = p_review;

  if p_kind = 'manager_notice' then
    if v_actor_name is null or p_actor <> v_proposal.owner_id then return jsonb_build_object('error', 'not_allowed'); end if;
    if v.voided_at is not null or v.decision is not null then return jsonb_build_object('error', 'not_waiting'); end if;
    v_reviewer := private.usual_reviewer(v_proposal.id);
    v_people := array(select id from public.profiles where role = 'manager' and is_active
      and id not in (v_proposal.created_by, v_proposal.owner_id, v.submitted_by)
      and (v_reviewer is null or id = v_reviewer));
    -- An email that failed to reach someone who no longer has to decide shouldn't count as a problem any more.
    -- It stays in the table and the activity, but no longer belongs to this submission.
    update public.email_sends set review_id = null where review_id = p_review and kind = 'manager_notice'
      and state in ('failed', 'unknown') and recipient_id <> all (v_people);
    if cardinality(v_people) = 0 then
      update public.proposals set last_problem = jsonb_build_object('code', 'no_manager',
        'message', 'There''s no manager to approve this yet. Ask an admin to add one, then choose Email again.',
        'detail', 'No active profile has the role manager.')
      where id = v_proposal.id;
      insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level)
      values (v_proposal.id, p_actor, v_actor_name, 'no_manager', 'Nobody was emailed, because there is no active manager', 'warning');
      return jsonb_build_object('emails', '[]'::jsonb);
    end if;
  elsif p_kind = 'decision_notice' then
    if private.manager_name(p_actor) is null then return jsonb_build_object('error', 'not_a_manager'); end if;
    if v.voided_at is not null or v.decision is null then return jsonb_build_object('error', 'not_waiting'); end if;
    v_people := array(select id from public.profiles where id = v_proposal.owner_id and is_active);
  else raise exception 'invalid_kind';
  end if;

  with reserved as (
    insert into public.email_sends (proposal_id, review_id, recipient_id, kind, to_email, to_name, created_by)
    select v_proposal.id, p_review, p.id, p_kind, p.email, p.full_name, p_actor
    from public.profiles p where p.id = any(v_people) and not exists (
      select 1 from public.email_sends e where e.review_id = p_review and e.recipient_id = p.id and e.kind = p_kind
        and (e.state = 'sent' or (e.state = 'sending' and e.updated_at > now() - interval '2 minutes')))
    returning id, to_email, to_name
  ) select coalesce(jsonb_agg(jsonb_build_object('id', id, 'email', to_email, 'name', to_name)), '[]') into v_emails from reserved;

  update public.proposals set last_problem = null where id = v_proposal.id and last_problem->>'code' in ('no_manager', 'manager_left');
  return jsonb_build_object('emails', v_emails);
end $$;


-- As in 0004, with who is reviewing each waiting proposal.
create or replace function public.list_reviews(p_actor uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with rows as (
    select r.*, jsonb_build_object(
      'id', r.id,
      'companyName', r.snapshot->'details'->>'company_name',
      'clientName', r.snapshot->'details'->>'client_name',
      'salespersonName', r.submitted_by_name,
      'price', r.snapshot->'details'->>'estimated_pricing',
      'submittedAt', r.submitted_at,
      'decision', r.decision,
      'decidedAt', r.decided_at,
      'decidedByName', r.decided_by_name,
      'reviewer', (select jsonb_build_object('name', m.full_name, 'isYou', m.id = p_actor)
        from public.profiles m where m.id = private.usual_reviewer(p.id) and r.decision is null),
      'isCancelled', r.voided_at is not null,
      'isOwn', p_actor in (p.created_by, p.owner_id, r.submitted_by),
      'notEmailed', r.decision is not null and r.voided_at is null and not exists (
        select 1 from public.email_sends e where e.review_id = r.id and e.kind = 'decision_notice'
          and (e.state = 'sent' or (e.state = 'sending' and e.updated_at > now() - interval '2 minutes')))
    ) as item
    from public.proposal_reviews r join public.proposals p on p.id = r.proposal_id
    where private.manager_name(p_actor) is not null
  )
  select jsonb_build_object(
    'waiting', (select coalesce(jsonb_agg(item order by submitted_at), '[]') from rows
      where decision is null and voided_at is null),
    'decided', (select coalesce(jsonb_agg(item order by decided_at desc), '[]') from (
      select item, decided_at from rows where decision is not null order by decided_at desc limit 50) latest)
  )
$$;


-- If the only manager who was told leaves while a proposal waits, nobody would know about it. So the
-- salesperson is told, and "Email again" then reaches everyone who can still decide.
create function private.report_manager_left() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_proposal uuid;
begin
  for v_proposal in
    select r.proposal_id from public.proposal_reviews r
    where r.decision is null and r.voided_at is null
      and exists (select 1 from public.email_sends e
        where e.review_id = r.id and e.kind = 'manager_notice' and e.recipient_id = new.id and e.state <> 'failed')
      and not exists (select 1 from public.email_sends e join public.profiles m on m.id = e.recipient_id
        where e.review_id = r.id and e.kind = 'manager_notice' and e.state in ('sending', 'sent')
          and m.role = 'manager' and m.is_active)
  loop
    update public.proposals set last_problem = jsonb_build_object('code', 'manager_left',
      'message', new.full_name || ' was emailed about this, but can''t approve proposals any more.',
      'detail', 'Their account was deactivated or given another role while this proposal was waiting.')
    where id = v_proposal;
    insert into public.activity_log (proposal_id, subject_id, actor_name, event, message, level)
    values (v_proposal, new.id, 'Koya Proposals', 'manager_left',
      new.full_name || ' can''t approve this any more, and no other manager was emailed', 'warning');
  end loop;
  return null;
end $$;

create trigger report_manager_left after update on public.profiles
  for each row when (old.role = 'manager' and old.is_active and not (new.role = 'manager' and new.is_active))
  execute function private.report_manager_left();


-- Replaced functions keep their access rules, so only the new ones need closing.
revoke execute on function private.usual_reviewer(uuid), private.report_manager_left() from public;

commit;
