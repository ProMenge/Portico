-- Portico — sample data. Every person and business here is fictional.
-- Runs automatically on `supabase db reset`; on a hosted project paste it into the SQL editor.

insert into public.articles (slug, title, dek, topic, published, published_at, body) values
('intake-form-most-important-page',
 'Why your intake form is the most important page you own',
 'Fewer fields, better triage, faster first replies.',
 'Operations', true, now() - interval '12 days',
$md$Most small firms treat the contact form as an afterthought. It is the first thing a new client does with you, and it decides how quickly you can answer well.

## Ask for less

Every field you add costs completions. Name, email, what they need and a rough budget are enough to decide who should reply and how soon. Everything else belongs in the first call.

## Make the request readable at a glance

A request written in a hurry on a phone is hard to triage. A short, neutral summary next to the client's own words lets whoever is on duty decide in seconds:

- **What** they want, in one line
- **How urgent** it is, and why
- **Which kind of work** it is, so it reaches the right person

The client's words always stay visible. The summary is a reading aid, never a replacement.

## Measure the first reply

The single number worth watching is the median time from request to first reply. Put it on the dashboard and it tends to fall on its own.
$md$),

('fixed-fees-without-scope-creep',
 'Fixed fees without the scope creep',
 'A simple checklist before you send the payment link.',
 'Billing', true, now() - interval '6 days',
$md$Clients like fixed fees because they remove the fear of the meter running. Firms like them less, because the scope has a way of growing after the price is agreed.

## Before you price

1. Restate the request in one sentence and get a yes.
2. List what is **included** and, just as clearly, what is not.
3. Name the one thing most likely to change the price.

## Send the link with the scope

A payment link on its own invites questions. Put the one-sentence scope right above the button, so the client pays for something specific.

## When it grows

When the work changes, say so early and open a new request. A second small fixed fee is easier to accept than a surprise on the first.
$md$),

('two-step-login-for-client-portals',
 'Two-step login is now table stakes for client portals',
 'What to ask of any tool that holds client documents.',
 'Security', true, now() - interval '2 days',
$md$If a portal holds contracts, invoices or personal data, a password alone is not enough. An authenticator app adds a second step that a leaked password cannot pass.

## What good looks like

- Clients can turn on two-step verification themselves, in under a minute.
- Staff accounts **must** use it, with no way to skip.
- The database itself refuses access to a session that has not passed the second step, not just the page.

## Separate the data, not just the screens

Each client should only ever be able to read their own requests. That rule belongs in the database, so a bug in one page cannot leak another client's work.
$md$),

('quarterly-review-template',
 'A quarterly review template for small agencies',
 'Draft: four questions to ask every retained client.',
 'Operations', false, null,
$md$Draft. Four questions, one page, sent a week before the call.
$md$);

-- Requests spread over the last two weeks. marina@example.com is the demo client
-- (create it with `npm run demo-users`); her requests attach to her account.
insert into public.requests
  (name, email, company, service, budget, message, status, ai_state, ai_title, ai_summary, ai_category, ai_urgency, ai_confidence, ai_model, ai_at, price_cents, paid_at, first_reply_at, created_at)
values
('Marina Okafor', 'marina@example.com', 'Hollis & Vane Bakery', 'legal', '$800 – $1,500', 'We are about to sign a five-year lease for our second shop and the landlord wants a personal guarantee from me. Could someone review the lease before Friday? A fixed fee would be ideal.', 'new', 'done', 'Commercial lease review before Friday', 'A bakery owner wants a fixed-fee review of a 5-year retail lease before signing on Friday; main worry is the personal guarantee clause.', 'Contract review', 'high', 0.92, 'claude-opus-5-5', now() - interval '3 hours', null, null, null, now() - interval '3 hours'),
('Marina Okafor', 'marina@example.com', 'Hollis & Vane Bakery', 'legal', '$300 – $800', 'We need our staff contracts updated for the new shop: two part-time bakers and a manager. Current template is from 2021.', 'paid', 'done', 'Employment contract template update', 'Same bakery needs its 2021 employment contract template updated for three new hires at a second location.', 'Employment', 'normal', 0.88, 'claude-opus-5-5', now() - interval '9 days', 65000, now() - interval '7 days', now() - interval '9 days' + interval '2 hours', now() - interval '9 days'),
('Theo Lindqvist', 'theo@example.com', 'Northbeam Dental', 'creative', '$3,000 – $6,000', 'Looking to refresh our brand for three clinics: logo tidy-up, signage templates and a new booking page. We would like to start in January.', 'in_review', 'done', 'Brand refresh for three clinics', 'A three-clinic dental group wants a brand refresh (logo, signage templates, booking page) starting in January.', 'Brand & design', 'normal', 0.9, 'claude-opus-5-5', now() - interval '1 day', null, null, now() - interval '1 day' + interval '4 hours', now() - interval '1 day'),
('Priya Raman', 'priya@example.com', 'Saltmarsh Studio', 'legal', '$300 – $800', 'Our freelance agreement template needs a proper IP assignment clause. A client pushed back on ours last week.', 'payment_failed', 'done', 'IP assignment clause for freelance agreement', 'A design studio needs an IP assignment clause added to its freelance agreement after client pushback.', 'Contract review', 'normal', 0.86, 'claude-opus-5-5', now() - interval '4 days', 45000, null, now() - interval '4 days' + interval '5 hours', now() - interval '4 days'),
('Jonas Ferro', 'jonas@example.com', 'Ferro Logistics', 'advisory', '$1,500 – $3,000', 'We want a half-day pricing workshop for our 12-person sales team. Our quotes are inconsistent and margins vary a lot by rep.', 'done', 'done', 'Pricing workshop for 12 sales staff', 'A logistics firm wants a half-day pricing workshop for 12 sales staff to make quotes consistent and protect margin.', 'Pricing & strategy', 'low', 0.94, 'claude-opus-5-5', now() - interval '13 days', 180000, now() - interval '11 days', now() - interval '13 days' + interval '1 hour', now() - interval '13 days'),
('Ama Mensah', 'ama@example.com', 'Kettle & Key Cafés', 'advisory', 'Not sure yet', 'We run four cafés and are thinking about franchising. Is it too early? We would like an honest first conversation.', 'new', 'done', 'Exploring a franchise model', 'Owner of four cafés wants an exploratory conversation about whether franchising makes sense yet.', 'Pricing & strategy', 'low', 0.71, 'claude-opus-5-5', now() - interval '6 hours', null, null, null, now() - interval '6 hours'),
('Lucas Brandt', 'lucas@example.com', 'Brandt Physio', 'creative', '$800 – $1,500', 'Need a simple one-page site for a new physio practice, with a booking link. Opening on the 15th of next month.', 'awaiting_payment', 'done', 'One-page site with booking before opening', 'A new physiotherapy practice needs a one-page site with booking before opening next month.', 'Web & digital', 'high', 0.89, 'claude-opus-5-5', now() - interval '2 days', 120000, null, now() - interval '2 days' + interval '3 hours', now() - interval '2 days'),
('Sofia Duarte', 'sofia@example.com', null, 'legal', 'Under $300', 'Quick question: can my landlord keep the whole deposit for a small stain on the carpet?', 'in_review', 'done', 'Deposit withheld over carpet stain', 'An individual tenant asks whether a landlord can withhold a full deposit over minor carpet damage.', 'General question', 'normal', 0.8, 'claude-opus-5-5', now() - interval '5 days', null, null, now() - interval '5 days' + interval '8 hours', now() - interval '5 days'),
('Ken Watanabe', 'ken@example.com', 'Watanabe & Co. Accountants', 'other', '$1,500 – $3,000', 'We need help moving our client onboarding from email and spreadsheets to something more organised before tax season.', 'new', 'pending', null, null, null, null, null, null, null, null, null, null, now() - interval '20 minutes'),
('Elena Petrova', 'elena@example.com', 'Petrova Translation', 'advisory', '$300 – $800', 'We would like a review of our pricing page; most visitors leave without asking for a quote.', 'done', 'done', 'Pricing page review', 'A translation agency wants its pricing page reviewed because few visitors request quotes.', 'Pricing & strategy', 'normal', 0.84, 'claude-opus-5-5', now() - interval '10 days', 60000, now() - interval '9 days', now() - interval '10 days' + interval '4 hours', now() - interval '10 days');
