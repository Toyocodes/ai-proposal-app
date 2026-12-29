-- Koya Proposals: creating a proposal and drafting it with Claude.
-- Run once in Supabase, after 0001: SQL Editor > New query > paste all of this > Run.
--
-- Each function saves a change and its activity log entry together: both or neither.
-- Only our server may call them, and it always passes the logged-in person as p_actor.
-- Expected refusals come back as {"error": "<code>"} so the server can explain them.

begin;

-- Things Claude wants the salesperson to know, e.g. "Your notes mention 8 weeks".
alter table public.proposals add column claude_notes jsonb not null default '[]';

-- An active salesperson's name, or nothing if this person may not write proposals.
create function private.salesperson_name(p_actor uuid) returns text
language sql stable security definer set search_path = '' as $$
  select full_name from public.profiles where id = p_actor and role = 'salesperson' and is_active
$$;


create function public.create_proposal(p_actor uuid, p_details jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v_id uuid;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;

  insert into public.proposals (
    created_by, owner_id, salesperson_name, client_name, client_email, company_name, date_of_call,
    client_needs_summary, project_scope, goals_and_objectives, recommended_services,
    proposed_timeline, estimated_pricing, supporting_material
  ) values (
    p_actor, p_actor, v_name, p_details->>'client_name', p_details->>'client_email',
    p_details->>'company_name', (p_details->>'date_of_call')::date, p_details->>'client_needs_summary',
    p_details->>'project_scope', p_details->>'goals_and_objectives', p_details->>'recommended_services',
    p_details->>'proposed_timeline', p_details->>'estimated_pricing', p_details->>'supporting_material'
  ) returning id into v_id;

  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (v_id, p_actor, v_name, 'created', 'Proposal created');

  return jsonb_build_object('id', v_id);
end $$;


-- Locks the proposal and counts the Claude call before it is made.
create function public.start_draft(p_actor uuid, p_proposal uuid, p_daily_limit integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v_proposal public.proposals;
  v_usage bigint;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;

  select * into v_proposal from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if exists (select 1 from public.proposal_sections where proposal_id = p_proposal) then
    return jsonb_build_object('error', 'already_drafted');
  end if;
  -- The lock expires, so a crash can't freeze a proposal.
  if v_proposal.busy_since > now() - interval '5 minutes' then
    return jsonb_build_object('error', 'busy');
  end if;

  -- One count at a time per person, so rapid clicks can't slip past the limit.
  perform pg_advisory_xact_lock(hashtext('koya.claude'), hashtext(p_actor::text));
  if (select count(*) from public.ai_usage where user_id = p_actor
      and created_at >= date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos'
     ) >= p_daily_limit then
    insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level)
    values (p_proposal, p_actor, v_name, 'daily_limit', 'Daily limit for Claude reached', 'warning');
    return jsonb_build_object('error', 'daily_limit');
  end if;

  insert into public.ai_usage (user_id, proposal_id, kind, outcome)
  values (p_actor, p_proposal, 'draft', 'started') returning id into v_usage;
  update public.proposals set busy_action = 'draft', busy_since = now(), last_problem = null
  where id = p_proposal;

  return jsonb_build_object('usage_id', v_usage);
end $$;


create function public.save_draft(
  p_actor uuid, p_proposal uuid, p_usage bigint, p_input_tokens integer, p_output_tokens integer,
  p_sections jsonb, p_notes jsonb, p_status text, p_message text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
begin
  if v_name is null then raise exception 'not_allowed'; end if;
  if p_status not in ('draft', 'needs_input') then raise exception 'invalid_status'; end if;
  if jsonb_array_length(p_sections) <> 6 then raise exception 'six_sections_required'; end if;

  update public.proposals set status = p_status, claude_notes = p_notes, busy_action = null,
    busy_since = null, last_problem = null, content_version = content_version + 1
  where id = p_proposal and owner_id = p_actor and busy_action = 'draft';
  if not found then raise exception 'draft_no_longer_expected'; end if;

  -- The primary key refuses a second draft, so two runs can never mix.
  insert into public.proposal_sections (proposal_id, key, body, written_by, checks)
  select p_proposal, s->>'key', s->>'body', 'claude', s->'checks' from jsonb_array_elements(p_sections) s;

  update public.ai_usage set outcome = 'ok', input_tokens = p_input_tokens, output_tokens = p_output_tokens
  where id = p_usage and user_id = p_actor;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (p_proposal, p_actor, v_name, 'drafted', p_message);
end $$;


create function public.fail_draft(
  p_actor uuid, p_proposal uuid, p_usage bigint, p_input_tokens integer, p_output_tokens integer,
  p_outcome text, p_message text, p_detail text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.proposals set busy_action = null, busy_since = null,
    last_problem = jsonb_build_object('code', p_outcome, 'message', p_message, 'detail', p_detail)
  where id = p_proposal and owner_id = p_actor
    and not exists (select 1 from public.proposal_sections where proposal_id = p_proposal);
  update public.ai_usage set outcome = p_outcome, input_tokens = p_input_tokens, output_tokens = p_output_tokens
  where id = p_usage and user_id = p_actor;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level, error_detail)
  select p_proposal, id, full_name, 'draft_failed', p_message, 'error', p_detail
  from public.profiles where id = p_actor;
end $$;


revoke execute on function private.salesperson_name(uuid) from public;
revoke execute on function public.create_proposal, public.start_draft, public.save_draft, public.fail_draft
  from public, anon, authenticated;
grant execute on function public.create_proposal, public.start_draft, public.save_draft, public.fail_draft
  to service_role;

commit;
