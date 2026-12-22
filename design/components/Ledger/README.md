# Ledger

The request list, shared by the admin panel and the client area. `div.pt-ledger-wrap` (a size container) > `div.pt-ledger` > `pt-ledger__head` + `a.pt-ledger__row`s.

- Under 600px of container width each row stacks: ref and stamp on top, title, then client and date. From 600px it becomes four columns: Ref, Request (client beneath the title), Received, Status.
- Refs and timestamps use tabular figures (`pt-ledger__id`, `pt-mono`); titles use `title`.
- Rows are links to the request detail; the selected row takes `selected`.
- Entering rows may rise in with `pt-rise` and `--i` (0, 1, 2…) for a 50ms stagger — first paint only, never on refresh.
- Consumer provides: rows already filtered by RLS (a client sees only their own), date formatting, and an empty state (an outline `pt-arch` with one sentence).
