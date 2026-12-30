-- Koya Proposals: the Team page. Adding, inviting and deactivating people, and moving their proposals.
-- Run once in Supabase, after 0005: SQL Editor > New query > paste all of this > Run.
-- Every function below checks who is asking, and writes what happened to the activity log itself.

begin;

-- 1. Helpers --------------------------------------------------------------------

create function private.log_team(
  p_actor uuid, p_subject uuid, p_event text, p_message text, p_level text default 'info', p_detail text default null
) returns void
language sql security definer set search_path = '' as $$
  insert into public.activity_log (actor_id, subject_id, actor_name, event, message, level, error_detail)
  select p_actor, p_subject, coalesce((select full_name from public.profiles where id = p_actor), 'Invitation link'),
    p_event, p_message, p_level, p_detail
$$;

-- Refused actions are kept in the log too.
create function private.refuse_team(p_actor uuid, p_subject uuid, p_code text, p_attempt text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.log_team(p_actor, p_subject, 'refused', 'Refused: ' || p_attempt, 'warning', 'Reason: ' || p_code);
  return jsonb_build_object('error', p_code);
end $$;

-- The accounts behind the demo buttons. Without this, one visitor could lock everyone else out.
create function private.is_protected(p_person public.profiles) returns boolean
language sql immutable set search_path = '' as $$
  select p_person.is_demo and p_person.added_by is null
$$;

-- Admins add anyone. Managers add salespeople only.
create function private.may_add(p_actor public.profiles, p_role text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_actor.is_active and (p_actor.role = 'admin' or (p_actor.role = 'manager' and p_role = 'salesperson')), false)
$$;

-- "Open" means the client hasn't been sent it. A proposal needs a new owner when its owner has left.
create function private.is_open(p_proposal public.proposals) returns boolean
language sql immutable set search_path = '' as $$
  select p_proposal.status <> 'sent' and p_proposal.deleted_at is null
$$;

-- Each account can send 10 invitations a day, because the demo login is public.
create function private.invites_left(p_actor uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select 10 - count(*)::integer from public.email_sends
  where created_by = p_actor and kind = 'invite' and created_at > now() - interval '24 hours'
$$;


-- 2. Adding a person ---------------------------------------------------------------

-- Checked before the login account is created, and again by add_person when it is saved.
create function public.check_new_person(p_actor uuid, p_name text, p_email text, p_role text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor public.profiles;
  v_attempt text := 'add ' || p_name || ' as ' || case p_role when 'admin' then 'an ' else 'a ' end || p_role;
begin
  select * into v_actor from public.profiles where id = p_actor;
  if not private.may_add(v_actor, p_role) then
    return private.refuse_team(p_actor, null, case when v_actor.role = 'manager' and v_actor.is_active
      then 'salespeople_only' else 'not_on_team_page' end, v_attempt);
  end if;
  if exists (select 1 from public.profiles where lower(email) = lower(p_email)) then
    return private.refuse_team(p_actor, null, 'email_taken', v_attempt);
  end if;
  -- One at a time per person, so two at once can't both pass the limit.
  perform pg_advisory_xact_lock(hashtext('koya.invites.' || p_actor));
  if private.invites_left(p_actor) <= 0 then
    return private.refuse_team(p_actor, null, 'invite_limit', v_attempt);
  end if;
  return '{}';
end $$;

-- Saves the person and reserves their invitation email, together.
create function public.add_person(p_actor uuid, p_person uuid, p_name text, p_email text, p_role text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_check jsonb := public.check_new_person(p_actor, p_name, p_email, p_role);
  v_email uuid;
begin
  if v_check ? 'error' then return v_check; end if;
  insert into public.profiles (id, full_name, email, role, is_demo, added_by)
  values (p_person, p_name, lower(p_email), p_role, (select is_demo from public.profiles where id = p_actor), p_actor)
  on conflict do nothing;
  if not found then return private.refuse_team(p_actor, null, 'email_taken', 'add ' || p_name); end if;
  perform private.log_team(p_actor, p_person, 'person_added',
    'Added as ' || case p_role when 'admin' then 'an ' else 'a ' end || p_role || ': ' || p_name);
  insert into public.email_sends (kind, recipient_id, to_email, to_name, created_by)
  values ('invite', p_person, lower(p_email), p_name, p_actor) returning id into v_email;
  return jsonb_build_object('email_id', v_email, 'email', lower(p_email), 'name', p_name);
end $$;

-- "Send a new link", for someone who hasn't set their password yet.
create function public.start_invite(p_actor uuid, p_person uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor public.profiles;
  v public.profiles;
  v_attempt text;
  v_email uuid;
begin
  select * into v_actor from public.profiles where id = p_actor;
  select * into v from public.profiles where id = p_person for update;
  if not found then return jsonb_build_object('error', 'person_not_found'); end if;
  v_attempt := 'send a new link to ' || v.full_name;
  if not private.may_add(v_actor, v.role) then
    return private.refuse_team(p_actor, p_person, case when v_actor.role = 'manager' and v_actor.is_active
      then 'salespeople_only' else 'not_on_team_page' end, v_attempt);
  end if;
  if private.is_protected(v) then return private.refuse_team(p_actor, p_person, 'demo_protected', v_attempt); end if;
  if v_actor.is_demo and not v.is_demo then return private.refuse_team(p_actor, p_person, 'demo_only', v_attempt); end if;
  if not v.is_active then return private.refuse_team(p_actor, p_person, 'person_inactive', v_attempt); end if;
  if v.password_set_at is not null then return private.refuse_team(p_actor, p_person, 'already_joined', v_attempt); end if;
  if exists (select 1 from public.email_sends where recipient_id = p_person and kind = 'invite'
    and state = 'sending' and updated_at > now() - interval '2 minutes') then
    return jsonb_build_object('error', 'invite_in_progress');
  end if;
  perform pg_advisory_xact_lock(hashtext('koya.invites.' || p_actor));
  if private.invites_left(p_actor) <= 0 then return private.refuse_team(p_actor, p_person, 'invite_limit', v_attempt); end if;

  insert into public.email_sends (kind, recipient_id, to_email, to_name, created_by)
  values ('invite', p_person, v.email, v.full_name, p_actor) returning id into v_email;
  return jsonb_build_object('email_id', v_email, 'email', v.email, 'name', v.full_name);
end $$;

-- Records how the invitation went, with its log entry.
create function public.finish_invite(p_email uuid, p_state text, p_message_id text, p_message text, p_detail text) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.email_sends;
begin
  if p_state not in ('sent', 'failed', 'unknown') then raise exception 'invalid_state'; end if;
  update public.email_sends set state = p_state, message_id = p_message_id, error_detail = p_detail
  where id = p_email and kind = 'invite' and state = 'sending' returning * into v;
  if not found then raise exception 'email_not_expected'; end if;
  perform private.log_team(v.created_by, v.recipient_id, 'invite_' || p_state, p_message,
    case p_state when 'sent' then 'info' else 'error' end, p_detail);
end $$;

-- The person opened their link and saved a password.
create function public.join_team(p_person uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.profiles;
begin
  update public.profiles set password_set_at = now() where id = p_person and is_active returning * into v;
  if not found then raise exception 'person_not_active'; end if;
  perform private.log_team(p_person, p_person, 'joined', 'Joined: ' || v.full_name || ' set their password');
end $$;

-- Failures with nothing else to save. Bad links come from outside, so they can't flood the log.
create function public.log_team_failure(p_actor uuid, p_subject uuid, p_event text, p_message text, p_detail text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_actor is null and exists (select 1 from public.activity_log
    where proposal_id is null and actor_id is null and event = p_event and subject_id is not distinct from p_subject
      and created_at > now() - interval '5 minutes') then
    return;
  end if;
  perform private.log_team(p_actor, p_subject, p_event, p_message, 'error', p_detail);
end $$;


-- 3. Changing a person ---------------------------------------------------------------

create function public.update_person(p_actor uuid, p_person uuid, p_role text, p_active boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor public.profiles;
  v public.profiles;
  v_role text;
  v_active boolean;
  v_attempt text;
begin
  -- The same lock the last-admin rule takes, and first, so two admins changing each other can't deadlock.
  perform pg_advisory_xact_lock(hashtext('koya.keep_one_active_admin'));
  select * into v_actor from public.profiles where id = p_actor;
  select * into v from public.profiles where id = p_person for update;
  if not found then return jsonb_build_object('error', 'person_not_found'); end if;
  v_role := coalesce(p_role, v.role);
  v_active := coalesce(p_active, v.is_active);
  v_attempt := case when v_role <> v.role then 'change the role of ' when v_active then 'reactivate ' else 'deactivate ' end || v.full_name;

  if v_actor.role is distinct from 'admin' or not v_actor.is_active then
    return private.refuse_team(p_actor, p_person, 'admins_only', v_attempt);
  end if;
  if p_actor = p_person then return private.refuse_team(p_actor, p_person, 'own_account', v_attempt); end if;
  if private.is_protected(v) then return private.refuse_team(p_actor, p_person, 'demo_protected', v_attempt); end if;
  if v_actor.is_demo and not v.is_demo then return private.refuse_team(p_actor, p_person, 'demo_only', v_attempt); end if;
  if v_role = v.role and v_active = v.is_active then return '{}'; end if;

  begin
    update public.profiles set role = v_role, is_active = v_active,
      deactivated_at = case when v_active then null else coalesce(deactivated_at, now()) end
    where id = p_person;
  exception when raise_exception then
    if sqlerrm <> 'last_active_admin' then raise; end if;
    return private.refuse_team(p_actor, p_person, 'last_admin', v_attempt);
  end;

  if v_role <> v.role then
    perform private.log_team(p_actor, p_person, 'role_changed',
      'Role changed: ' || v.full_name || ', from ' || v.role || ' to ' || v_role);
  end if;
  if v_active <> v.is_active then
    perform private.log_team(p_actor, p_person, case when v_active then 'reactivated' else 'deactivated' end,
      case when v_active then 'Reactivated: ' else 'Deactivated: ' end || v.full_name);
  end if;
  return '{}';
end $$;


-- 4. Moving proposals to a new owner ----------------------------------------------------

create function public.reassign_proposals(p_actor uuid, p_from uuid, p_to uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor public.profiles;
  v_from public.profiles;
  v_to public.profiles;
  v_attempt text;
  v public.proposals;
  v_old text;
  v_moved integer := 0;
begin
  select * into v_actor from public.profiles where id = p_actor;
  -- Locked, so nobody is reactivated or deactivated halfway through.
  perform 1 from public.profiles where id in (p_from, p_to) order by id for update;
  select * into v_from from public.profiles where id = p_from;
  select * into v_to from public.profiles where id = p_to;
  if v_from.id is null or v_to.id is null then return jsonb_build_object('error', 'person_not_found'); end if;
  v_attempt := 'move proposals from ' || v_from.full_name || ' to ' || v_to.full_name;

  if v_actor.role is distinct from 'admin' or not v_actor.is_active then
    return private.refuse_team(p_actor, p_from, 'admins_only', v_attempt);
  end if;
  if v_actor.is_demo and not (v_from.is_demo and v_to.is_demo) then
    return private.refuse_team(p_actor, p_from, 'demo_only', v_attempt);
  end if;
  if v_from.is_active and v_from.role = 'salesperson' then
    return private.refuse_team(p_actor, p_from, 'still_active', v_attempt);
  end if;
  if v_to.role <> 'salesperson' or not v_to.is_active or v_to.password_set_at is null then
    return private.refuse_team(p_actor, p_from, 'new_owner_unavailable', v_attempt);
  end if;

  for v in select * from public.proposals p where owner_id = p_from and private.is_open(p) order by id for update loop
    if exists (select 1 from public.email_sends
      where proposal_id = v.id and kind = 'client' and state in ('sending', 'sent', 'unknown')) then
      -- The client may already have it, so nothing in it changes.
      update public.proposals set owner_id = p_to, content_version = content_version + 1 where id = v.id;
    else
      -- The text may still introduce the person who left, so those places are marked "Check this".
      update public.proposal_sections s set checks = s.checks || jsonb_build_array(jsonb_build_object(
        'text', o.found, 'reason', 'This proposal now belongs to ' || v_to.full_name || '. Edit this section if the name should change.'))
      from (values (v.salesperson_name), (split_part(v.salesperson_name, ' ', 1))) as o(found)
      where s.proposal_id = v.id and v.salesperson_name <> v_to.full_name and length(o.found) > 3
        and position(o.found in s.body) > 0
        and (o.found = v.salesperson_name or position(v.salesperson_name in s.body) = 0)
        and not s.checks @> jsonb_build_array(jsonb_build_object('text', o.found));
      -- A manager approved a copy signed by someone who left, so the new owner checks it and submits again.
      update public.proposal_reviews set voided_at = now() where proposal_id = v.id and voided_at is null
        and v.status in ('pending_approval', 'approved', 'delivery_failed');
      update public.proposals set owner_id = p_to, salesperson_name = v_to.full_name, content_version = content_version + 1,
        busy_action = null, busy_since = null,
        last_problem = case when v.status in ('draft', 'needs_input', 'rejected') then last_problem end,
        status = case when v.status = 'rejected' then 'rejected'
          when exists (select 1 from public.proposal_sections where proposal_id = v.id and checks <> '[]') then 'needs_input'
          when v.status in ('pending_approval', 'approved', 'delivery_failed') then 'draft'
          else v.status end
      where id = v.id;
    end if;
    v_old := case when v.status in ('pending_approval', 'approved', 'delivery_failed')
      and not exists (select 1 from public.proposal_reviews where proposal_id = v.id and voided_at is null)
      then '. It needs approval again' else '' end;
    insert into public.activity_log (proposal_id, subject_id, actor_id, actor_name, event, message)
    values (v.id, p_to, p_actor, v_actor.full_name, 'reassigned',
      'New owner: moved from ' || v_from.full_name || ' to ' || v_to.full_name || v_old);
    v_moved := v_moved + 1;
  end loop;

  if v_moved = 0 then return jsonb_build_object('error', 'nothing_to_move'); end if;
  perform private.log_team(p_actor, p_from, 'reassigned', 'Proposals moved: ' || v_moved || ', from '
    || v_from.full_name || ' to ' || v_to.full_name);
  return jsonb_build_object('moved', v_moved, 'name', v_to.full_name);
end $$;


-- 5. The Team page ------------------------------------------------------------------------

-- Everything the page shows, in one read. A demo account sees only the demo team, so a visitor to the
-- public demo never sees real colleagues. Only admins get the proposals and the activity.
create function public.list_team(p_actor uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with viewer as (
    select * from public.profiles where id = p_actor and is_active and role in ('admin', 'manager')
  ), people as (
    select p.*, viewer.role = 'admin' as for_admin, private.is_protected(p) as is_protected
    from public.profiles p cross join viewer where p.is_demo or not viewer.is_demo
  )
  select jsonb_build_object(
    'hasManager', exists (select 1 from public.profiles where role = 'manager' and is_active
      and password_set_at is not null),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'name', full_name, 'email', email, 'role', role, 'is_active', is_active,
      'has_joined', password_set_at is not null, 'is_protected', is_protected,
      'open_proposals', case when for_admin then (select coalesce(jsonb_agg(jsonb_build_object(
          'company', o.company_name, 'client', o.client_name, 'status', o.status) order by o.updated_at desc), '[]')
        from public.proposals o where o.owner_id = people.id and private.is_open(o)) else '[]' end,
      'invite', (select jsonb_build_object('state', e.state, 'updated_at', e.updated_at, 'detail', e.error_detail)
        from public.email_sends e where e.recipient_id = people.id and e.kind = 'invite' order by e.created_at desc limit 1)
    ) order by is_active desc, lower(full_name)), '[]') from people),
    'activity', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'message', message, 'actorName', actor_name, 'level', level, 'detail', error_detail, 'at', created_at
    ) order by id desc), '[]') from (
      select a.* from public.activity_log a cross join viewer
      where a.proposal_id is null and viewer.role = 'admin'
        and (not viewer.is_demo or a.actor_id is null or a.actor_id in (select id from public.profiles where is_demo))
      order by a.id desc limit 50) latest)
  ) from viewer
$$;


revoke execute on function private.log_team, private.refuse_team, private.is_protected, private.may_add, private.is_open,
  private.invites_left from public;
revoke execute on function public.check_new_person, public.add_person, public.start_invite, public.finish_invite,
  public.join_team, public.log_team_failure, public.update_person, public.reassign_proposals, public.list_team
  from public, anon, authenticated;
grant execute on function public.check_new_person, public.add_person, public.start_invite, public.finish_invite,
  public.join_team, public.log_team_failure, public.update_person, public.reassign_proposals, public.list_team
  to service_role;

commit;
