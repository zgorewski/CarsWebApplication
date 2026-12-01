#!/bin/bash
# Pełny test laboratorium na macOS: migracja (jeśli brak) → build → Cars.API na testowej bazie → newman (Postman)
# → frontend + Playwright (Google Chrome). Wyniki: tests/output/<lab>/
LAB="$1"        # lab5 | lab6
MIGRATION="$2"  # nazwa migracji EF Core tworzonej przy pierwszym uruchomieniu
cd "$(dirname "$0")/../.."
ROOT=$(pwd)
OUT="$ROOT/tests/output/$LAB"
rm -rf "$OUT" && mkdir -p "$OUT"
exec > >(tee "$OUT/run.log") 2>&1
export PATH="$PATH:/usr/local/share/dotnet:$HOME/.dotnet:$HOME/.dotnet/tools:/usr/local/bin:/opt/homebrew/bin"
export ASPNETCORE_ENVIRONMENT=Development DOTNET_CLI_TELEMETRY_OPTOUT=1
step() { echo; echo "==== $*"; }
fail() { echo "BŁĄD: $*"; echo "RESULT=FAIL" > "$OUT/status.txt"; exit 1; }
cleanup() { [ -n "$API_PID" ] && kill "$API_PID" 2>/dev/null; [ -n "$WEB_PID" ] && kill "$WEB_PID" 2>/dev/null; }
trap cleanup EXIT

step "Środowisko: dotnet $(dotnet --version 2>/dev/null) | node $(node -v 2>/dev/null)"
command -v dotnet >/dev/null || fail "brak .NET SDK"
command -v node >/dev/null || fail "brak Node.js"

step "Zatrzymanie procesów na portach 5050 i 5173"
for port in 5050 5173; do pids=$(lsof -ti tcp:$port); [ -n "$pids" ] && kill $pids && echo "zatrzymano port $port"; done
sleep 1

step "User Secrets"
./scripts/ensure-secrets.sh
SECRETS=$(dotnet user-secrets list --project Cars.API)
JWT_KEY=$(sed -n 's/^Jwt:Key = //p' <<< "$SECRETS")
ADMIN_PASSWORD=$(sed -n 's/^Seed:AdminPassword = //p' <<< "$SECRETS")

step "Migracja EF Core: $MIGRATION"
dotnet tool restore >/dev/null || fail "dotnet tool restore"
if ls Cars.Infrastructure/Migrations/*_"$MIGRATION".cs >/dev/null 2>&1; then
  echo "migracja już istnieje"
else
  dotnet ef migrations add "$MIGRATION" -p Cars.Infrastructure -s Cars.API -o Migrations || fail "dotnet ef migrations add"
fi
ls Cars.Infrastructure/Migrations

step "Build"
dotnet build Cars.API -nologo -v q 2>&1 | tail -20
[ "${PIPESTATUS[0]}" -eq 0 ] || fail "build"

step "Cars.API na testowej bazie (cars-test.db)"
rm -f Cars.API/cars-test.db* && rm -rf Cars.API/dev-emails
[ "$LAB" = "lab6" ] && find Cars.API/wwwroot/uploads/cars -type f ! -name .gitkeep -delete 2>/dev/null
[ "$LAB" = "lab6" ] && head -c 6291456 /dev/urandom > tests/lab6/assets/too-big.jpg   # 6 MB – test limitu rozmiaru
ConnectionStrings__DefaultConnection="Data Source=cars-test.db" \
  dotnet run --project Cars.API --no-build --launch-profile http > "$OUT/api.log" 2>&1 &
API_PID=$!
for i in $(seq 1 60); do curl -s -o /dev/null http://localhost:5050/swagger/index.html && break; sleep 1; done
curl -s -o /dev/null -w "swagger: %{http_code}\n" http://localhost:5050/swagger/index.html | grep -q 200 || { tail -40 "$OUT/api.log"; fail "Cars.API nie wystartowało"; }
echo "Cars.API działa"

step "Testy API – newman (kolekcja Postmana)"
npx -y -p newman@6 -p newman-reporter-htmlextra@1 newman run tests/$LAB/*.postman_collection.json \
  --env-var baseUrl=http://localhost:5050 --env-var adminEmail=admin@cars.local \
  --env-var "adminPassword=$ADMIN_PASSWORD" --env-var "jwtKey=$JWT_KEY" --env-var "assetsDir=$ROOT/tests/$LAB" \
  --working-dir "$ROOT/tests/$LAB" \
  -r cli,json,htmlextra --reporter-json-export "$OUT/newman.json" \
  --reporter-htmlextra-export "$OUT/newman.html" --reporter-htmlextra-title "Cars API – $LAB" --color off
NEWMAN=$?

E2E=0
if [ -f "tests/e2e/$LAB.mjs" ]; then
  step "Frontend (Vite) + testy E2E (Playwright, Google Chrome)"
  (cd cars-client && { [ -d node_modules ] || npm install --no-audit --no-fund; } && npx vite --port 5173 --strictPort > "$OUT/web.log" 2>&1) &
  WEB_PID=$!
  for i in $(seq 1 60); do curl -s -o /dev/null http://localhost:5173 && break; sleep 1; done
  (cd tests/e2e && { [ -d node_modules ] || npm install --no-audit --no-fund; } && \
    ADMIN_PASSWORD="$ADMIN_PASSWORD" node "$LAB.mjs" "$OUT/screens")
  E2E=$?
  pkill -f "vite --port 5173" 2>/dev/null
fi

step "Podsumowanie"
echo "newman: $([ $NEWMAN -eq 0 ] && echo OK || echo BŁĘDY) | e2e: $([ $E2E -eq 0 ] && echo OK || echo BŁĘDY)"
[ $NEWMAN -eq 0 ] && [ $E2E -eq 0 ] && echo "RESULT=OK" > "$OUT/status.txt" || echo "RESULT=FAIL" > "$OUT/status.txt"
cat "$OUT/status.txt"
