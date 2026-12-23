Portico is an operations portal for small service firms: law practices, agencies and consultancies. It is a **concept project**: the product and every business in it are fictional, and its photos are AI-generated. The name means a columned entrance, the place where people arrive. The identity, **Plum**, takes that literally: coloured paper in arched niches on a dark plum wall, and an interface in the colours of the paper.

## Voice

- Plain, calm, specific. Short sentences. Speak to the firm as "you"; the product does not say "I".
- Sentence case everywhere. No uppercase labels.
- No exclamation marks, no emoji, no "AI-powered". The assistant is "the assistant" and its output is "Read by the assistant".
- Numbers are exact: "REQ-0142", "18 Dec, 09:12", "$1,200".

## Colour

The five colours come from Sanzo Wada's *A Dictionary of Color Combinations*. Each has one job.

| Colour | Job |
| --- | --- |
| `orange` | The one primary action per view, the logo, the assistant's mark, and New |
| `pink` | In review; headlines at night |
| `lilac` | Awaiting payment; neutral notices |
| `plum` | Paid; headlines by day |
| `rust-fill` (terracotta, darkened for white text) | Payment failed |

- They are fills. Text on orange, pink, lilac and `pale` is `on-color` in both themes; text on plum and rust is `on-plum`.
- Text uses `ink`, `ink-muted`, `accent` (headlines, links, current page) and `rust` (errors, always with a word).
- `pale` is for the assistant and for the request form. It stays pale in both themes, so what the assistant wrote is always easy to find. Use `.pt-pale` (or `.pt-fill--orange`, `--pink`, `--lilac`), which switches the text and control colours inside it.
- Two themes, **Day** (pale pink) and **Night** (plum), follow the system setting, with a manual toggle. Photos do not change.
- Every text pair passes 4.5:1, and control borders and the focus ring pass 3:1, in both themes.

## Type

- **Gloock** for headlines, figures and article titles. One weight, no italic. Never under 28px, except the wordmark.
- **Figtree** for everything else, 400, 500 and 600. Numbers in lists use tabular figures (`pt-mono`).
- Scale: `display-hero` 56–124 (home only) · `display-xl` 44–80 · `display-lg` 38–56 · `display-md` 28–38 · `title` 20/600 · `body` 17 · `body-sm` 15. Interface text does not go below 15px; only the concept banner is 13px.

## Space, shape, depth

- 4px base, tokens `space-1` to `space-24`. The page gutter grows from 20 to 48px.
- Corners: `radius-sm` 14 for inputs, `radius-md` 20 for cards and photos, pills for buttons and stamps.
- Depth is colour, not lines or shadows: a card is `paper` on `ground`. `shadow-2` only for floating layers.

## Photography

- Paper on a plum wall. Rules in `art-direction/guide.md`; every image is AI-generated and the site says so.
- Public pages, the request form and sign-in only. The portal and admin have no photos.
- One photo per section, `radius-md` corners, except the home hero, which runs to the edge of the page.
- No text over a photo, except on the tall photo beside a form, where it sits on the darkened lower part. The alt text says what is in the picture.

## Motion

- One curve, `cubic-bezier(.2,.7,.2,1)`; 160ms for hovers, 420ms for entrances (8px rise, 50ms stagger, first paint only).
- Nothing loops, bounces or parallaxes. Everything is off under `prefers-reduced-motion: reduce`.

## Iconography

- No icon library. Words first. Two drawn marks: the wordmark's doorway and the assistant's small solid arch.

## Always

- The concept banner (`.pt-concept`) is on every page and says that data is sample data and images are AI-generated.
- Sample people and businesses are invented; emails use `example.com`.
