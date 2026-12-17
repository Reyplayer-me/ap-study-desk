#!/usr/bin/env bash
# Point the planner at the real addresses of the two desks, then rebuild it.
# Usage: ./set_urls.sh https://ap-calculus-desk.pages.dev https://ap-physics-desk.pages.dev /path/to/agentify-website
# The third argument is the skill folder: cognizant-ai-labs/agentic-web/skills/agentify-website
set -euo pipefail
CALC="${1%/}"; PHYS="${2%/}"; SKILL="$3"
cd "$(dirname "$0")/planner"
sed -i "s#http://localhost:8082#$CALC#g; s#http://localhost:8083#$PHYS#g" config.js ap_planner.hocon agent-manifest.json
node "$SKILL/scripts/build_network.mjs" ap_planner.hocon --manifest agent-manifest.json
node "$SKILL/scripts/check_partner.mjs" "$CALC/calculus_desk" --origin "${4:-https://ap-study-desk-calculus.vercel.app}"
node "$SKILL/scripts/check_partner.mjs" "$PHYS/physics_1_desk" --origin "${4:-https://ap-study-desk-physics1.vercel.app}"
