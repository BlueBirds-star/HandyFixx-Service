# HandyFix Services

The HandyFix Services web app is being built in small phases from the project brief.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a browser.

## Current foundation

- Next.js App Router and TypeScript
- Tailwind CSS 4
- Light and dark themes that follow the device setting
- Shared site header with a theme toggle
- Public landing page with a separate `/request` form page, request tracking, and staff workspaces

The Vercel project should use `web` as its Root Directory. Supabase wiring is pending the project choice in Phase 0.

## Customer chat

The floating HandyFix chat launcher is enabled when `NEXT_PUBLIC_BOTPRESS_CONFIG_SCRIPT_URL` is set to the published Webchat config script URL from Botpress. In Botpress, publish the agent, set the Chat Launcher to **Custom element** with selector `#handyfix-chat-toggle`, then publish the Webchat settings. Add the config script URL to `.env.local` for local use and to the Vercel project environment for deployment. The URL is public embed configuration, not a secret.

## Google Maps

The landing page embeds the Google Maps view for Benin City supplied for this project. The map is lazy-loaded and adapts to the page width.

## n8n request notifications

New visit requests are sent from the server to the n8n production webhook configured by `N8N_ENQUIRY_WEBHOOK_URL`. Add the webhook URL to local `.env.local` and the Vercel project environment settings. Set the Vercel variable for Production and redeploy the latest production deployment after changing it. Keep it server-only; do not use a `NEXT_PUBLIC_` variable. The workflow should accept a JSON `POST` with `event: "enquiry.created"`, the request details, its tracking `code`, `trackingPath`, and `idempotencyKey`. Activate the n8n workflow after confirming the webhook node's production URL is configured. If the webhook is unavailable, HandyFix still saves the request and shows the customer a message to contact the team manually.
