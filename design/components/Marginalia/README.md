# Marginalia

How the assistant speaks: a short note about a request, not a chat bubble. The arch mark with "Read by the assistant", the summary (Gloock on the admin request page, Figtree 19px in the smaller home panel), then the facts: category, urgency, confidence (four pips). It sits on a `.pt-pale` panel.

- Summary is one or two sentences, third person, no hedging words, under 240 characters.
- Category comes from the fixed list the Edge Function returns; never free text.
- If the summary failed or the limit was hit, say so and keep the request visible. Never hide the client's own words behind the summary.
- Shown to admins only; clients see their own words.
