# Marginalia

How the assistant speaks: a note in the margin of a request, not a chat bubble. A hairline (`line`) above, the ochre arch mark with "Read by the assistant", the summary in `marginalia` (Newsreader italic 17px), the key phrase in a `<mark>` underlined with `ochre-soft`, then a `dl` of facts: Category, Urgency, Confidence (four pips).

- Summary is one or two sentences, third person, no hedging words, under 240 characters.
- Category comes from the fixed list the Edge Function returns; never free text.
- If the summary failed or the rate limit was hit, show "Not summarised yet" in `ink-muted` and keep the raw request visible. Never hide the client's own words behind the summary.
- Shown to admins only; clients see their own words.
