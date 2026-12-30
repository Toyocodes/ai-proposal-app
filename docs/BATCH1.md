# Batch 1: Phase 4 fix, Phase 5 and Phase 6

The Pricing and Timeline editing fix, submitting and approving with emails, the PDF, and the client's page.

## 1. Run this in Supabase first

Open **SQL Editor > New query**, paste all of [0004_approval_and_client_page.sql](../supabase/migrations/0004_approval_and_client_page.sql) and click **Run**. If any line fails, nothing is changed.

It needs 0001 to 0003, which you've already run. Batch 2 has its own migration, 0005. **Run both before testing**, because the code for both batches is in the folder.

No new environment variables. Check that `APP_URL` in Vercel is your public address, because the links in emails use it.

## 2. Test

Start with `npm run dev`. Use two browsers (or one normal and one private window): one logged in as the demo salesperson, one as the demo manager.

### Phase 4 fix: price and timeline

Use a proposal with the price and timeline blank.

| # | Do this | You should see |
| --- | --- | --- |
| 1 | Click **Edit** on Pricing | A **Price** box at the top. In the sentence, a locked chip: "price not filled in yet" |
| 2 | Type `5,000 USD` in the Price box and save | The chip, the sentence and the green panel all show 5,000 USD |
| 3 | Edit Pricing again and try to delete the chip | It comes back, with "The price lives in the Price box, so it stays the same everywhere. Change it there." |
| 4 | Type `6000 USD` in the sentence | "Use 6000 USD as the price?" **Yes** moves it into the Price box. **No** leaves the text as you typed it |
| 5 | Do the same on Timeline with `8 weeks` | A **Timeline** box and chip that work the same way |

### Phase 5: approval

| # | Do this | You should see |
| --- | --- | --- |
| 6 | With a detail still missing, look at **Submit for approval** | It's disabled |
| 7 | Fill everything in, clear any "Check this", then submit | "With Ada for approval" and "Ada was emailed." |
| 8 | Check the manager's inbox | One email, with a link that opens the approval page |
| 9 | As the manager, open **Approvals** | A count such as "3 waiting", oldest first, with company, salesperson, price and waiting time |
| 10 | Open it and click **Reject with comment** with no comment | "Add a comment so Tolu knows what to change." |
| 11 | Add a comment and reject | The salesperson gets an email with the comment, and sees it on the proposal |
| 12 | As the salesperson, try to submit without changing anything | It's disabled, and says to make the change first |
| 13 | Make a change, submit, then approve as the manager | The salesperson is emailed, and the proposal shows "is approved" |
| 14 | On the approved proposal, choose **Edit proposal** and confirm | It's a draft again, and needs a new approval |
| 15 | Change one character of `GMAIL_APP_PASSWORD`, restart, and submit a proposal | "Manager wasn't notified", why, and **Email again**. It's still in the manager's list |
| 16 | Put the password back, restart, and click **Email again** | "Ada was emailed." |

### Phase 6: PDF and client page

| # | Do this | You should see |
| --- | --- | --- |
| 17 | Approve a proposal for a company called `Adébáyọ̀ & Sons`, priced `₦5,000,000`, then **Download PDF** | Correct accents, the ₦ sign, "Date of call" and "Prepared" (today) |
| 18 | Click **See the page your client gets**, and open that address in a private window | The proposal without logging in, with both dates and **Download PDF** |
| 19 | Change one character of that address | "This link isn't working" |
| 20 | Choose **Edit proposal**, then reload the client's page | "This link isn't working", because it's no longer approved |

Then repeat 7 to 13, 17 and 18 on the public link.

## 3. Good to know

- **Editing a submitted or approved proposal** starts with **Edit proposal**, which asks you to confirm. This way nobody cancels an approval by accident.
- **A rejected proposal** can be edited straight away, but must be changed before it can be submitted again.
- **"Prepared"** shows "Set when approved" until a manager approves.

## 4. Commit message

```
Edit price and timeline in place; add approval, notification emails, PDF and client page
```
