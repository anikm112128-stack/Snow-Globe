# SnowGlobe

**A small place for big Christmas feelings.**

SnowGlobe is an interactive 3D Christmas village builder made with React and Three.js. Describe a winter scene in plain language, personalise the atmosphere, and add festive objects to a miniature village inside a glass snow globe. Frost, the built-in AI companion, can suggest layouts and decorations.

SnowGlobe also gives people a simple way to leave holiday wishes, dedications and memories for friends or family who are far away.

## Highlights

- **Prompt-based village building:** describe a village and generate a layout with the Adaption API.
- **Interactive 3D scene:** orbit, pan and zoom around the village, with selectable buildings and decorations.
- **Festive object library:** snow-covered houses, pine trees, cats, snowmen, gift boxes, candy canes, street lamps and reindeer.
- **Glass snow globe:** a transparent dome and base frame the miniature winter scene.
- **Personalisation:** switch between four colour palettes, snowfall and day/evening lighting.
- **Frost:** ask for decoration ideas and layout suggestions in a conversational interface.
- **Holiday notes:** leave wishes, dedications and memories, then share an individual note using a link.
- **Responsive layout:** designed to work across desktop and mobile screens.

## Available 3D objects

The current scene is built from lightweight Three.js geometry rather than large external model downloads. This keeps the project self-contained and helps the village load quickly.

| Object | How to add it |
| --- | --- |
| Houses and cottages | Describe the village or ask for more houses |
| Pine trees | Included around the village |
| Cats | Ask for a cat or kitten |
| Snowmen | Ask Frost to add a snowman |
| Gift boxes | Ask for gifts or presents |
| Candy canes | Ask for a candy cane |
| Street lamps | Ask for a street lamp or lamppost |
| Reindeer | Ask for a reindeer or deer |

Example prompts:

- `Add a black cat beside the toy shop.`
- `Put a snowman near the entrance.`
- `Add two gift boxes and a candy cane.`
- `Place a warm street lamp beside the path.`
- `Add a reindeer to the snowy village.`

The generator can add supported objects while keeping the existing houses in place. Object placement is approximate, so a prompt may need a second adjustment to get the exact composition you want.

## Getting started

### Requirements

- Node.js 18 or later
- npm

### Install and run

```bash
git clone https://github.com/anikm112128-stack/Snow-Globe.git
cd Snow-Globe
npm install
npm run dev
```

Open the local address printed by Vite.

### Production build

```bash
npm run build
npm run preview
```

## AI setup

The village builder and Frost use a Vercel serverless function at `/api/ai`, which calls the Adaption Chat Completions API.

1. Create an Adaption API key.
2. Copy `.env.example` to `.env.local`.
3. Set the variables below.
4. Restart the local development server.

| Variable | Required | Description |
| --- | --- | --- |
| `ADAPTION_API_KEY` | Yes, for live AI | Adaption API key. Keep it server-side. |
| `ADAPTION_MODEL` | No | Preferred model ID. The server checks model availability for the key and falls back to an available hosted model. |

For Vercel, add the variables under **Project Settings → Environment Variables** for the environments you use, then redeploy.

Never commit `.env.local`, paste a key into frontend code, or expose the API key in a public issue or screenshot.

## How it works

- **Frontend:** React and Vite manage the interface and application state.
- **3D rendering:** Three.js, React Three Fiber and Drei render the village, lighting, snow and glass dome.
- **AI endpoint:** a Vercel serverless function calls Adaption for village layouts and Frost replies.
- **Holiday notes:** notes are stored in the browser's local storage. A share link contains the selected note in its URL fragment.

## Current limitations

- There is no multiplayer mode, live collaboration or shared live village.
- Holiday notes are stored locally in the browser. Sharing a note sends its content in a link; it does not sync a shared village or create a central account.
- AI features require a valid Adaption key and model access. The app includes a basic local village-generation fallback when the AI service is unavailable.
- The 3D objects are procedurally modelled from geometry; they are not imported high-poly assets.

## Tech stack

- React 18
- Vite
- Three.js
- React Three Fiber
- Drei
- Lucide React
- Adaption API
- Vercel serverless functions

## Project structure

```text
.
├── api/
│   └── ai.js              # Adaption-backed API route
├── src/
│   ├── App.jsx            # Main interface and village controls
│   ├── Village.jsx        # Three.js scene and 3D objects
│   ├── HolidayNotes.jsx   # Wishes, dedications and shareable notes
│   ├── styles.css         # Application styles
│   └── main.jsx           # React entry point
├── .env.example
├── index.html
└── package.json
```

## Deployment

The project is configured for Vercel. Import the GitHub repository into Vercel, keep the default Vite build settings, add the Adaption environment variables, and deploy. The `api/` directory is used for the serverless AI endpoint.

## License

No license file is currently included. Until a license is added, all rights are reserved by the repository owner.
