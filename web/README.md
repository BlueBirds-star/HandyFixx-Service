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
