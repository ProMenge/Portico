# ArticleCard

A journal entry: a 3:2 cover, the title in Gloock 28px, a one-line dek, then topic and read time.

- The cover follows the topic (Operations, Security, Billing), so a new article always has one. See `coverFor` in `components/photo.tsx`.
- Titles in sentence case, under 80 characters. Deks one sentence.
- On hover the title is underlined and the cover moves slightly closer; no movement under reduced motion.
