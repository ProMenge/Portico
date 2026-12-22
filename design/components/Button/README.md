# Button

A command: a pill in Figtree 600 at 16px, 48px high. Classes: `pt-btn` plus one of `pt-btn--primary`, `--secondary`, `--quiet`, `--danger`; add `pt-btn--sm` (40px) in the nav and in dense admin toolbars.

- **Primary** (`orange`, `on-color` text) for the thing the page exists for: "Start a request", "Verify", "Send payment link".
- **Secondary** for the alternative path; **quiet** for navigation-like actions inside content.
- **Danger** only for irreversible actions, outlined in `rust`; confirm before acting.
- Verb first, sentence case, no trailing punctuation.
- Consumer provides: the element (`<button>` or `<a>`), label, `disabled` / `aria-disabled` while pending, and a pending label ("Checking…").
