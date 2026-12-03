#!/bin/bash
# Local smoke test against a running server (default http://localhost:3100). Demo data only. Prints no secrets.
B=${BASE:-http://localhost:3100}; J='Content-Type: application/json'; T=$(mktemp -d); pass=0; fail=0
ok(){ if [ "$2" = "$3" ]; then echo "PASS  $1 -> $2"; pass=$((pass+1)); else echo "FAIL  $1 -> got '$2' want '$3'"; fail=$((fail+1)); fi; }
login(){ curl -s -o /dev/null -w "%{http_code}" -c "$T/$4" -X POST $B/api/login -H "$J" -H "x-forwarded-for: $3" -d "{\"surname\":\"$1\",\"number\":\"$2\"}"; }
ok "GET / status" "$(curl -s -o /dev/null -w '%{http_code}' $B/)" 200
ok "GET /privacy status" "$(curl -s -o /dev/null -w '%{http_code}' $B/privacy)" 200
ok "GET /wrapped without session redirects" "$(curl -s -o /dev/null -w '%{http_code}' $B/wrapped)" 307
W1=$(curl -s -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.1.0.1' -d '{"surname":"Nobody","number":"FAKE-9999"}')
W2=$(curl -s -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.1.0.2' -d '{"surname":"Example","number":"FAKE-1009"}')
W3=$(curl -s -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.1.0.3' -d '{"surname":"Wrong","number":"FAKE-1001"}')
ok "wrong login status" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.1.0.4' -d '{"surname":"Nobody","number":"FAKE-9998"}')" 401
ok "generic error identical: unknown vs wrong-number vs wrong-surname" "$([ "$W1" = "$W2" ] && [ "$W2" = "$W3" ] && echo identical || echo DIFFERENT)" identical
echo "      error body: $W1"
ok "empty fields -> 400" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/api/login -H "$J" -d '{"surname":"","number":""}')" 400
ok "cross-site origin refused" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/api/login -H "$J" -H 'Origin: https://evil.example' -d '{"surname":"Example","number":"FAKE-1001"}')" 403
ok "Origin: null refused (no 500)" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/api/login -H "$J" -H 'Origin: null' -d '{"surname":"Example","number":"FAKE-1001"}')" 403
ok "correct login (case/space/format-insensitive)" "$(login ' EXAMPLE ' 'fake 1001' 10.1.0.5 a.jar)" 200
curl -s -b $T/a.jar -o $T/w.html $B/wrapped
ok "member page 200 + personalised" "$(grep -c 'Jane' $T/w.html | sed 's/^[1-9].*/yes/')" yes
ok "member page shows own matches (52)" "$(grep -o '>52<' $T/w.html | head -1)" ">52<"
ok "apostrophe/hyphen surname login (O'Test-Brown / otestbrown)" "$(login 'otest brown' 'FAKE-1006' 10.1.0.6 b.jar)" 200
VID=$(grep -o '/api/media?t=[^"&]*' $T/w.html | sed -n 2p)
ok "video GET with session: status/type" "$(curl -s -b $T/a.jar -o $T/v.mp4 -w '%{http_code} %{content_type}' $B$VID)" "200 video/mp4"
echo "      video bytes: $(stat -c %s $T/v.mp4), duration: $(ffprobe -v error -show_entries format=duration -of csv=p=0 $T/v.mp4)s"
ok "video Range request -> 206" "$(curl -s -b $T/a.jar -o /dev/null -w '%{http_code}' -H 'Range: bytes=0-99' $B$VID)" 206
ok "download disposition header" "$(curl -s -b $T/a.jar -D - -o /dev/null "$B$VID&dl=1" | grep -ic 'content-disposition: attachment')" 1
ok "video token without session -> 404" "$(curl -s -o /dev/null -w '%{http_code}' $B$VID)" 404
ok "tampered token -> 404" "$(curl -s -b $T/a.jar -o /dev/null -w '%{http_code}' "$B${VID}x")" 404
ok "another member's session + this token -> 404" "$(curl -s -b $T/b.jar -o /dev/null -w '%{http_code}' $B$VID)" 404
ok "private data dir not web-served" "$(curl -s -o /dev/null -w '%{http_code}' $B/data-private/members.json)" 404
ok "zero-match member: page 200, no video element" "$(login Nomatches FAKE-1007 10.1.0.7 z.jar >/dev/null; curl -s -b $T/z.jar $B/wrapped | grep -c '<video')" 0
ok "response headers noindex" "$(curl -sI $B/ | grep -ic 'x-robots-tag: noindex')" 1
S=$(grep -E '^WRAPPED_SECRET=' .env.local | cut -d= -f2); ok "secret value absent from member page HTML" "$(grep -c -F "$S" $T/w.html)" 0
ok "wrapped Cache-Control no-store" "$(curl -s -D - -o /dev/null -b $T/a.jar $B/wrapped | grep -ic 'cache-control:.*no-store')" 1
echo "--- sign out"
ok "logout status" "$(curl -s -o /dev/null -w '%{http_code}' -b $T/a.jar -c $T/a.jar -X POST $B/api/logout)" 200
ok "after logout /wrapped redirects" "$(curl -s -o /dev/null -w '%{http_code}' -b $T/a.jar $B/wrapped)" 307
ok "after logout / is the login page" "$(curl -s -o $T/home.html -w '%{http_code}' -b $T/a.jar $B/)" 200
ok "after logout login form is shown" "$(grep -c 'id=\"surname\"' $T/home.html | sed 's/^[1-9].*/yes/')" yes
ok "after logout home does not bounce to /wrapped" "$(curl -s -o /dev/null -w '%{http_code}' -b $T/a.jar $B/)" 200
echo "--- rate limit (5 failures per IP / 15 min, then lockout)"
for i in 1 2 3 4 5 6; do c=$(curl -s -o $T/r.json -w '%{http_code}' -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.2.0.9' -d "{\"surname\":\"Guess$i\",\"number\":\"FAKE-100$i\"}"); echo "      attempt $i -> $c"; done
ok "6th attempt rate limited" "$c" 429; echo "      429 body: $(cat $T/r.json)"
ok "correct creds from the limited IP still refused" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.2.0.9' -d '{"surname":"Example","number":"FAKE-1001"}')" 429
ok "Retry-After header present" "$(curl -s -D - -o /dev/null -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.2.0.9' -d '{"surname":"X","number":"FAKE-1003"}' | grep -ic '^retry-after')" 1
for i in $(seq 1 8); do curl -s -o /dev/null -X POST $B/api/login -H "$J" -H "x-forwarded-for: 10.3.0.$i" -d "{\"surname\":\"Bad$i\",\"number\":\"FAKE-1005\"}"; done
ok "per-member lockout across IPs blocks even correct creds" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $B/api/login -H "$J" -H 'x-forwarded-for: 10.4.0.1' -d '{"surname":"Testcase","number":"FAKE-1005"}')" 429
echo "=== $pass passed, $fail failed"; rm -rf $T; exit $fail
