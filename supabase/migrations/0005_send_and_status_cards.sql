-- Koya Proposals: sending to the client once, the proposals list, and deleting drafts.
-- Run once in Supabase, after 0004: SQL Editor > New query > paste all of this > Run.

begin;

-- 1. Sending to the client ------------------------------------------------------

-- An email still marked "sending" after 3 minutes lost its server. Nobody can say whether it went.
create function private.is_unconfirmed(p_email public.email_sends) returns boolean
language sql stable set search_path = '' as $$
  select p_email.state = 'unknown'
    or (p_email.state = 'sending' and p_email.updated_at < now() - interval '3 minutes')
$$;

-- Reserves the one email a client may get for a proposal, before anything is sent. A second click
-- finds the reservation and is refused. The unique index email_sends_one_client_email is the backstop.
create function public.start_client_email(
  p_actor uuid, p_proposal uuid, p_review uuid, p_daily_limit integer
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v public.proposals;
  v_review public.proposal_reviews;
  v_earlier public.email_sends;
  v_email uuid;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  select * into v from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;

  select * into v_earlier from public.email_sends
  where proposal_id = p_proposal and kind = 'client' and state <> 'failed';
  if found then
    return jsonb_build_object('error', case
      when v_earlier.state = 'sent' then 'already_sent_once'
      when private.is_unconfirmed(v_earlier) then 'check_first'
      else 'sending_now' end);
  end if;

  select * into v_review from public.proposal_reviews
  where id = p_review and proposal_id = p_proposal and decision = 'approved' and voided_at is null;
  if not found or v.status not in ('approved', 'delivery_failed') then
    return jsonb_build_object('error', 'not_approved');
  end if;

  -- One at a time per person, so two sends at once can't both pass the limit.
  perform pg_advisory_xact_lock(hashtext('koya.client_emails.' || p_actor));
  if (select count(*) from public.email_sends where created_by = p_actor and kind = 'client'
    and created_at > now() - interval '24 hours') >= p_daily_limit then
    insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level)
    values (p_proposal, p_actor, v_name, 'email_limit', 'Not sent: the daily limit for client emails was reached', 'warning');
    return jsonb_build_object('error', 'email_limit');
  end if;

  insert into public.email_sends (proposal_id, review_id, kind, to_email, to_name, created_by)
  values (p_proposal, p_review, 'client', v_review.snapshot->'details'->>'client_email',
    v_review.snapshot->'details'->>'client_name', p_actor)
  returning id into v_email;
  return jsonb_build_object('email_id', v_email);
end $$;


-- Records how the client email went, with the new status and the log entry, all together.
create function public.finish_client_email(
  p_email uuid, p_state text, p_message_id text, p_message text, p_detail text
) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.email_sends;
begin
  if p_state not in ('sent', 'failed', 'unknown') then raise exception 'invalid_state'; end if;
  perform 1 from public.proposals where id = (select proposal_id from public.email_sends where id = p_email) for update;
  update public.email_sends set state = p_state, message_id = p_message_id, error_detail = p_detail
  where id = p_email and kind = 'client' and state = 'sending' returning * into v;
  if not found then raise exception 'email_not_expected'; end if;

  update public.proposals set
    status = case p_state when 'sent' then 'sent' else 'delivery_failed' end,
    last_problem = case when p_state <> 'sent' then jsonb_build_object(
      'code', 'client_email_' || p_state, 'message', p_message, 'detail', p_detail) end
  where id = v.proposal_id;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level, error_detail)
  select v.proposal_id, v.created_by, full_name, 'client_email_' || p_state, p_message,
    case p_state when 'sent' then 'info' else 'error' end, p_detail
  from public.profiles where id = v.created_by;
end $$;


-- The salesperson looked in the Sent folder and says whether an unconfirmed email went.
create function public.resolve_client_email(p_actor uuid, p_proposal uuid, p_email uuid, p_was_sent boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v public.email_sends;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  perform 1 from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  select * into v from public.email_sends where id = p_email and proposal_id = p_proposal and kind = 'client';
  if not found or not private.is_unconfirmed(v) then return jsonb_build_object('error', 'already_resolved'); end if;

  update public.email_sends set state = case when p_was_sent then 'sent' else 'failed' end where id = p_email;
  update public.proposals set
    status = case when p_was_sent then 'sent' else 'delivery_failed' end,
    last_problem = case when not p_was_sent then jsonb_build_object(
      'code', 'client_email_failed',
      'message', 'You checked the Sent folder and the email wasn''t there, so it''s safe to send it.',
      'detail', coalesce(v.error_detail, 'The server stopped before recording a result.')) end
  where id = p_proposal;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (p_proposal, p_actor, v_name, 'client_email_checked', case when p_was_sent
    then 'Checked the Sent folder: the client email was sent'
    else 'Checked the Sent folder: the client email wasn''t sent' end);
  return '{}';
end $$;


-- 2. Deleting a draft ------------------------------------------------------------

-- Hidden rather than erased, so the activity log keeps who deleted what, and when.
alter table public.proposals add column deleted_at timestamptz;

create or replace function private.can_read_proposal(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case private.active_role()
    when 'salesperson' then exists (
      select 1 from public.proposals where id = target and owner_id = (select auth.uid()) and deleted_at is null)
    when 'manager' then exists (
      select 1 from public.proposal_reviews where proposal_id = target)
    else false
  end
$$;

create function private.keep_deleted() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'proposal_deleted';
end $$;
create trigger keep_deleted before update on public.proposals
  for each row when (old.deleted_at is not null) execute function private.keep_deleted();

create function public.delete_proposal(p_actor uuid, p_proposal uuid, p_version integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v public.proposals;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  select * into v from public.proposals
  where id = p_proposal and owner_id = p_actor and deleted_at is null for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if v.busy_since > now() - interval '5 minutes' then return jsonb_build_object('error', 'busy'); end if;
  if v.status not in ('draft', 'needs_input')
    or exists (select 1 from public.proposal_reviews where proposal_id = p_proposal) then
    return jsonb_build_object('error', 'was_submitted');
  end if;
  if v.content_version <> p_version then return jsonb_build_object('error', 'changed'); end if;

  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (p_proposal, p_actor, v_name, 'deleted', 'Draft deleted: ' || v.company_name);
  update public.proposals set deleted_at = now() where id = p_proposal;
  return '{}';
end $$;


-- 3. My proposals ----------------------------------------------------------------

-- Everything the list needs to say what happens next, in one read.
create function public.list_proposals(p_actor uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id,
    'status', p.status,
    'company_name', p.company_name,
    'client_name', p.client_name,
    'project_scope', p.project_scope,
    'goals_and_objectives', p.goals_and_objectives,
    'recommended_services', p.recommended_services,
    'proposed_timeline', p.proposed_timeline,
    'estimated_pricing', p.estimated_pricing,
    'busy_since', p.busy_since,
    'problem', p.last_problem->>'code',
    'updated_at', p.updated_at,
    'sections', (select count(*) from public.proposal_sections where proposal_id = p.id),
    'checks', (select coalesce(sum(jsonb_array_length(checks)), 0) from public.proposal_sections where proposal_id = p.id),
    'review', (select to_jsonb(r) - 'snapshot' from public.proposal_reviews r
      where r.proposal_id = p.id and r.voided_at is null order by r.submitted_at desc limit 1),
    'emails', (select coalesce(jsonb_agg(to_jsonb(e) order by e.created_at), '[]')
      from public.email_sends e where e.proposal_id = p.id)
  ) order by p.updated_at desc), '[]')
  from public.proposals p
  where p.owner_id = p_actor and p.deleted_at is null and private.salesperson_name(p_actor) is not null
$$;


revoke execute on function private.is_unconfirmed(public.email_sends), private.keep_deleted() from public;
revoke execute on function public.start_client_email, public.finish_client_email, public.resolve_client_email,
  public.delete_proposal, public.list_proposals from public, anon, authenticated;
grant execute on function public.start_client_email, public.finish_client_email, public.resolve_client_email,
  public.delete_proposal, public.list_proposals to service_role;

commit;
