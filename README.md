# SnowGlobe

SnowGlobe is an interactive 3D Christmas village builder. Create a little winter world, customise its look, and get ideas from Frost, your Christmas design companion.

## Features

- Interactive 3D village with orbit, pan and zoom controls.
- Generated village layouts from a written description.
- Four visual palettes: Classic Christmas, Candy Cane, Alpine Pine and Midnight Blue.
- Toggle snowfall and switch between day and evening lighting.
- Select houses in the scene and reset the village at any time.
- Frost companion for decoration and layout suggestions.
- Responsive layout for desktop, tablet and mobile.

Multiplayer, shared-world visits, live collaboration and social features are intentionally not included.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Enable AI features

The app includes a local prompt-based fallback, so the village builder remains usable without an API key. To enable AI-generated layouts and live Frost replies, create an Adaption API key and copy `.env.example` to `.env.local`.

Set these environment variables:

- `ADAPTION_API_KEY` — your Adaption API key.
- `ADAPTION_MODEL` — optional model ID. The default is `glm-5.3-flash`; make sure this model is enabled for your key.

For Vercel, add the same variables in Project Settings → Environment Variables, then redeploy so the function receives them. Keep the API key server-side; do not add it to client-side code or commit it to GitHub.

## Stack

- React + Vite
- Three.js + React Three Fiber + Drei
- Vercel serverless function using the Adaption Chat Completions API
- Lucide icons
