-- Koya Proposals: submitting, approving, the emails to staff, and the client's page.
-- Run once in Supabase, after 0003: SQL Editor > New query > paste all of this > Run.

begin;

-- People can't read each other's profiles, so names are kept beside what they did.
alter table public.proposal_reviews
  add column submitted_by_name text not null default '',
  add column decided_by_name text;
alter table public.email_sends add column to_name text not null default '';


-- Why this person can't change this proposal right now, or nothing if they can. A submitted or
-- approved proposal must be taken back first, with reopen_proposal, which cancels the approval.
create or replace function private.edit_refusal(p_proposal public.proposals, p_version integer) returns text
language sql stable set search_path = '' as $$
  select case
    when p_proposal.status not in ('draft', 'needs_input', 'rejected') then 'locked'
    when p_proposal.busy_since > now() - interval '5 minutes' then 'busy'
    -- Someone saved a newer version, e.g. in another tab. Never overwrite it.
    when p_proposal.content_version <> p_version then 'changed'
  end
$$;

create function private.manager_name(p_actor uuid) returns text
language sql stable security definer set search_path = '' as $$
  select full_name from public.profiles where id = p_actor and role = 'manager' and is_active
$$;


-- Freezes a copy of the proposal for the manager. The copy is built here, from what is really
-- stored, and it is what the client page, the PDF and the client email show.
create function public.submit_proposal(p_actor uuid, p_proposal uuid, p_version integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v public.proposals;
  v_sections jsonb;
  v_review uuid;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  select * into v from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if v.status not in ('draft', 'needs_input', 'rejected') then return jsonb_build_object('error', 'already_submitted'); end if;
  if v.busy_since > now() - interval '5 minutes' then return jsonb_build_object('error', 'busy'); end if;
  if v.content_version <> p_version then return jsonb_build_object('error', 'changed'); end if;
  if v.status = 'rejected' then return jsonb_build_object('error', 'change_first'); end if;

  select jsonb_agg(jsonb_build_object('key', key, 'body', body) order by array_position(
    array['introduction', 'proposed_solution', 'deliverables', 'timeline', 'pricing', 'next_steps'], key))
  into v_sections from public.proposal_sections where proposal_id = p_proposal and checks = '[]';
  -- "draft" is only ever saved when nothing is missing.
  if v.status <> 'draft' or coalesce(jsonb_array_length(v_sections), 0) <> 6 then
    return jsonb_build_object('error', 'not_ready');
  end if;

  update public.proposals set status = 'pending_approval', last_problem = null, content_version = content_version + 1
  where id = p_proposal;
  insert into public.proposal_reviews (proposal_id, content_version, submitted_by, submitted_by_name, snapshot)
  values (p_proposal, p_version + 1, p_actor, v_name, jsonb_build_object(
    'salesperson_name', v.salesperson_name,
    'details', jsonb_build_object(
      'client_name', v.client_name, 'client_email', v.client_email, 'company_name', v.company_name,
      'date_of_call', v.date_of_call, 'client_needs_summary', v.client_needs_summary,
      'project_scope', v.project_scope, 'goals_and_objectives', v.goals_and_objectives,
      'recommended_services', v.recommended_services, 'proposed_timeline', v.proposed_timeline,
      'estimated_pricing', v.estimated_pricing, 'supporting_material', ''),
    'sections', v_sections
  )) returning id into v_review;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (p_proposal, p_actor, v_name, 'submitted', 'Submitted for approval');
  return jsonb_build_object('review_id', v_review);
end $$;


-- Takes a submitted or approved proposal back to a draft. The approval and the client's link stop working.
create function public.reopen_proposal(p_actor uuid, p_proposal uuid, p_version integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v public.proposals;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  select * into v from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if v.status = 'sent' then return jsonb_build_object('error', 'already_sent'); end if;
  if v.content_version <> p_version or v.status not in ('pending_approval', 'approved', 'delivery_failed') then
    return jsonb_build_object('error', 'changed');
  end if;
  if exists (select 1 from public.email_sends
    where proposal_id = p_proposal and kind = 'client' and state in ('sending', 'sent', 'unknown')
  ) then return jsonb_build_object('error', 'email_in_progress'); end if;

  update public.proposal_reviews set voided_at = now() where proposal_id = p_proposal and voided_at is null;
  update public.proposals set status = 'draft', last_problem = null, content_version = content_version + 1
  where id = p_proposal;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (p_proposal, p_actor, v_name, 'reopened', case v.status
    when 'pending_approval' then 'Taken back from the manager to edit'
    else 'Approval cancelled to edit the proposal' end);
  return '{}';
end $$;


create function public.decide_review(
  p_actor uuid, p_review uuid, p_decision text, p_comment text, p_token text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.manager_name(p_actor);
  v_comment text := nullif(trim(p_comment), '');
  v_proposal public.proposals;
  v public.proposal_reviews;
begin
  if v_name is null then return jsonb_build_object('error', 'not_a_manager'); end if;
  if p_decision not in ('approved', 'rejected') then raise exception 'invalid_decision'; end if;

  -- The proposal is locked first everywhere, so a decision and an edit can't cross.
  select * into v_proposal from public.proposals
  where id = (select proposal_id from public.proposal_reviews where id = p_review) for update;
  if not found then return jsonb_build_object('error', 'review_not_found'); end if;
  select * into v from public.proposal_reviews where id = p_review;
  if v.voided_at is not null then return jsonb_build_object('error', 'taken_back'); end if;
  if v.decision is not null then return jsonb_build_object('error', 'already_decided'); end if;
  if p_actor in (v_proposal.created_by, v_proposal.owner_id, v.submitted_by) then
    return jsonb_build_object('error', 'own_proposal');
  end if;
  if p_decision = 'rejected' and v_comment is null then return jsonb_build_object('error', 'comment_needed'); end if;

  update public.proposal_reviews set decision = p_decision, decided_by = p_actor, decided_by_name = v_name,
    decided_at = now(), comment = v_comment, share_token = case when p_decision = 'approved' then p_token end
  where id = p_review;
  update public.proposals set status = p_decision, last_problem = null, content_version = content_version + 1
  where id = v_proposal.id;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (v_proposal.id, p_actor, v_name, p_decision,
    case p_decision when 'approved' then 'Approved' else 'Changes requested' end || coalesce(': “' || v_comment || '”', ''));
  return '{}';
end $$;


-- Reserves one email for each person who should hear about a submission or a decision and hasn't yet.
-- Returns who to email. Asking twice never emails the same person twice.
create function public.start_notices(p_actor uuid, p_review uuid, p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor_name text := (select full_name from public.profiles where id = p_actor and is_active);
  v_proposal public.proposals;
  v public.proposal_reviews;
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
    v_people := array(select id from public.profiles where role = 'manager' and is_active
      and id not in (v_proposal.created_by, v_proposal.owner_id, v.submitted_by));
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

  update public.proposals set last_problem = null where id = v_proposal.id and last_problem->>'code' = 'no_manager';
  return jsonb_build_object('emails', v_emails);
end $$;


-- Records how a staff email went, with its log entry.
create function public.finish_notice(p_email uuid, p_state text, p_message_id text, p_message text, p_detail text) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.email_sends;
begin
  if p_state not in ('sent', 'failed', 'unknown') then raise exception 'invalid_state'; end if;
  update public.email_sends set state = p_state, message_id = p_message_id, error_detail = p_detail
  where id = p_email and kind in ('manager_notice', 'decision_notice') and state = 'sending' returning * into v;
  if not found then raise exception 'email_not_expected'; end if;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level, error_detail)
  select v.proposal_id, v.created_by, full_name, 'notice_' || p_state, p_message,
    case p_state when 'sent' then 'info' else 'error' end, p_detail
  from public.profiles where id = v.created_by;
end $$;


-- The Approvals page: everything waiting, longest wait first, and the latest 50 decisions.
create function public.list_reviews(p_actor uuid) returns jsonb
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


-- What a client's link shows: the approved copy, or nothing once the approval is cancelled.
create function public.shared_proposal(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('proposal_id', proposal_id, 'snapshot', snapshot, 'approved_at', decided_at)
  from public.proposal_reviews where share_token = p_token and decision = 'approved' and voided_at is null
$$;


-- Records a failure that isn't part of a status change, such as a PDF, so it reaches a status card.
create function public.report_problem(p_actor uuid, p_proposal uuid, p_code text, p_message text, p_detail text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.proposals set last_problem = jsonb_build_object('code', p_code, 'message', p_message, 'detail', p_detail)
  where id = p_proposal;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level, error_detail)
  values (p_proposal, p_actor, coalesce((select full_name from public.profiles where id = p_actor), 'Client link'),
    p_code, p_message, 'error', p_detail);
end $$;

create function public.clear_problem(p_proposal uuid, p_code text) returns void
language sql security definer set search_path = '' as $$
  update public.proposals set last_problem = null where id = p_proposal and last_problem->>'code' = p_code
$$;


revoke execute on function private.manager_name(uuid) from public;
revoke execute on function public.submit_proposal, public.reopen_proposal, public.decide_review, public.start_notices,
  public.finish_notice, public.list_reviews, public.shared_proposal, public.report_problem, public.clear_problem
  from public, anon, authenticated;
grant execute on function public.submit_proposal, public.reopen_proposal, public.decide_review, public.start_notices,
  public.finish_notice, public.list_reviews, public.shared_proposal, public.report_problem, public.clear_problem
  to service_role;

commit;
