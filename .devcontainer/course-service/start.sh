#!/usr/bin/env bash
set -eu
cd /workspaces/PlayCraft-AI
if curl -fsS --max-time 2 http://127.0.0.1:8764/health >/dev/null 2>&1; then
  exit 0
fi
nohup node deploy/course-service/serve.mjs </dev/null >/tmp/playcraft-course-service.log 2>&1 &
