#!/bin/bash
set -euo pipefail
if [ -z "${DATSHOP_KEY:-}" ]; then
  echo "DATSHOP_KEY yok"
  exit 1
fi
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y nodejs npm
mkdir -p /opt/yunus
cp -f index.js package.json /opt/yunus/
cd /opt/yunus
cat > .env <<EOF
DATSHOP_URL=https://sse.datshop.com.tr
DATSHOP_KEY=${DATSHOP_KEY}
PORT=8080
BUY_DISCOUNT=0.15
EOF
npm install --omit=dev
cat > /etc/systemd/system/yunus-rates.service <<'UNIT'
[Unit]
Description=Yunus Datshop proxy
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/yunus
EnvironmentFile=/opt/yunus/.env
ExecStart=/usr/bin/node /opt/yunus/index.js
Restart=always
RestartSec=2
MemoryMax=350M

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now yunus-rates
sleep 1
systemctl --no-pager status yunus-rates || true
curl -sS http://127.0.0.1:8080/health || true
echo
echo "hazir: http://$(hostname -I | awk '{print $1}'):8080/health"
