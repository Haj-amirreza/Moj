#!/usr/bin/env bash
set -euo pipefail
export MOJ_ENGINE=webkit
npm install --no-save playwright@1.52.0
for f in perf/smoke-regression101.cjs perf/smoke-ui101.cjs speed104/smoke-lazy104.cjs audio102/smoke-fresh102.cjs speed104/smoke-audio104.cjs rank103/smoke-rank103.cjs rank108/smoke-rank108.cjs rank109/smoke-personal109.cjs speed104/smoke-speed104.cjs share105/smoke-share105.cjs noise106/smoke-noise106.cjs offline109/smoke-offline109.cjs; do
  log=$(mktemp)
  if node "$f" 2>&1 | tee "$log"; then
    rm "$log"
  elif grep -q 'WebKit encountered an internal error' "$log"; then
    echo "Retrying a transient WebKit browser navigation failure once: $f"
    rm "$log"
    node "$f"
  else
    rm "$log"; exit 1
  fi
done
