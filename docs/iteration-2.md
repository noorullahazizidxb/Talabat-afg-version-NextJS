# Iteration 2 — ranked improvements (December 2026)

Baseline: typecheck, lint (1 old warning), 73 tests, production build and Docker image pass.

| # | Problem | Change | Check |
| --- | --- | --- | --- |
| 1 | Groceries, flowers, medicine, donations and mart look orderable ("Shop now", "Donate now", header links) and end on "coming soon". | Food first; other cards marked "Coming soon" with no order wording; header links marked "Soon"; hero stops promising groceries. | Home and header show which services work, before any click. |
| 2 | A server that never answers leaves a spinner forever. | Requests time out after 15 s with the normal "can't reach" message and retry. Order retry keeps its Idempotency-Key. | Test with a fetch that never resolves. |
| 3 | After a render error, using Back still shows the error screen. | Reset the error boundary when the route changes. | Test. |
| 4 | Slow page changes give no sign that anything happened. | Thin top progress bar during route changes (transform only, respects reduced motion). | Browser with a delayed chunk. |
| 5 | Adding to the cart is silent for screen-reader users. | Polite announcement "Added {item} to your cart". | Test. |
| 6 | Items with options can only be added one at a time. | Quantity stepper in the options dialog; the button shows the line total. | Test and browser. |
| 7 | With applications closed, the partner form can be filled in completely before saying so. | Say it above the form and disable the fields. | Browser. |
| 8 | From the home page at desktop width there is no link to the restaurants in the header. | Add "Restaurants" to the home header. | 1024 and 1440 px, header on one line. |
| 9 | Closed restaurants look like open ones in the list. | Dim the closed card's picture; the badge stays. | Browser; axe contrast. |
| 10 | If live order updates keep failing, the page silently shows an old status. | "Couldn't update. Retrying." notice until a refresh succeeds. | Test. |
| 11 | Order dates show seconds and differ between pages. | One date format everywhere. | Browser. |
| 12 | No protection against framing by other sites in modern browsers, or injected `<base>`/plugins. | Small Content-Security-Policy (`frame-ancestors`, `object-src`, `base-uri`, `form-action`). | Response headers; no console violations. |
| 13 | `/theme-studio` fails contrast (2.35:1 in dark). | Use the AA button colour. | axe. |
| 14 | Pages have no description for search results and shared links. | A default meta description; restaurant pages keep their own. | HTML of `/`. |

Carried over: search by cuisine name is being added by the backend; checked here once it is up.

Suggestions, not built (need product decisions or new services): "Order again", saved favourites, delivery-time estimate at checkout, a real partner-application service, image resizing (needs `sharp` or a CDN).
