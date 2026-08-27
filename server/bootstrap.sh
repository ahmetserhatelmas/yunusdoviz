#!/bin/bash
set -e
fallocate -l 1G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=1024
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile || true
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y nodejs npm
mkdir -p /opt/yunus
echo SWAP_AND_NODE_OK
node -v
npm -v
