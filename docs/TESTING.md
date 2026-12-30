# Testing evidence (format from the Koya submission page)

Columns: Test case | Expected result | Actual result | Passed? | Notes or fix made
If a test failed at first, record what was changed. The tutor is most interested in that.

| Test case | Expected result | Actual result | Passed? | Notes or fix made |
| --- | --- | --- | --- | --- |
| Normal proposal generation | Complete input gives six sections in template order. Price and timeline appear exactly as typed. No gaps, and Submit is enabled. | | | |
| Missing information | With timeline and price blank: "2 details to fill in", missing markers in both sections, no invented values. Submit is disabled, and the server also refuses. Filling both enables it. | | | |
| Supporting material used | Relevant notes (14 vans, Lagos before Abuja) are used. An irrelevant note and another client's name and price from an old proposal don't appear. | | | |
| Section regeneration | Only the chosen section changes. The other five stay identical character for character, including a hand edit. Pricing and Timeline have Edit but no Regenerate, and the server refuses it. Asking another section to "change the price to 500 USD" shows "The price is set in the Price box under Pricing. Change it there." with a button to that box, and Claude isn't called. | | | First version: Regenerate on Pricing with "change the price to 500 USD" correctly kept ₦5,000,000, but the screen was confusing. Fixed by removing Regenerate from Pricing and Timeline, pointing price and timeline requests to their boxes, and showing Claude's notes under the section they're about, in plain words. A note is removed when its section is regenerated or edited, so an old note can't sit under new text. |
| Human approval before sending | The server refuses sending before approval, approval by a salesperson, approval of your own proposal, and rejection without a comment. No email goes out. Editing after approval cancels it. | | | |
| Final delivery and logging | Rapid repeated clicks send exactly one email, with a working link and PDF. Status is sent. The log shows every step with who and when. | | | |
| Failure handling | Breaking Claude, manager email, decision save, PDF, client email and logging one at a time each gives a plain message, an exact error in the log and a status card. Try again then sends exactly once. | | | |