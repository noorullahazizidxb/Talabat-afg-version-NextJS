# Iteration 3 — ranked improvements (December 2026)

Evidence: a fresh review of everything since HEAD (by a reader given only the code), `npm audit`, and a look for CI and setup documents.

| # | Problem (evidence) | Change | Check |
| --- | --- | --- | --- |
| 1 | After saving a new address at checkout, the order can still go to the old one while the list reloads, or for good if the reload fails. | Add the saved address to the list at once; never fall back to another address while the chosen one is missing. | Test with a slow and a failing reload. |
| 2 | A rate-limited or unreachable token refresh signs the person out for good. | A failed refresh is "can't reach", not "signed out". | Test. |
| 3 | Leaving checkout while an order is being placed loses the confirmation, pulls the person back and wipes items added meanwhile. | Remove only what was ordered; go to the order's page if the person has left. | Test. |
| 4 | A lost response followed by a reload creates a second order. | Keep the idempotency key for the basket in session storage (1 h); notes don't change it. | Test: same key after remount. |
| 5 | The order can be placed at a different total from the one on the button. | Price again on submit; if the total changed, show it and wait for a second tap. | Test. |
| 6 | The cart keeps old prices when an item is added again; a stale price can keep "Place order" disabled. A free-delivery threshold of 0 is charged. | Take the newer price on add; trust the quote for the minimum; treat 0 as free delivery. | Tests. |
| 7 | A refused cancellation shows no reason: the dialog disappears. | Reload after the person has read the message. | Test. |
| 8 | Delivered orders never confirmed by the restaurant are polled for ever; "Load more" errors carry over to a new filter. | Stop polling after 24 h; reset paging state with the list. | Tests. |
| 9 | 23 dependency advisories (2 critical, dev tools) and the build-time PostCSS one in production. | `npm audit fix`; override Next's PostCSS. | `npm audit`. |
| 10 | Six unused components and utilities, two unused packages. | Delete. | typecheck, tests, build. |
| 11 | No README and no CI: a new developer has no first-run steps and nothing runs the gate. | README; a GitHub Actions workflow running the gate. | Run its steps locally. |
| 12 | Performance, Firefox and WebKit have never been measured. | Lighthouse and both browsers; fix what they find. | Scores and runs recorded. |

Left alone: the cart-step minimum uses saved prices (item 6 lets re-adding correct them); one payment request per collectable order in the list waits on the backend.
