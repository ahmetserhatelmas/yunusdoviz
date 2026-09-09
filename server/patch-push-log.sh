#!/bin/bash
set -euo pipefail
cd /opt/yunus
python3 - << 'PY'
from pathlib import Path
p = Path('/opt/yunus/index.js')
t = p.read_text()
needle = "const body = parseFields(req, raw);\n      const ok = addToken(body.token);"
insert = """const body = parseFields(req, raw);
      import('node:fs').then((fs) => {
        fs.writeFileSync('/opt/yunus/last-push.json', JSON.stringify({ at: new Date().toISOString(), body }, null, 2));
      }).catch(() => {});
      const ok = addToken(body.token);"""
if needle not in t:
    raise SystemExit('index.js pattern not found')
p.write_text(t.replace(needle, insert, 1))
print('patched')
PY
systemctl restart yunus-rates
sleep 2
curl -sS http://127.0.0.1:8080/health; echo
