# To-do list

`[x]` means done **and** tested. Phases match [PLAN.md](PLAN.md). "You" marks tasks only you can do.

## Phase 1: Setup (Tuesday)

- [x] Read the brief and mockups, write the plan, agree the open questions
- [x] Next.js project with TypeScript and Tailwind
- [x] `.gitignore` that keeps every `.env` file out of git, except `.env.example`
- [x] `.env.example` with every variable name
- [x] Theme colours as shared variables, light and dark
- [x] Fonts: Bricolage Grotesque and Figtree
- [x] Theme toggle that remembers the choice
- [x] Shared components: button, fields, card, status pill, alert, page header, logo, icons
- [x] API helper, error format and TanStack Query
- [x] Temporary setup check page: settings, test email, test PDF
- [x] You: fill in the environment variables
- [x] You: test email and PDF
- [x] You: commit, push, and deploy to Vercel with the same variables
- [x] Test email and PDF work from the Vercel link

## Phase 2: Database and login (Tuesday)

- [x] Tables, constraints and indexes, ready for the Team page (admin role, active or not, proposal owner, invitations)
- [x] Database refuses to remove the last active admin
- [x] Row level security on every table, and database functions closed to the public
- [x] You: run the migration in Supabase
- [x] You: turn off public sign-up in Supabase
- [x] Seed script for the three demo accounts
- [x] You: run the seed script
- [x] Session refresh and page protection (`proxy.ts`)
- [x] `requireUser` and `requireRole`, which also refuse deactivated people
- [x] Login page with "Log in as demo salesperson / manager / admin"
- [x] Sidebar, current user and log out
- [x] You: add `DEMO_ADMIN_EMAIL` in Vercel and redeploy
- [x] You, on your computer and on Vercel: each demo user reaches their own home page and can't open another's
- [x] Fixes: avatar no longer covered by the Next.js "N" badge, clear Log out button, "Page not found" page

## Phase 3: Form and generation (Tuesday)

- [x] Intake form in four groups with the draft checklist
- [x] Create-proposal route with server checks
- [x] Claude prompt and structured sections
- [x] Placeholders and `findGaps()`
- [x] Fact check: numbers, amounts, dates, percentages, links and quotes
- [x] Usage log, output limits, daily cap, at most one retry
- [x] Failed draft keeps the form and explains what happened
- [x] Scenarios 1, 2 and 3 pass with real Claude drafts on a test database (the server refusing Submit comes in Phase 5)
- [x] You: run `0002_create_and_draft.sql` in Supabase
- [x] You: test locally, which found the four fixes below
- [x] Fix: supporting material that doesn't match the scope is left out, with a note to the salesperson
- [x] Fix: the proposal page no longer fetches the same proposal again after generating
- [x] Fix: the form asks about blank details before calling Claude
- [x] Fix: every error so far says why it happened, with "Technical details" underneath
- [ ] You: scenarios 1, 2 and 3 pass on your computer and on the public link

## Phase 4: Edit and regenerate (Tuesday)

- [x] Proposal screen matching mockup 04, showing "Date of call" and "Prepared: set when approved"
- [x] "Details to fill in" panel that updates the draft without calling Claude
- [x] Edit a section by hand
- [x] Regenerate one section with an instruction
- [x] "Check this" items that count as unfinished until removed or confirmed (the server refusing Submit comes in Phase 5)
- [x] Correct client details after drafting
- [x] Protection against two tabs overwriting each other
- [x] Claude's notes and the Activity list
- [x] Test scenario 4 passes on a test database (hand edit checked with a stand-in for Claude, regenerating also with real Claude)
- [ ] You: run `0003_edit_and_regenerate.sql` in Supabase
- [ ] You: test scenario 4 passes on your computer and on the public link
- [x] Price and Timeline boxes when editing, with a locked chip in the sentence and an offer to move a typed amount
- [x] Fix: no Regenerate on Pricing and Timeline, price and timeline requests point to their boxes, and Claude's notes sit under their section
- [x] Fix: each note from Claude belongs to one section, and goes when that section is regenerated or edited
- [x] Fix: the proposal never mentions "your notes" or "the call notes" to the client. The prompt forbids it and the fact check flags it
- [ ] You: test these fixes on your computer and on the public link
- [ ] You: test the Price and Timeline boxes ([BATCH1.md](BATCH1.md), 1 to 5)

## Phase 5: Approval (Tuesday)

- [x] Submit, with the server refusing any gaps
- [x] Frozen snapshot for the manager
- [x] Manager email with a link to the approval page
- [x] "Manager wasn't notified" message and Email again
- [x] Approvals list: oldest first, with company, salesperson, price, how long it has waited, and a count like "3 waiting"
- [x] Approvals list: 10 rows per page
- [x] Approval page
- [x] Approve, and reject with a required comment
- [x] Nobody can approve their own proposal
- [x] Salesperson emailed either way
- [x] Only active people are emailed, and a clear message if there is no active manager
- [x] Editing after submitting or approving cancels it
- [x] Check: test scenario 5 passes on a test database and mail server
- [ ] You: run `0004_approval_and_client_page.sql` in Supabase
- [ ] You: test it with real emails ([BATCH1.md](BATCH1.md), 6 to 16)

## Phase 6: PDF and client page (Wednesday)

- [x] Proposal PDF from the approved snapshot
- [x] Fix: a heading is never left alone at the bottom of a page, and a list number stays with its item
- [x] Letters with two marks, such as `ọ̀`, print correctly in the PDF and in headings on screen
- [x] Public client page with an unguessable link
- [x] Download PDF for staff and client
- [x] Both dates on the client page and PDF: "Date of call" and "Prepared" (the approval date, Lagos time)
- [x] Link stops working if the approval is cancelled
- [x] Check: page and PDF match the snapshot, and `₦`, `€` and `£` display
- [ ] You: test it ([BATCH1.md](BATCH1.md), 17 to 20)

## Phase 7: Sending (Wednesday)

- [x] Exact email preview
- [x] Send with the PDF attached
- [x] Database rule that allows only one client email
- [x] Failed send: plain message, Try again, Download PDF
- [x] Unconfirmed send: "Check your Gmail Sent folder"
- [x] Daily cap on client emails
- [x] Check: test scenario 6 passes on a test mail server, and ten rapid sends produce one email
- [ ] You: run `0005_send_and_status_cards.sql` in Supabase
- [ ] You: test it with real emails ([BATCH2.md](BATCH2.md), 1 to 8)

## Phase 8: My proposals and failures (Wednesday)

- [x] Four status cards, matching mockup 02
- [x] Proposals table matching mockup 02: avatars, "Next step" column and filters
- [x] Proposals table: 10 rows per page, with counts that cover every row
- [x] Every failure in PLAN.md section 5 shown with its reason, logged and on a card
- [x] Alert email when the database itself fails
- [x] `SIMULATE_FAILURE` for testing, ignored on the live site
- [x] Delete draft, for proposals that were never submitted
- [x] Check: test scenario 7 passes on a test database and mail server
- [x] Pages update by themselves: proposal every 5 seconds while waiting, My proposals and Approvals every 10, only in a visible tab, and straight away on return
- [x] Fix: reopening a proposal shows the newest version, not the copy from last time
- [x] Fix: an email that went out but wasn't recorded gives the real reason, with no "Sending…" beside it
- [x] Fix: theme script warning, and dark mode on pages built in the browser
- [ ] You: test the live updates and the "not recorded" message on your computer and on the public link
- [ ] You: test it ([BATCH2.md](BATCH2.md), 9 to 20)

## Phase 9: Final checks (Wednesday)

- [ ] Daily job that keeps the Supabase project awake
- [x] All 7 scenarios on the public link
- [ ] Light and dark on every screen, and phone width
- [ ] No keys in the browser code or the repository
- [ ] Claude spend checked

## Phase 10: Team page (only after all 7 tests pass on the public link)

- [x] People list with role and status: active, invited, deactivated
- [x] People list: 10 rows per page
- [x] Add a person: admins add any role, managers add salespeople only
- [x] Invitation email through our Gmail code, and Send a new link
- [x] Set-password page
- [x] Deactivate and reactivate, with all history kept
- [x] Change a person's role
- [x] Reassign open proposals, recorded in the activity log
- [x] Warning for admins when there is no active manager
- [x] Demo accounts protected, and a daily cap on invitations
- [x] Every Team action checked on the server and logged
- [x] Check: a new person can join from the emailed link and log in
- [x] Check: a deactivated person is stopped at once and gets no emails
- [x] Check: a manager can't add managers or admins, and an admin can't approve
- [x] Check: the last active admin can't be removed
- [x] You: run `0006_team.sql` in Supabase
- [x] You: test it with real emails ([BATCH3.md](BATCH3.md))

## After Phase 10: small improvements

- [x] Approvals greets the manager, with how many proposals to review. Team greets the admin
- [x] Later submissions email only the manager who decided last, or every manager if that person can't approve any more
- [x] "Ada is reviewing" in every manager's list, and any manager can still decide
- [x] The salesperson is told if the only manager emailed leaves while a proposal waits
- [ ] You: run `0007_same_reviewer.sql` in Supabase
- [ ] You: test it ([BATCH4.md](BATCH4.md))

## Final task before submitting

- [x] Remove the `/setup-check` page, its routes and components, the test PDF, and its three hooks in `hooks/shared` (`useSetupStatus`, `useSendTestEmail`, `useDownloadTestPdf`)
- [x] Remove `SETUP_CHECK_KEY` from the code, `.env.example` and PLAN.md
- [ ] You: delete `SETUP_CHECK_KEY` from Vercel and your own `.env` file, then redeploy
- [ ] Check: `/setup-check` says "not found" on the public link

## Deliverables after the build (due Friday 1 January, 23:59)

- [ ] Public application link
- [ ] Generated proposal sample (PDF)
- [ ] Testing evidence table completed in [TESTING.md](TESTING.md)
- [ ] You: Loom video walkthrough
- [ ] You: reflection sheet
- [ ] One-page documentation
- [ ] You: submit everything
