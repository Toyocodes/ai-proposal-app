# Testing evidence (format from the Koya submission page)

Columns: Test case | Expected result | Actual result | Passed? | Notes or fix made
If a test failed at first, record what was changed. The tutor is most interested in that.

| Test case | Expected result | Actual result | Passed? | Notes or fix made |
| --- | --- | --- | --- | --- |
| Normal proposal generation | Complete input gives six sections in template order. Price and timeline appear exactly as typed. No gaps, and Submit is enabled. | | Yes, on the public link | |
| Missing information | With timeline and price blank: "2 details to fill in", missing markers in both sections, no invented values. Submit is disabled, and the server also refuses. Filling both enables it. | | Yes, on the public link | |
| Supporting material used | Relevant notes (14 vans, Lagos before Abuja) are used. An irrelevant note and another client's name and price from an old proposal don't appear. The text speaks to the client ("You mentioned…") and never says "your notes" or "the call notes". | | Yes, on the public link | First version: the proposal could say "your notes" to the client, who has never seen them. Fixed in the prompt, and the fact check now flags it. |
| Section regeneration | Only the chosen section changes. The other five stay identical character for character, including a hand edit. Pricing and Timeline have Edit but no Regenerate, and the server refuses it. Asking another section to "change the price to 500 USD" shows "The price is set in the Price box under Pricing. Change it there." with a button to that box, and Claude isn't called. | | Yes, on the public link | First version: Regenerate on Pricing with "change the price to 500 USD" correctly kept ₦5,000,000, but the screen was confusing. Fixed by removing Regenerate from Pricing and Timeline, pointing price and timeline requests to their boxes, and showing Claude's notes under the section they're about, in plain words. A note is removed when its section is regenerated or edited, so an old note can't sit under new text. |
| Human approval before sending | The server refuses sending before approval, approval by a salesperson, approval of your own proposal, and rejection without a comment. No email goes out. Editing after approval cancels it. The salesperson's page shows the decision within about 5 seconds, without a reload. | | Yes, on the public link | First version: the salesperson often had to reload to see the decision, because the page only checked again if its data was over a minute old. Fixed: it checks every 5 seconds while it waits, and straight away when they return to the tab. |
| Final delivery and logging | Rapid repeated clicks send exactly one email, with a working link and PDF. Status is sent. The log shows every step with who and when. | | Yes, on the public link | First version: the PDF could leave a section heading, or a list number, alone at the bottom of a page. The library ignored the setting meant to prevent it. Fixed by keeping each heading in one block with the start of its text. |
| Failure handling | Breaking Claude, manager email, decision save, PDF, client email and logging one at a time each gives a plain message, an exact error in the log and a status card. Try again then sends exactly once. If the email goes out but can't be recorded, the page says so, blocks a second send, and later asks the salesperson to check the Sent folder. | | Yes, on the public link | First version: when the email went out but couldn't be recorded, the page also said "Sending…", and later blamed a dropped connection. Fixed: it gives the real reason, and still does after a reload. |

## Team page (extra feature, not one of the 7 PRD tests)

Checked before release on a test database and mail server. Fill in the last three columns after testing with real emails.

| Test case | Expected result | Actual result | Passed? | Notes or fix made |
| --- | --- | --- | --- | --- |
| Adding a person | They get one email, set their own password from the link and are logged in. A used or expired link is refused with the reason. | | | |
| Who may do what | A manager can add salespeople only. An admin can't approve. Nobody can change their own role, and the three demo accounts can't be changed. The server refuses, and logs who tried. | | | |
| Deactivating a person | They're stopped straight away, can't log in and get no emails. Nothing they did is deleted. | | | |
| Moving proposals | Open proposals move to an active salesperson. Submitted or approved ones go back to draft, and the client's link stops working. The move is in both activity lists. | | | |
| Always one admin | The database refuses to remove the last active admin, even if two people try at once. | | | |
| Invitation email fails | "Added, but the email wasn't sent", with the reason and Send a new link. | | | First version: an invited manager who had never joined counted as "having a manager". Fixed: the warning stays until they set their password. |
| Later submissions go to the same manager | The first submission emails every manager. After a decision, only the manager who decided last is emailed, and the salesperson sees their name. Every manager still sees it and can decide. If that manager is deactivated or changes role, every manager is emailed instead. | | | |
