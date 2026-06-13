# FinSight AI — Backend Proxy Setup

This proxy keeps your Anthropic API key secret on the server side instead of
exposing it in the browser.

## 1. Install dependencies

```bash
cd finsight-backend
npm install
```

## 2. Configure your API key

```bash
cp .env.example .env
```

Edit `.env` and set:

```
ANTHROPIC_API_KEY=sk-ant-your-real-key
PORT=3001
```

Get a key from https://console.anthropic.com/

## 3. Run the server

```bash
npm start
```

You should see:

```
FinSight AI backend proxy running on http://localhost:3001
```

## 4. Open the frontend

Open `finsight-ai-complete.html` in your browser (just double-click it, or
serve it with any static server). The page is already configured to call
`http://localhost:3001/api/chat`.

If you deploy the backend elsewhere (Render, Railway, Fly.io, a VPS, etc.),
update the `BACKEND_URL` constant near the top of the `<script>` block in
`finsight-ai-complete.html` to point at your deployed URL, e.g.:

```js
const BACKEND_URL = 'https://your-backend.example.com/api/chat';
```

## How it works

```
Browser (finsight-ai-complete.html)
   │  POST /api/chat  { system, messages, model, max_tokens }
   ▼
Express proxy (server.js)
   │  adds x-api-key header (kept secret)
   │  POST https://api.anthropic.com/v1/messages
   ▼
Anthropic API → returns Claude's response
   │
   ▼
Proxy forwards JSON back to browser unchanged
```

The proxy is intentionally thin: it validates the request shape, attaches
your secret API key, forwards to Anthropic, and passes the response straight
through. All the agent logic (system prompts, conversation history, file
context) stays in the frontend exactly as it was.

## Notes

- CORS is enabled for all origins for simplicity. For production, restrict
  `cors()` to your actual frontend domain.
- The `/health` endpoint can be used for uptime checks.
- Request body limit is set to 15MB to accommodate uploaded document text.
