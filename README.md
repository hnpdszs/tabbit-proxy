# tabbit-proxy

Tabbit API proxy for regions with restricted access.

Deploy to Render.com (free tier) for ~1.8s latency from mainland China.

## Deploy

1. Fork this repo
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect this repo
4. Build Command: (leave empty)
5. Start Command: `node server.js`
6. Free tier, deploy

## Environment

- `PORT` - auto set by Render

## Endpoints

- `GET /` or `GET /health` - health check
- `POST /api/v1/chat/completion` - proxied to Tabbit
- `GET /chat/sign-key` - proxied to Tabbit
