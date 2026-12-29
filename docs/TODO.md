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
- [ ] You: fill in `.env.local`
- [ ] You: test email and PDF on your computer
- [ ] You: commit, push, and deploy to Vercel with the same variables
- [ ] Test email and PDF work from the Vercel link

## Phase 2: Database and login (Tuesday)

- [ ] Tables, constraints and indexes
- [ ] Row level security on every table, and database functions closed to the public
- [ ] You: turn off public sign-up in Supabase
- [ ] Seed script for the two demo accounts
- [ ] Session refresh and page protection (`proxy.ts`)
- [ ] `requireUser` and `requireRole`
- [ ] Login page with "Log in as demo salesperson / manager"
- [ ] Sidebar, current user and log out
- [ ] Check: each demo user reaches their own home page and can't open the other's

## Phase 3: Form and generation (Tuesday)

- [ ] Intake form in four groups with the draft checklist
- [ ] Create-proposal route with server checks
- [ ] Claude prompt and structured sections
- [ ] Placeholders and `findGaps()`
- [ ] Fact check: numbers, amounts, dates, percentages, links and quotes
- [ ] Usage log, output limits, daily cap, at most one retry
- [ ] Failed draft keeps the form and explains what happened
- [ ] Check: test scenarios 1, 2 and 3 pass

## Phase 4: Edit and regenerate (Tuesday)

- [ ] Proposal screen with six sections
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
- [ ] Editing after submitting or approving cancels it
- [ ] Check: test scenario 5 passes

## Phase 6: PDF and client page (Wednesday)

- [ ] Proposal PDF from the approved snapshot
- [ ] Letters with two marks, such as `ọ̀`, print correctly in the PDF (the accent is misplaced in the Phase 1 test)
- [ ] Public client page with an unguessable link
- [ ] Download PDF for staff and client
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

- [ ] Remove the setup check page, its routes and `SETUP_CHECK_KEY`
- [ ] Daily job that keeps the Supabase project awake
- [ ] All 7 scenarios on the public link
- [ ] Light and dark on every screen, and phone width
- [ ] No keys in the browser code or the repository
- [ ] Claude spend checked

## Deliverables after the build (due Friday 1 January, 23:59)

- [ ] Public application link
- [ ] Generated proposal sample (PDF)
- [ ] Testing evidence table completed in [TESTING.md](TESTING.md)
- [ ] You: Loom video walkthrough
- [ ] You: reflection sheet
- [ ] One-page documentation
- [ ] You: submit everything
