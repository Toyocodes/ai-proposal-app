# Batch 4: Greetings, and the same manager for later submissions

## 1. Before you test

1. In Supabase, open **SQL Editor > New query**, paste all of [0007_same_reviewer.sql](../supabase/migrations/0007_same_reviewer.sql) and click **Run**. Do this **before you push**.
2. Restart `npm run dev`.

No new environment variables.

## 2. Test

You need two active managers: Ada (demo) and the one you added in batch 3, called "Ben" here. Use separate private windows.

| # | Do this | You should see |
| --- | --- | --- |
| 1 | Log in as Ada | "Good morning/afternoon/evening, Ada", how many proposals to review, then "Nothing goes to a client until you approve it." |
| 2 | Log in as demo admin | The Team page greets Femi |
| 3 | As Tolu, submit a new proposal | Both managers are emailed. Tolu sees "With a manager for approval" |
| 4 | As Ada, ask for changes. As Tolu, edit it and submit again | Only Ada is emailed. Tolu sees "With Ada for approval" |
| 5 | Open **Approvals** as Ada, then as Ben | It's in both lists: "You are reviewing" for Ada, "Ada is reviewing" for Ben |
| 6 | As Ben, approve it | It works, and Tolu sees Ben's decision |
| 7 | As Tolu, choose **Edit proposal**, change something and submit again | Only Ben is emailed, because Ben decided last |
| 8 | As demo admin, deactivate Ben, then look at the proposal as Tolu | "Manager wasn't notified", saying Ben can't approve proposals any more |
| 9 | Click **Email again** | Ada is emailed. Tolu sees "With Ada for approval" or "With a manager for approval" |
| 10 | Reactivate Ben, push, then repeat 1 to 5 on the public link | The same |

## 3. Good to know

- **The latest decision counts.** If Ada asked for changes and Ben then approved, later submissions go to Ben.
- **A cancelled approval still counts,** because that manager knows the proposal.
- **Existing proposals follow the rule too,** using decisions already made.

## 4. Commit message

```
Greet managers and admins; send later submissions to the manager who decided last
```
