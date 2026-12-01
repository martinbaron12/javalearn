#!/usr/bin/env bash
# Spustí DB, backend a frontend.
# Použitie: ./start.sh            -> DB + BE + FE
#           ./start.sh --api      -> navyše pregeneruje API (npm run generate:api)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

GENERATE_API=false
[[ "${1:-}" == "--api" ]] && GENERATE_API=true

BE_LOG="$ROOT/backend.log"
BE_PID=""
DB_STARTED=false

# Farebné prefixy, aby sa dali odlíšiť logy BE a FE v jednom termináli
BE_PREFIX=$'\033[35m[BE]\033[0m '
FE_PREFIX=$'\033[36m[FE]\033[0m '

# Pred každý riadok pridá prefix (fflush = vypisuje hneď, nie po blokoch)
prefix() {
  awk -v p="$1" '{ print p $0; fflush() }'
}

cleanup() {
  echo
  if [[ -n "$BE_PID" ]] && kill -0 "$BE_PID" 2>/dev/null; then
    echo "==> Zastavujem backend (PID $BE_PID)..."
    # spring-boot:run spúšťa Javu ako podproces mavenu -> zastavíme aj ten
    pkill -TERM -P "$BE_PID" 2>/dev/null || true
    kill "$BE_PID" 2>/dev/null || true
    wait "$BE_PID" 2>/dev/null || true
  fi
  if $DB_STARTED; then
    echo "==> Hotovo. DB beží ďalej (zastavíš ju: docker compose stop db)"
  fi
}
trap cleanup EXIT INT TERM

# Kontrola obsadených portov
for port in 8080; do
  if lsof -i :"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "!! Port $port je obsadený:"
    lsof -i :"$port" -sTCP:LISTEN
    exit 1
  fi
done

# 0. Docker
if ! docker info >/dev/null 2>&1; then
  echo -n "==> Docker nebeží, spúšťam Docker Desktop"
  open -a Docker
  for _ in $(seq 1 90); do
    docker info >/dev/null 2>&1 && break
    echo -n "."
    sleep 2
  done
  if ! docker info >/dev/null 2>&1; then
    echo
    echo "!! Docker sa nepodarilo spustiť. Zapni Docker Desktop ručne a skús znova."
    exit 1
  fi
  echo " OK"
fi

# 1. Databáza
echo "==> Spúšťam DB..."
docker compose up -d --wait db
DB_STARTED=true

# 2. Backend
echo "==> Spúšťam backend (logy tu v termináli + $BE_LOG)..."
# Výstup ide do terminálu s prefixom [BE] a zároveň do súboru.
# Process substitution zachová v $! PID mavenu (nie PID tee/awk).
./mvnw spring-boot:run > >(tee "$BE_LOG" | prefix "$BE_PREFIX") 2>&1 &
BE_PID=$!

echo "==> Čakám na backend na :8080..."
for _ in $(seq 1 120); do
  if ! kill -0 "$BE_PID" 2>/dev/null; then
    echo
    echo "!! Backend spadol, posledné riadky logu:"
    tail -n 30 "$BE_LOG"
    exit 1
  fi
  if curl -s -o /dev/null http://localhost:8080; then
    echo "==> Backend beží."
    break
  fi
  sleep 1
done

echo "    Swagger: http://localhost:8080/swagger-ui.html"

# 3. Frontend
cd "$ROOT/frontend"
echo "==> npm install..."
npm install 2>&1 | prefix "$FE_PREFIX"

if $GENERATE_API; then
  echo "==> Generujem API..."
  npm run generate:api 2>&1 | prefix "$FE_PREFIX"
fi

echo "==> Spúšťam frontend (Ctrl+C ukončí FE aj BE)..."
npm run dev 2>&1 | prefix "$FE_PREFIX"
