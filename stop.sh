#!/usr/bin/env bash
# Zastaví frontend, backend a DB.
# Použitie: ./stop.sh          -> FE + BE + DB (dáta v DB ostanú)
#           ./stop.sh --keep-db -> zastaví len FE + BE
set -uo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

KEEP_DB=false
[[ "${1:-}" == "--keep-db" ]] && KEEP_DB=true

# Pošle SIGTERM, počká až 15 s, potom SIGKILL
stop_pids() {
  local name="$1"; shift
  local pids="$*"
  if [[ -z "${pids// /}" ]]; then
    echo "    $name nebeží"
    return
  fi
  echo "==> Zastavujem $name (PID: $(echo $pids))..."
  kill $pids 2>/dev/null
  for _ in $(seq 1 15); do
    local alive=""
    for p in $pids; do kill -0 "$p" 2>/dev/null && alive+=" $p"; done
    [[ -z "$alive" ]] && { echo "    OK"; return; }
    sleep 1
  done
  echo "    Nereaguje, zabíjam natvrdo (kill -9)..."
  kill -9 $alive 2>/dev/null
}

# 1. Frontend: vite dev server tohto projektu
FE_PIDS="$(pgrep -f "$ROOT/frontend/node_modules/.*vite" || true)"
FE_PIDS+=" $(lsof -ti :5173 -sTCP:LISTEN 2>/dev/null || true)"
stop_pids "frontend" $(echo $FE_PIDS | tr ' ' '\n' | sort -u)

# 2. Backend: maven (spring-boot:run) + Java proces na :8080
BE_PIDS="$(pgrep -f "spring-boot:run" || true)"
BE_PIDS+=" $(lsof -ti :8080 -sTCP:LISTEN 2>/dev/null || true)"
stop_pids "backend" $(echo $BE_PIDS | tr ' ' '\n' | sort -u)

# 3. Databáza
if $KEEP_DB; then
  echo "    DB nechávam bežať"
elif docker info >/dev/null 2>&1; then
  echo "==> Zastavujem DB..."
  docker compose stop db
else
  echo "    Docker nebeží, DB netreba zastavovať"
fi

echo "==> Všetko zastavené."
