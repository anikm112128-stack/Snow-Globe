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

The app includes a local prompt-based fallback, so the village builder still works without an API key. To enable richer AI-generated layouts and Frost replies, copy `.env.example` to `.env.local`, add an OpenAI API key, and run the app on Vercel or with a local serverless-functions setup.

For Vercel, add `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in Project Settings → Environment Variables. Do not expose the key in client-side code.

## Stack

- React + Vite
- Three.js + React Three Fiber + Drei
- Vercel serverless function for optional AI requests
- Lucide icons
