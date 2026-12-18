# Field

A labelled input: `label.pt-field` > `span.pt-field__label` + `input.pt-input` (or `textarea`) + optional `pt-field__hint` or `pt-field__error`.

- Labels sit above, in the `label` style (uppercase, 12px). Never use the placeholder as the label.
- Inputs are 16px so iOS does not zoom; borders are `line-strong`, focus switches to `focus` with a 1px inner ring.
- Errors: add `pt-field--error`, write what to do in `brick` text ("Tell us who the request is for."), and set `aria-invalid` and `aria-describedby` on the input.
- **TOTP code** (`.pt-otp`): six single-digit `inputmode="numeric"` boxes in `mono` 24px with a gap after the third; paste of a full code must fill all six. Used for Supabase MFA enrolment and challenge.
