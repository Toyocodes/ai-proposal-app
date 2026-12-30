# Batch 2: Phase 7 and Phase 8

Sending to the client once, the status cards and table, deleting drafts, and every failure shown in plain words.

## 1. Run this in Supabase first

After 0004 (see [BATCH1.md](BATCH1.md)), open **SQL Editor > New query**, paste all of [0005_send_and_status_cards.sql](../supabase/migrations/0005_send_and_status_cards.sql) and click **Run**. If any line fails, nothing is changed.

**Run 0004 and 0005 before you push**, because the new code needs both.

There's one new setting, `SIMULATE_FAILURE`, for your own computer only. Leave it out of Vercel. The live site ignores it.

## 2. Test

Use a client email address you can open. Real emails are sent.

### Phase 7: sending

| # | Do this | You should see |
| --- | --- | --- |
| 1 | Open an approved proposal | A progress bar, the exact email the client will get, and "Ready to send" |
| 2 | Double-click **Send to client** quickly | The button locks, then "Sent to the client" |
| 3 | Check the client's inbox | **One** email, with the PDF attached and a working link. Reply goes to the salesperson |
| 4 | Reload the sent proposal | No Send or Edit button |
| 5 | Change one character of `GMAIL_APP_PASSWORD`, restart, and send another approved proposal | "The email didn't go out, so the client has nothing yet.", the reason, **Try sending again** and **Download PDF**. The exact error is under "Technical details" |
| 6 | Put the password back, restart, and click **Try sending again** | It sends once |
| 7 | Add `SIMULATE_FAILURE=client_email_unknown` to your `.env`, restart `npm run dev`, and send | "We can't confirm whether this was sent". There's no way to send again until you answer |
| 8 | Click **It's not there**, remove the setting, restart, and send | It sends once |

### Phase 8: My proposals and failures

| # | Do this | You should see |
| --- | --- | --- |
| 9 | Open **My proposals** | Four status cards, and a table with coloured letters, Status, Next step and Updated |
| 10 | Click a card with one proposal, then a card with several | One opens the proposal. Several filter the table |
| 11 | Click **Needs you**, **With manager** and **Sent** | The right proposals, and the number beside each filter matches |
| 12 | Create more than 10 proposals (leave them as drafts) | 10 rows, then **Next** |
| 13 | Open a draft that was never submitted, click **Delete draft**, then **Cancel** | Nothing changes |
| 14 | Click **Delete draft**, then **Yes, delete it** | You're back on the list, and it's gone |
| 15 | Open a proposal that was submitted, even one taken back to edit | No **Delete draft** button |
| 16 | Set `SIMULATE_FAILURE=pdf`, restart, and click **Send to client** | "We couldn't create the PDF... nothing was sent", and a red card on My proposals |
| 17 | Set `SIMULATE_FAILURE=client_email_record`, restart, and send | "The email went out, but we couldn't record it. Don't send it again." No "Sending…" beside it, even after a reload. An alert arrives in the `GMAIL_USER` inbox. About 3 minutes later, without a reload: "Gmail accepted the email, but we couldn't save that it was sent. Check the Sent folder to confirm." |
| 18 | Answer **It's there: it was sent** | "Sent to the client", and still only one email |
| 19 | Remove `SIMULATE_FAILURE`, restart, and look at **Activity** on any proposal above | Every step, with who, when and the exact error |
| 20 | Repeat 1 to 4 and 9 to 14 on the public link | The same |

## 3. Good to know

- **"Sent" means Gmail accepted the email.** If the address doesn't exist, Gmail sends a bounce message to the `GMAIL_USER` inbox a little later. The app can't see it.
- **Daily limit:** each salesperson can send 15 client emails in 24 hours, because the demo login is public. Failed tries count too.
- **Deleted drafts** are hidden, not erased, so the log keeps who deleted them. The log entry is in Supabase, under `activity_log`. No screen shows it yet.

## 4. Commit message

If you commit both batches together, which is simplest because they share files:

```
Add approval, emails, PDF, client page, sending, status cards and delete draft
```

If you prefer to commit batch 2 separately:

```
Send to client once; add status cards, filters, pagination, delete draft and failure handling
```
