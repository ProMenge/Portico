# n8n version of the intake flow

`portico-intake.json` is an n8n workflow export that runs the same intake
pipeline as the app, built only from stock nodes (Webhook, Code, IF, HTTP
Request, Respond to Webhook). It is here to show how the flow maps onto a
low-code tool; the deployed app does not use it.

| Step | In the app | In n8n |
| --- | --- | --- |
| Receive the form | Server action `app/(public)/request/actions.ts` | **Intake webhook** (`POST /webhook/portico-intake`) |
| Validate fields and honeypot | zod schema | **Validate input** (Code) → **Input valid?** |
| Bot check | `lib/turnstile.ts` | **Verify Turnstile** → **Human?** |
| Save the request | Supabase insert with the secret key | **Insert request (Supabase REST)** |
| Answer the visitor | Redirect to `/request/thanks` | **Reply 202 with ref**, before the AI runs |
| Daily AI limit | `consume_ai_quota` RPC in the Edge Function | **Quota: global** → **Quota: per email** |
| Summarise and classify | Claude call with a JSON schema | **Claude: summarise and classify** (HTTP) |
| Check the output | zod | **Parse and check output** (Code) |
| Store the result | Update `requests.ai_*` | **Save triage** / **Mark rate limited** |

## Importing

1. In n8n: *Workflows → Import from file* and pick `portico-intake.json`.
2. Set these environment variables on the n8n instance (the workflow reads
   them with `$env`, so no credentials are stored in the file):

   | Variable | Value |
   | --- | --- |
   | `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `SUPABASE_SECRET_KEY` | Supabase secret key (`sb_secret_…`) |
   | `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret |
   | `ANTHROPIC_API_KEY` | Claude API key |
   | `AI_MODEL` | Optional, defaults to `claude-opus-5-5` |
   | `AI_DAILY_LIMIT` / `AI_PER_EMAIL_DAILY_LIMIT` | Optional, default 50 / 3 |

   On self-hosted n8n, `$env` access must not be blocked
   (`N8N_BLOCK_ENV_ACCESS_IN_NODE=false`). On n8n Cloud, replace the `$env`
   expressions with credentials.
3. Activate the workflow and POST JSON to the production webhook URL:

   ```json
   {
     "name": "Ada Example",
     "email": "ada@example.com",
     "company": "Example Ltd",
     "service": "legal",
     "budget": "$800 – $1,500",
     "message": "We need our supplier contract reviewed before the end of the month.",
     "turnstileToken": "<token from the widget>"
   }
   ```

## Differences from the app

- The per-email and per-IP limit of five requests a day is enforced in the
  Next.js action only.
- The server-side refusal fallback the Edge Function enables is left out
  here, to keep the HTTP call to the stable Messages API.
- This export was written by hand to match n8n's format and has not been
  run against a live n8n instance.
