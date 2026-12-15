#!/usr/bin/env bash
# Run from any directory. Never connect to a production service.
set -euo pipefail
cd "$(dirname "$0")/../.."
node --test scripts/verify-{stability,academic,daily}.mjs scripts/v2/verify.mjs scripts/v2/verify-register.mjs scripts/v2/verify-course.mjs scripts/v2/verify-quality.mjs scripts/v2/verify-knowledge.mjs scripts/v2/verify-wijk.mjs scripts/v2/verify-daily.mjs
python3 scripts/v2/test_bibliotheca.py
python3 scripts/v2/test_register.py
python3 scripts/v2/test_quality.py
node scripts/v2/audit.mjs >/dev/null
python3 scripts/v2/test_bank.py
