#!/usr/bin/env bash
# Exercises the RLS policies against a local Supabase (npx supabase start + npm run demo-users).
# Each check runs in a rolled-back transaction as a simulated session.
set -u
DB=${DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}
M=$(psql "$DB" -Atc "select id from auth.users where email='marina@example.com'")
A=$(psql "$DB" -Atc "select id from auth.users where email='admin@portico.example.com'")
[ -z "$M" ] || [ -z "$A" ] && { echo "Run npm run demo-users first"; exit 1; }
pass=0; fail=0
check() { # name role claims sql expected-substring
  out=$(printf "begin; set local role %s; set local request.jwt.claims = '%s'; %s\nrollback;\n" "$2" "$3" "$4" \
        | psql "$DB" -At 2>&1 | grep -v '^SET$\|^BEGIN$\|^ROLLBACK$' | tr '\n' ' ')
  if [[ "$out" == *"$5"* ]]; then pass=$((pass+1)); printf '  ok   %s\n' "$1"
  else fail=$((fail+1)); printf '  FAIL %s\n       expected: %s\n       got:      %s\n' "$1" "$5" "$out"; fi
}
C="{\"sub\":\"$M\",\"role\":\"authenticated\",\"aal\":\"aal1\"}"
C2="{\"sub\":\"$M\",\"role\":\"authenticated\",\"aal\":\"aal2\"}"
A1="{\"sub\":\"$A\",\"role\":\"authenticated\",\"aal\":\"aal1\"}"
A2="{\"sub\":\"$A\",\"role\":\"authenticated\",\"aal\":\"aal2\"}"
ANON='{"role":"anon"}'

echo "Anonymous"
check "cannot read requests"              anon "$ANON" "select count(*) from requests;" "0"
check "reads only published articles"     anon "$ANON" "select bool_and(published) from articles;" "t"
check "cannot insert requests"            anon "$ANON" "insert into requests(name,email,message) values ('xx','x@y.co','aaaaaaaaaaaaaaaaaaaaaaaaa');" "permission denied"
echo "Client (no 2FA)"
check "sees only own requests"            authenticated "$C" "select string_agg(distinct email, ',') from requests;" "marina@example.com"
check "cannot change request status"      authenticated "$C" "update requests set status='paid';" "UPDATE 0"
check "cannot insert requests"            authenticated "$C" "insert into requests(name,email,message) values ('xx','x@y.co','aaaaaaaaaaaaaaaaaaaaaaaaa');" "permission denied"
check "cannot write articles"             authenticated "$C" "insert into articles(slug,title) values('x-y','Hello');" "row-level security"
check "cannot promote self to admin"      authenticated "$C" "update profiles set role='admin' where id='$M';" "permission denied"
check "can rename self"                   authenticated "$C" "update profiles set full_name='M. Okafor' where id='$M' returning 1;" "UPDATE 1"
check "cannot spend AI quota"             authenticated "$C" "select consume_ai_quota('global', 100);" "permission denied"
check "metrics only count own rows"       authenticated "$C" "select (admin_metrics()->>'open')::int <= 2;" "t"
echo "Admin"
check "at aal1 sees only own rows (none)" authenticated "$A1" "select count(*) from requests;" "0"
check "at aal1 cannot publish"            authenticated "$A1" "update articles set published=true where slug='quarterly-review-template' returning slug;" "UPDATE 0"
check "at aal2 sees every request"        authenticated "$A2" "select count(*) >= 10 from requests;" "t"
check "at aal2 prices a request"          authenticated "$A2" "update requests set price_cents=90000, status='awaiting_payment' where ref='REQ-0100' returning first_reply_at is not null;" "t"
check "cannot write AI fields"            authenticated "$A2" "update requests set ai_summary='x' where ref='REQ-0100';" "permission denied"
check "cannot write Stripe fields"        authenticated "$A2" "update requests set paid_at=now() where ref='REQ-0100';" "permission denied"
check "at aal2 publishes article"         authenticated "$A2" "update articles set published=true where slug='quarterly-review-template' returning published_at is not null;" "t"
echo "Client with 2FA enrolled"
psql "$DB" -qc "insert into auth.mfa_factors(id,user_id,friendly_name,factor_type,status,created_at,updated_at,secret) values (gen_random_uuid(),'$M','rls-test','totp','verified',now(),now(),'X')"
check "at aal1 sees nothing"              authenticated "$C" "select count(*) from requests;" "0"
check "at aal1 cannot read profile"       authenticated "$C" "select count(*) from profiles;" "0"
check "at aal2 sees own requests"         authenticated "$C2" "select count(*) > 0 from requests;" "t"
psql "$DB" -qc "delete from auth.mfa_factors where friendly_name='rls-test'"

echo; echo "$pass passed, $fail failed"; [ "$fail" -eq 0 ]
