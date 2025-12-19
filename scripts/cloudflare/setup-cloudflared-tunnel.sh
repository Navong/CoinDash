#!/bin/bash

# ============================================================
# Cloudflare Tunnel Setup Script for Crypto Dashboard
# ============================================================
#
# This script prepares the configuration for running
# `cloudflared tunnel` as a systemd service.
#
# ✅ BEFORE RUNNING:
# 1. Install `cloudflared` on your server
# 2. Run `cloudflared tunnel login` to authenticate
# 3. Create a tunnel: `cloudflared tunnel create crypto-dashboard-tunnel`
#
# 🔧 CONFIGURATION PLACEHOLDERS BELOW — EDIT THESE!
# ============================================================

# >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
# 🔑 REPLACE THESE VALUES WITH YOUR OWN
# <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

# Your Cloudflare tunnel name (as created with `cloudflared tunnel create`)
TUNNEL_NAME="crypto-dashboard-tunnel"

# Your tunnel UUID (run `cloudflared tunnel list` to find it)
# Replace this with your actual tunnel UUID after creating the tunnel
TUNNEL_UUID="YOUR_TUNNEL_UUID_HERE"

# Your domain (must be in your Cloudflare dashboard)
# Example: crypto.navong.xyz or dashboard.navong.xyz
HOSTNAME="crypto.navong.xyz"

# Local service that the tunnel will forward to (Docker container on port 3000)
LOCAL_SERVICE="http://localhost:3000"

# User to run the tunnel (recommended: non-root)
RUN_AS_USER="navong-server"  # or "cloudflared", "root", etc.

# Path to cloudflared binary (verify with `which cloudflared`)
CLOUDFLARED_PATH="/usr/local/bin/cloudflared"

# >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
# ⚠️ DO NOT EDIT BELOW UNLESS YOU KNOW WHAT YOU'RE DOING
# <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

set -e  # Exit on error

echo "🔁 Setting up Cloudflare Tunnel configuration for Crypto Dashboard..."

# Validate that TUNNEL_UUID is set
if [ "$TUNNEL_UUID" = "YOUR_TUNNEL_UUID_HERE" ]; then
  echo "❌ ERROR: Please set TUNNEL_UUID in this script"
  echo "💡 Run: cloudflared tunnel list"
  echo "💡 Or create a new tunnel: cloudflared tunnel create $TUNNEL_NAME"
  exit 1
fi

# Create config directory
sudo mkdir -p /etc/cloudflared

# Generate config.yml
sudo tee /etc/cloudflared/config.yml > /dev/null <<EOF
tunnel: $TUNNEL_UUID
credentials-file: /etc/cloudflared/$TUNNEL_UUID.json

ingress:
  - hostname: $HOSTNAME
    service: $LOCAL_SERVICE
  - service: http_status:404
EOF

# Ensure credentials file exists (you must have run `cloudflared tunnel create`)
if [ ! -f "$HOME/.cloudflared/$TUNNEL_UUID.json" ]; then
  echo "❌ ERROR: Credentials file not found at ~/.cloudflared/$TUNNEL_UUID.json"
  echo "💡 Run: cloudflared tunnel create $TUNNEL_NAME"
  exit 1
fi

# Copy credentials securely
sudo cp "$HOME/.cloudflared/$TUNNEL_UUID.json" "/etc/cloudflared/$TUNNEL_UUID.json"
sudo chown $RUN_AS_USER:$RUN_AS_USER /etc/cloudflared/config.yml /etc/cloudflared/$TUNNEL_UUID.json
sudo chmod 600 /etc/cloudflared/$TUNNEL_UUID.json

# Create systemd service
sudo tee /etc/systemd/system/cloudflared.service > /dev/null <<EOF
[Unit]
Description=Cloudflare Tunnel ($TUNNEL_NAME)
After=network.target docker.service
Requires=docker.service

[Service]
Type=simple
User=$RUN_AS_USER
ExecStart=$CLOUDFLARED_PATH tunnel run --config /etc/cloudflared/config.yml
Restart=on-failure
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# Reload and enable
sudo systemctl daemon-reload
sudo systemctl enable cloudflared.service

echo ""
echo "✅ Cloudflare Tunnel config generated!"
echo "📝 Config file: /etc/cloudflared/config.yml"
echo ""
echo "🔧 Next steps:"
echo "  1. Make sure your Docker container is running: docker-compose up -d"
echo "  2. Verify the app is accessible locally: curl http://localhost:3000"
echo "  3. Start the tunnel: sudo systemctl start cloudflared"
echo "  4. Set up DNS: cloudflared tunnel route dns $TUNNEL_UUID $HOSTNAME"
echo "  5. Check tunnel status: sudo systemctl status cloudflared"
echo "  6. Test: curl https://$HOSTNAME"
echo ""
echo "📋 Useful commands:"
echo "  - View tunnel logs: sudo journalctl -u cloudflared -f"
echo "  - Restart tunnel: sudo systemctl restart cloudflared"
echo "  - Stop tunnel: sudo systemctl stop cloudflared"
