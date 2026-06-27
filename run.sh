#!/usr/bin/env bash
#
# run.sh — one-shot setup + start script for the Next Window MERN app.
#
# What it does:
#   1. Checks Node.js is installed
#   2. Installs server dependencies (if not already installed)
#   3. Installs client dependencies (if not already installed)
#   4. Creates server/.env and client/.env from the example files if missing
#   5. Reminds you to set MONGODB_URI if you haven't yet
#   6. Seeds demo data (only on first run)
#   7. Starts the API server (port 5000) and the React app (port 3000)
#      in parallel, in the same terminal
#
# Usage:
#   ./run.sh            # full setup + start (safe to re-run any time)
#   ./run.sh --no-seed  # setup + start, but skip seeding even on first run
#
set -euo pipefail

BOLD="\033[1m"; GREEN="\033[32m"; YELLOW="\033[33m"; RED="\033[31m"; RESET="\033[0m"
info()  { echo -e "${BOLD}${GREEN}==>${RESET} $1"; }
warn()  { echo -e "${BOLD}${YELLOW}==>${RESET} $1"; }
fail()  { echo -e "${BOLD}${RED}==>${RESET} $1"; exit 1; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

SKIP_SEED=false
for arg in "$@"; do
  case "$arg" in
    --no-seed) SKIP_SEED=true ;;
    *) warn "Unknown flag: $arg (ignored)" ;;
  esac
done

# ---- 1. check Node ----
command -v node >/dev/null 2>&1 || fail "Node.js is not installed. Install Node 18+ from https://nodejs.org and re-run."
NODE_MAJOR="$(node -v | sed -E 's/^v([0-9]+).*/\1/')"
if [ "$NODE_MAJOR" -lt 18 ]; then
  fail "Node.js 18+ is required (found $(node -v)). Please upgrade."
fi

# ---- 2. install server deps ----
if [ -d "server/node_modules" ]; then
  info "Server dependencies already installed, skipping."
else
  info "Installing server dependencies..."
  (cd server && npm install)
fi

# ---- 3. install client deps ----
if [ -d "client/node_modules" ]; then
  info "Client dependencies already installed, skipping."
else
  info "Installing client dependencies (this can take a couple minutes)..."
  (cd client && npm install)
fi

# ---- 4. create env files if missing ----
if [ ! -f "server/.env" ]; then
  info "Creating server/.env from .env.example..."
  cp server/.env.example server/.env
  warn "IMPORTANT: open server/.env and set MONGODB_URI before continuing."
  warn "  - Easiest option: free MongoDB Atlas cluster -> https://www.mongodb.com/cloud/atlas/register"
  warn "  - Or local MongoDB: install it and use mongodb://localhost:27017/next-window"
fi
if [ ! -f "client/.env" ]; then
  info "Creating client/.env from .env.example..."
  cp client/.env.example client/.env
fi

# ---- 5. check MONGODB_URI looks set ----
if grep -q "MONGODB_URI=mongodb://localhost:27017/next-window" server/.env 2>/dev/null; then
  warn "server/.env still has the default local MongoDB URI."
  warn "If you don't have MongoDB running locally, edit server/.env with a MongoDB Atlas"
  warn "connection string instead, then re-run this script."
fi

# ---- 6. seed demo data (first run only) ----
SEED_MARKER=".seeded"
if [ "$SKIP_SEED" = true ]; then
  warn "Skipping seed step (--no-seed passed)."
elif [ -f "$SEED_MARKER" ]; then
  info "Demo data already seeded previously, skipping (delete .seeded to force re-seed)."
else
  info "Seeding demo neighborhood and users..."
  if (cd server && npm run seed); then
    touch "$SEED_MARKER"
  else
    fail "Seeding failed — check the MongoDB connection error above and fix server/.env, then re-run ./run.sh"
  fi
fi

# ---- 7. start both servers ----
info "Starting API (http://localhost:5000) and React app (http://localhost:3000)..."
echo ""
echo -e "${BOLD}Demo login (password: password123 for all):${RESET}"
echo "  admin@example.com   (society admin)"
echo "  priya@example.com   (verified resident)"
echo "  arjun@example.com   (claimed, not yet verified)"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop both servers.${RESET}"
echo ""

cleanup() {
  echo ""
  info "Stopping servers..."
  kill $(jobs -p) 2>/dev/null || true
}
trap cleanup EXIT INT TERM

(cd server && npm run dev) &
(cd client && npm start) &
wait
