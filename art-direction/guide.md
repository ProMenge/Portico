# Art direction: Portico

Still life of paper on a dark plum wall: the requests a small firm receives, before anyone opens them.
All images are AI-generated for a concept project.

## The look
- **Subject:** envelopes, folded notes, index cards; at most one small object that names the topic
  (keys for security, coins for billing, a file box for operations). One idea per picture.
- **Setting:** matte dark aubergine wall or tabletop, `#291a2e`. Arched niches where the page is about arriving.
- **Colour:** paper in the palette only: orange `#fa9442`, pink `#ffa6d9`, lilac `#bfabcc`. Brass is allowed for hardware.
- **Light:** soft and directional from one side, with real shadows. Fine film grain.
- **Camera:** 50 mm, straight on for walls and doors, slightly above for tabletops. Room around the subject.
- **People:** none.

## Never
- Readable text, stamps, logos, screens. Handshakes, gavels, scales, padlocks, glowing data.
- Offices, shops and other places: they do not say what the product does.
- CGI gloss, HDR, lens flare, floating paper.

## Checking a candidate
Reject it for: lettering, bent verticals, an envelope whose flap is both open and closed, other impossible folds, an empty niche, or a paper colour from
outside the palette. Compare it with the approved images: same photographer?

## How prompts work
`prompts.json` holds one shared `style` block and one scene per image; the generator joins them. `seed` is the
approved candidate. The model drifts from exact colours, so `grade` lists small hue corrections that
`npm run images:pick` applies on import (see `scripts/grade.mjs`).
