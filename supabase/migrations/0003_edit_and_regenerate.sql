-- Koya Proposals: editing a draft and rewriting one section.
-- Run once in Supabase, after 0002: SQL Editor > New query > paste all of this > Run.

begin;

-- Why this person can't change this proposal right now, or nothing if they can.
-- Call it after locking the row. Phase 5 replaces it to allow edits after submitting.
create function private.edit_refusal(p_proposal public.proposals, p_version integer) returns text
language sql stable set search_path = '' as $$
  select case
    when p_proposal.status not in ('draft', 'needs_input') then 'locked'
    when p_proposal.busy_since > now() - interval '5 minutes' then 'busy'
    -- Someone saved a newer version, e.g. in another tab. Never overwrite it.
    when p_proposal.content_version <> p_version then 'changed'
  end
$$;


-- Locks the proposal and counts the Claude call before one section is rewritten.
create function public.start_section(
  p_actor uuid, p_proposal uuid, p_version integer, p_key text, p_daily_limit integer
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v_proposal public.proposals;
  v_refusal text;
  v_usage bigint;
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  select * into v_proposal from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found or not exists (
    select 1 from public.proposal_sections where proposal_id = p_proposal and key = p_key
  ) then return jsonb_build_object('error', 'not_found'); end if;
  v_refusal := private.edit_refusal(v_proposal, p_version);
  if v_refusal is not null then return jsonb_build_object('error', v_refusal); end if;

  perform pg_advisory_xact_lock(hashtext('koya.claude'), hashtext(p_actor::text));
  if (select count(*) from public.ai_usage where user_id = p_actor
      and created_at >= date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos'
     ) >= p_daily_limit then
    insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level)
    values (p_proposal, p_actor, v_name, 'daily_limit', 'Daily limit for Claude reached', 'warning');
    return jsonb_build_object('error', 'daily_limit');
  end if;

  insert into public.ai_usage (user_id, proposal_id, kind, outcome)
  values (p_actor, p_proposal, 'section', 'started') returning id into v_usage;
  update public.proposals set busy_action = p_key, busy_since = now() where id = p_proposal;
  return jsonb_build_object('usage_id', v_usage);
end $$;


-- Unlocks the proposal after Claude failed. The section's text is not touched.
create function public.fail_section(
  p_actor uuid, p_proposal uuid, p_usage bigint, p_input_tokens integer, p_output_tokens integer,
  p_outcome text, p_message text, p_detail text
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.proposals set busy_action = null, busy_since = null
  where id = p_proposal and owner_id = p_actor;
  update public.ai_usage set outcome = p_outcome, input_tokens = p_input_tokens, output_tokens = p_output_tokens
  where id = p_usage and user_id = p_actor;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message, level, error_detail)
  select p_proposal, id, full_name, 'regenerate_failed', p_message, 'error', p_detail
  from public.profiles where id = p_actor;
end $$;


-- Saves any edit: filled-in details, sections, or both, with the new status and a log entry.
-- p_edit: details, sections [{key, body, written_by, checks}], notes, status, event, message, and
-- usage {id, input, output} when Claude wrote the text. Sections not listed are never touched.
create function public.save_edit(p_actor uuid, p_proposal uuid, p_version integer, p_edit jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.salesperson_name(p_actor);
  v_proposal public.proposals;
  v_refusal text;
  d jsonb := coalesce(p_edit->'details', '{}');
  v_usage jsonb := p_edit->'usage';
begin
  if v_name is null then return jsonb_build_object('error', 'not_allowed'); end if;
  if p_edit->>'status' not in ('draft', 'needs_input') then raise exception 'invalid_status'; end if;
  select * into v_proposal from public.proposals where id = p_proposal and owner_id = p_actor for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;

  -- Claude's own save is allowed through the lock it is holding.
  if v_usage is not null then v_proposal.busy_since := null; end if;
  v_refusal := private.edit_refusal(v_proposal, p_version);
  if v_refusal is not null then return jsonb_build_object('error', v_refusal); end if;

  update public.proposals set
    client_name = coalesce(d->>'client_name', client_name),
    client_email = coalesce(d->>'client_email', client_email),
    company_name = coalesce(d->>'company_name', company_name),
    date_of_call = coalesce((d->>'date_of_call')::date, date_of_call),
    project_scope = coalesce(d->>'project_scope', project_scope),
    goals_and_objectives = coalesce(d->>'goals_and_objectives', goals_and_objectives),
    recommended_services = coalesce(d->>'recommended_services', recommended_services),
    proposed_timeline = coalesce(d->>'proposed_timeline', proposed_timeline),
    estimated_pricing = coalesce(d->>'estimated_pricing', estimated_pricing),
    claude_notes = coalesce(p_edit->'notes', claude_notes),
    status = p_edit->>'status',
    content_version = content_version + 1,
    busy_action = null, busy_since = null
  where id = p_proposal;

  update public.proposal_sections s set body = e->>'body', written_by = e->>'written_by', checks = e->'checks'
  from jsonb_array_elements(coalesce(p_edit->'sections', '[]')) e
  where s.proposal_id = p_proposal and s.key = e->>'key';

  if v_usage is not null then
    update public.ai_usage set outcome = 'ok', input_tokens = (v_usage->>'input')::integer,
      output_tokens = (v_usage->>'output')::integer
    where id = (v_usage->>'id')::bigint and user_id = p_actor;
  end if;
  insert into public.activity_log (proposal_id, actor_id, actor_name, event, message)
  values (p_proposal, p_actor, v_name, p_edit->>'event', p_edit->>'message');
  return '{}';
end $$;


revoke execute on function private.edit_refusal from public;
revoke execute on function public.start_section, public.fail_section, public.save_edit from public, anon, authenticated;
grant execute on function public.start_section, public.fail_section, public.save_edit to service_role;

commit;
