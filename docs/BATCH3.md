# Batch 3: PDF headings, Team page and clean-up

## 1. Before you test

1. In Supabase, open **SQL Editor > New query**, paste all of [0006_team.sql](../supabase/migrations/0006_team.sql) and click **Run**. Do this **before you push**, because the Team page needs it.
2. In Vercel, check that `APP_URL` is your public address. The password links use it.
3. Delete `SETUP_CHECK_KEY` from Vercel and from your own `.env`. Nothing uses it any more.
4. Restart `npm run dev`.

No new environment variables.

## 2. Test

You need email addresses you can open. With Gmail, `yourname+ngozi@gmail.com` arrives in your normal inbox. Use a private window for the new person, so you stay logged in as the admin.

Links in emails open the address in `APP_URL`. On your computer that should be `http://localhost:3000`.

### PDF

| # | Do this | You should see |
| --- | --- | --- |
| 1 | Download the PDF of a proposal that runs to two pages or more | Every heading has text under it on the same page |

### Adding people

| # | Do this | You should see |
| --- | --- | --- |
| 2 | Log in as demo admin | The Team page: three people marked "Demo account", and **Add a person** |
| 3 | Add "Ngozi Eze" as a salesperson | "Added. Ngozi Eze was emailed a link…", and a new row marked "Invited" |
| 4 | Open the link from the email in a private window, and type two different passwords | "The two passwords are different." The link still works |
| 5 | Type the same password twice, at least 10 characters | Ngozi is logged in, on My proposals |
| 6 | Open the same link again and save a password | "This link has expired or was already used. Ask an admin for a new one." |
| 7 | Go back to the admin's window | Ngozi is now "Active", without a reload |
| 8 | Add someone with Ngozi's email | "Someone with this email is already on the team" |
| 9 | Log in as demo manager and open **Team** | You can add a salesperson only. No Activity |

### Someone leaves

| # | Do this | You should see |
| --- | --- | --- |
| 10 | As Ngozi, create two proposals. Submit one, and approve it as demo manager | One draft, one approved |
| 11 | As demo admin, click **Manage** beside Ngozi, then **Deactivate** | It asks first. Then "Deactivated", and a warning that 2 open proposals need a new owner |
| 12 | In Ngozi's window, click anything, then try to log in | They're stopped, and told the account is deactivated |
| 13 | Choose Tolu Bakare as the new owner and click **Move proposals** | "2 proposals moved to Tolu Bakare", and the warning goes |
| 14 | Log in as demo salesperson and open both | Tolu's name on them. The approved one is a draft again, and its Activity says who moved it |
| 15 | As demo admin, **Reactivate** Ngozi | They can log in again |
| 16 | Look at **Activity** on the Team page | Every step above, with who and when |

### When something fails

| # | Do this | You should see |
| --- | --- | --- |
| 17 | On your computer, change one character of `GMAIL_APP_PASSWORD`, restart, and add someone | "Added, but the email to … wasn't sent because Gmail rejected the app's password", with the exact error underneath |
| 18 | Put it back, restart, click **Manage** beside them, then **Send a new link** | The email arrives, and the link works |
| 19 | Open `/setup-check` while logged in | "Page not found" |
| 20 | Push, then repeat 2 to 7, 11 to 13 and 19 on the public link | The same |

### Optional: two rules the demo can't show

The demo admin and demo manager can't be deactivated in the app. These lines, in the Supabase SQL Editor, show the rules behind them.

**The last admin.** This should fail with `last_active_admin` and change nothing:

```sql
update public.profiles set is_active = false, deactivated_at = now() where role = 'admin';
```

**No manager.** Run this, then reload the Team page as demo admin. It should say "Proposals can't be approved until you add a manager".

```sql
update public.profiles set is_active = false, deactivated_at = now() where role = 'manager' and is_demo and added_by is null;
```

**Then run `npm run seed` straight away,** which switches the demo manager back on.

## 3. Good to know

- **Demo accounts manage only the demo team.** Anyone they add is a demo person too. To give the business its first real admin, add them on the Team page, then run this with their email:

  ```sql
  update public.profiles set is_demo = false where email = 'their.email@company.com';
  ```

- **Links last about an hour** (Supabase's default) and work once. A new link cancels the old one.
- **Limit:** each account can send 10 invitations in 24 hours, because the demo login is public.
- **Moved proposals:** the app doesn't email the new owner, so the admin has to tell them.
- **Forgotten passwords:** the app can't reset them yet.

## 4. Commit message

```
Add Team page with invitations, roles and reassigning; keep PDF headings with their text; remove setup check
```
