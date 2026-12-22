# Art direction: Portico

Portico means a columned entrance, so **every picture is taken from a threshold**: the camera stands
in a doorway, under an arch or at the edge of a desk, looking at someone's work. The subjects are the
fictional small businesses that send requests in the demo data, and the desks that answer them.

All images are AI-generated for a concept project. The businesses do not exist.

## The look
- **Light:** the first or last hour of a working day. Cool daylight outside, one warm lamp or oven
  glow inside. Never night, never flash.
- **Palette:** pale limestone, oxidised-copper green, ochre lamplight, dark walnut, ink black.
  Green and ochre are the brand's two accents: one of them appears in each frame, never both loudly.
- **Camera:** documentary, 35 or 50 mm, eye level, straight verticals. The door frame or an arch may
  show at the edges. The subject sits in the lower two thirds, because arched frames crop the top corners.
- **Finish:** fine film grain, soft contrast, lived-in surfaces. Real work left mid-task.
- **People:** none, or one seen from behind or far away. No faces, no close-up hands.

## Never
- Readable text, logos, signs, brand names, screens with an interface on them.
- Handshakes, suits around a table, gavels, scales of justice, padlocks, glowing data, laptops held up.
- Recognisable real places. CGI gloss, HDR, lens flare, orange-and-teal grading.

## Checking a candidate
Reject it for: gibberish lettering, bent verticals, impossible furniture, extra limbs, a face, or a
subject that the arch would cut off. Compare it with the images already approved: same photographer?

## How prompts work
`prompts.json` holds one shared `style` block and one full scene per image. The generator joins them.
Ids starting with `door-` match a business in `supabase/seed.sql`; keep them in step.
