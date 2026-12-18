Portico is an operations portal for small service firms: law practices, agencies and consultancies. It is a **concept project**: the product and every business in it are fictional. The look borrows from the thing it is named after, a columned entrance: limestone and oxidised copper, arch-topped frames, ledger-like lists, and an assistant that writes in the margin rather than chatting.

## Voice

- Plain, calm, specific. Short sentences. Speak to the firm as "you"; the product does not say "I".
- Sentence case everywhere except `label`-style eyebrows and stamps, which are uppercase.
- No exclamation marks, no emoji, no "AI-powered". The assistant is "the assistant" and its output is "Read by the assistant".
- Real copy: "Run the practice, not the inbox." · "Tell us what you need and we will reply within a business day." · "Not summarised yet."
- Numbers are exact and in `mono`: "REQ-0142", "18 Dec 09:12", "$1,200".

## Colour

- Every page sits on `ground`; cards, the ledger and forms are `paper` with a `line` border and `shadow-1`; headers and selected rows are `stone`.
- Text is `ink`; secondary text `ink-muted`. Both pass 4.5:1 on `ground`, `paper` and `stone` in Day and Night.
- `verdigris` is the brand: the one primary button per view, links, active nav, and done/paid. Text on it is `on-verdigris`.
- `ochre` belongs to the assistant and to "New": the marginalia mark, highlights (`ochre-soft`), new stamps. It is never used for text.
- `slate` means in progress; `brick` means danger or failure, always with a word.
- Two themes: **Day** (default) and **Night**, following `prefers-color-scheme` with a manual toggle. Night lightens `verdigris`, so its text flips to dark `on-verdigris`.
- Focus is a 2px solid `focus` outline with a 2px offset on every interactive element.

## Type

- `display` is Newsreader (variable, optical size), for headlines, metric numerals, article titles and the assistant's italic `marginalia`.
- `sans` is Hanken Grotesk for interface and body text; `mono` is IBM Plex Mono for references, times and money. All three are on Google Fonts (load with `next/font/google`).
- Scale: `display-xl` 56 (40 on mobile) · `display-lg` 40 · `display-md` 28 · `title` 18/600 · `body` 16 · `body-sm` 14 · `label` 12 uppercase · `mono` 13.
- Body copy never goes below 16px; inputs are always 16px.

## Space, shape, depth

- 4px base: `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-6` 24 · `space-8` 32 · `space-12` 48 · `space-16` 64 · `space-24` 96.
- Mobile first: page gutter `space-4`, card padding `space-4`; from 640px both grow to `space-6`/`space-8`. Marketing sections breathe at `space-16` (mobile) and `space-24` (desktop).
- Corners: `radius-xs` for stamps, `radius-sm` for controls, `radius-md` for cards. `radius-arch` is the signature: top corners only, on tall frames (see Arch).
- Depth is borders first. `shadow-1` only under cards on `ground`; `shadow-2` only for floating layers.

## Motion

- One curve, `cubic-bezier(.2,.7,.2,1)`; 160ms for hovers and colour, 420ms for entrances.
- Entrances rise 8px and fade in, staggered 50ms with `pt-rise` and `--i`. Only on first paint of a page, never on data refresh.
- Hover on forward buttons nudges the arrow 3px. Nothing loops, bounces or parallaxes.
- Under `prefers-reduced-motion: reduce` every animation and transition is off and elements render in place.

## Iconography

- No icon library is part of the brand. Use words first. Where an icon is needed in the app, use Lucide at 1.5px stroke, 20px, in `currentColor`, and flag it in review.
- Two drawn marks exist, both inline SVG: the wordmark's arch-with-doorway (fill `verdigris`) and the assistant's small solid arch (fill `ochre`).
- No emoji, ever.

## Components

Components are plain CSS classes in `components/bundle.css` (prefix `pt-`), meant to be ported to React Server Components in the Next.js app: Button, Field (with TOTP code), Stamp, Ledger, Marginalia, Metric, Arch, ArticleCard, Nav. HomeScreen and AdminScreen are direction screens, not components.

## Always

- The concept banner (`.pt-concept`) is on every page.
- Sample people and businesses are invented; emails use `example.com`.
