# Immersive 3D Developer Portfolio
React + Vite + TypeScript + React Three Fiber + Drei + GSAP/ScrollTrigger. No external assets (all geometry is procedural; Google Fonts are the only network dependency, with system fallbacks).

## Run locally
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # type-check + production build

## Google Antigravity
Unzip, then File → Open Folder → select `portfolio`. Open the integrated terminal and run `npm install` and `npm run dev`.

## Deploy to Vercel
1. Push the folder to a Git repo (do not commit `node_modules`).
2. In Vercel: Add New → Project → import the repo. Framework preset "Vite" (build `npm run build`, output `dist`).
3. Add env vars (optional) `VITE_CONTACT_EMAIL`, `VITE_CONTACT_GITHUB`, `VITE_CONTACT_LINKEDIN`, then deploy.

## Configure
Copy `.env.example` to `.env`. Until an email is set, "Start a conversation" shows a placeholder notice instead of a mailto link. Edit copy in `src/data/content.ts`.

## Optional assets
None required.
