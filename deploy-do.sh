#!/bin/bash
# Deploy LiveKit to DigitalOcean do-ipractus-audio-video server
# Usage: ./deploy-do.sh [ssh-host]
# Default: do-Ipractus-audio-video-call
#
# Add to ~/.ssh/config if you use "do-ipractus-audio-video":
#   Host do-ipractus-audio-video
#     HostName 68.183.248.241
#     User root
#     IdentityFile ~/.ssh/id_ed25519

set -e

HOST="${1:-do-Ipractus-audio-video-call}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo "=== LiveKit Deploy to DigitalOcean ==="
echo "Host: $HOST"
echo ""

# Generate secure keys
LIVEKIT_KEY="lk_$(openssl rand -hex 8)"
LIVEKIT_SECRET="$(openssl rand -hex 24)"
echo "Generated API Key: $LIVEKIT_KEY"
echo ""

# Create temp config with production keys
mkdir -p "$SCRIPT_DIR/.deploy"
cat > "$SCRIPT_DIR/.deploy/config.yaml" << EOF
port: 7880

rtc:
  port_range_start: 45000
  port_range_end: 46000

keys:
  $LIVEKIT_KEY: $LIVEKIT_SECRET

logging:
  level: info
EOF

echo "--- Step 1: Stopping all containers on server ---"
ssh "$HOST" "docker stop \$(docker ps -q) 2>/dev/null || true; docker rm \$(docker ps -aq) 2>/dev/null || true" || echo "No containers to stop"

echo "--- Step 2: Cleaning /home/ubuntu ---"
ssh "$HOST" "rm -rf /home/ubuntu/*"

echo "--- Step 3: Creating livekit directory and copying files ---"
ssh "$HOST" "mkdir -p /home/ubuntu/livekit"
scp "$SCRIPT_DIR/docker-compose.yml" "$HOST:/home/ubuntu/livekit/"
scp "$SCRIPT_DIR/.deploy/config.yaml" "$HOST:/home/ubuntu/livekit/config.yaml"

echo "--- Step 4: Starting LiveKit ---"
ssh "$HOST" "cd /home/ubuntu/livekit && docker compose up -d"

# Cleanup local temp
rm -rf "$SCRIPT_DIR/.deploy"

echo ""
echo "=== Deploy complete ==="
echo ""
echo "Update your backend/.env with:"
echo "  LIVEKIT_API_KEY=$LIVEKIT_KEY"
echo "  LIVEKIT_API_SECRET=$LIVEKIT_SECRET"
echo "  LIVEKIT_WS_URL=ws://68.183.248.241:7880"
echo ""
echo "For wss:// (HTTPS/camera access), add Caddy/nginx reverse proxy."
echo ""
