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
- [ ] You: run `0002_create_and_draft.sql` in Supabase
- [ ] You: scenarios 1, 2 and 3 pass on your computer and on the public link

## Phase 4: Edit and regenerate (Tuesday)

- [ ] Proposal screen with six sections, showing "Date of call" and "Prepared: set when approved"
- [ ] "Details to fill in" panel that updates the draft without calling Claude
- [ ] Edit a section by hand
- [ ] Regenerate one section with an instruction
- [ ] "Check this" items that block submitting until resolved
- [ ] Correct client details after drafting
- [ ] Protection against two tabs overwriting each other
- [ ] Activity list
- [ ] Check: test scenario 4 passes

## Phase 5: Approval (Tuesday)

- [ ] Submit, with the server refusing any gaps
- [ ] Frozen snapshot for the manager
- [ ] Manager email with a link to the approval page
- [ ] "Manager wasn't notified" message and Email again
- [ ] Approvals list and approval page
- [ ] Approve, and reject with a required comment
- [ ] Nobody can approve their own proposal
- [ ] Salesperson emailed either way
- [ ] Only active people are emailed, and a clear message if there is no active manager
- [ ] Editing after submitting or approving cancels it
- [ ] Check: test scenario 5 passes

## Phase 6: PDF and client page (Wednesday)

- [ ] Proposal PDF from the approved snapshot
- [ ] Letters with two marks, such as `ọ̀`, print correctly in the PDF (the accent is misplaced in the Phase 1 test)
- [ ] Public client page with an unguessable link
- [ ] Download PDF for staff and client
- [ ] Both dates on the client page and PDF: "Date of call" and "Prepared" (the approval date, Lagos time)
- [ ] Link stops working if the approval is cancelled
- [ ] Check: page and PDF match the snapshot, and `₦`, `€` and `£` display

## Phase 7: Sending (Wednesday)

- [ ] Exact email preview
- [ ] Send with the PDF attached
- [ ] Database rule that allows only one client email
- [ ] Failed send: plain message, Try again, Download PDF
- [ ] Unconfirmed send: "Check your Gmail Sent folder"
- [ ] Daily cap on client emails
- [ ] Check: test scenario 6 passes, and ten rapid sends produce one email

## Phase 8: My proposals and failures (Wednesday)

- [ ] Four status cards
- [ ] Proposals table with filters
- [ ] Every failure in PLAN.md section 5 shown, logged and on a card
- [ ] Alert email when the database itself fails
- [ ] `SIMULATE_FAILURE` for testing, ignored on the live site
- [ ] Check: test scenario 7 passes

## Phase 9: Final checks (Wednesday)

- [ ] Daily job that keeps the Supabase project awake
- [ ] All 7 scenarios on the public link
- [ ] Light and dark on every screen, and phone width
- [ ] No keys in the browser code or the repository
- [ ] Claude spend checked

## Phase 10: Team page (only after all 7 tests pass on the public link)

- [ ] People list with role and status: active, invited, deactivated
- [ ] Add a person: admins add any role, managers add salespeople only
- [ ] Invitation email through our Gmail code, and Send a new link
- [ ] Set-password page
- [ ] Deactivate and reactivate, with all history kept
- [ ] Change a person's role
- [ ] Reassign open proposals, recorded in the activity log
- [ ] Warning for admins when there is no active manager
- [ ] Demo accounts protected, and a daily cap on invitations
- [ ] Every Team action checked on the server and logged
- [ ] Check: a new person can join from the emailed link and log in
- [ ] Check: a deactivated person is stopped at once and gets no emails
- [ ] Check: a manager can't add managers or admins, and an admin can't approve
- [ ] Check: the last active admin can't be removed

## Final task before submitting

- [ ] Remove the `/setup-check` page, its routes, hooks and components, and the test PDF
- [ ] Remove `SETUP_CHECK_KEY` from the code, `.env.example` and PLAN.md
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
