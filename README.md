# LiveKit HTTPS Deployment (DigitalOcean)

This folder contains the working deployment used on `68.183.248.241` with HTTPS for:

- Web app
- Backend API
- LiveKit WSS

## Active Hosts

- `https://app.68.183.248.241.nip.io`
- `https://api.68.183.248.241.nip.io`
- `wss://68.183.248.241.nip.io`

## Key Files

- `docker-compose.tls.yml` - TLS stack (`livekit`, `backend`, `webapp`, `caddy`)
- `Caddyfile` - host routing and TLS certificates
- `.env.tls.example` - domain variables
- `prepare-app-contexts.sh` - stages `backend/` and `web/` sources into this folder
- `app-backend/Dockerfile` - backend image
- `app-web/Dockerfile` - web build + static serving image

## Deploy (Current Workflow)

1. Prepare contexts from repo root:

```bash
./livekit/prepare-app-contexts.sh
```

2. Sync folder to server:

```bash
rsync -avz --delete \
  /Users/md.rakibulhasan/ipractus-web-rtc/livekit/ \
  root@68.183.248.241:/home/ubuntu/livekit/
```

3. Ensure `/home/ubuntu/livekit/.env.tls` exists:

```env
LIVEKIT_DOMAIN=68.183.248.241.nip.io
API_DOMAIN=api.68.183.248.241.nip.io
APP_DOMAIN=app.68.183.248.241.nip.io
```

4. Build + run:

```bash
ssh root@68.183.248.241 "cd /home/ubuntu/livekit && docker compose --env-file .env.tls -f docker-compose.tls.yml up -d --build"
```

## Verify

```bash
curl -I https://app.68.183.248.241.nip.io
curl https://api.68.183.248.241.nip.io/health
curl -X POST https://api.68.183.248.241.nip.io/livekit/token \
  -H "Content-Type: application/json" \
  -d '{"room":"test","identity":"user1"}'
curl -I https://68.183.248.241.nip.io
```

## Notes

- This setup is suitable for MVP and mobile browser testing.
- For long-term production, migrate from `nip.io` to your own domain.

## Chat bridge Shopify model

This repository now also contains a Shopify app skeleton for `Chat bridge`:

- Embedded admin app structure in `app/`
- Settings + connector registry in `app/features/chat-bridge/`
- Theme app embed concept widget in `extensions/chat-bridge-theme/`
- Shopify config templates in `shopify.app.toml` and `shopify.web.toml`

The current frontend in `app-web/src` has been simplified to a single calling segment.
