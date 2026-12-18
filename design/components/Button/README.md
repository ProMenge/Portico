# Button

A command, set in `sans` 600 at 15px with a 44px minimum touch height. Classes: `pt-btn` plus one of `pt-btn--primary`, `--secondary`, `--quiet`, `--danger`; add `pt-btn--sm` (36px) only in dense admin toolbars.

- **Primary** (`verdigris` fill, `on-verdigris` text) at most once per view, for the thing the page exists for: "Start a request", "Verify", "Send payment link".
- **Secondary** for the alternative path; **quiet** for navigation-like actions inside content ("View all requests").
- **Danger** only for irreversible actions, outlined in `brick`; confirm in a dialog.
- Verb first, sentence case, no trailing punctuation. A forward action may end with `<span class="pt-arrow">→</span>`, which nudges 3px on hover.
- Consumer provides: the element (`<button>` or `<a>`), label, `disabled` / `aria-disabled` while pending, and a pending label ("Checking…").
