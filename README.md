# SkillBridge Student

SkillBridge is an Angular 21 student portal with Express server-side rendering (SSR). Students can browse courses, sign in, follow lessons and track their quiz results. Course data and authentication come from a separately running SkillBridge API.

## Install and develop

Use Node.js 22.23.5 (see `.nvmrc`). From the repository root, run

```sh
npm ci
npm start
```

Open http://localhost:4200. Use `/courses` for the catalog, `/signup` to create an account and `/register` to sign in.

## Configure the API

The default API base URL is `http://localhost:3000/api`. To change it, set `API_BASE_URL` before running the development server or building. For example, in PowerShell run

```powershell
$env:API_BASE_URL = 'http://127.0.0.1:4380/api'
```

Use an absolute HTTP(S) address reachable from both the browser and the SSR server. The npm scripts generate the frontend setting at build time. Rebuild after changing it. Configure the API to allow the browser origin through CORS.

## Build and run SSR

```sh
npm run build -- --configuration production
npm run serve:ssr:Edu-fe
```

Open http://127.0.0.1:4000. The build writes the browser and server bundles under `dist/edu-fe/`. The SSR process reads `HOST` and `PORT` at startup and defaults to `127.0.0.1` and `4000`. Set `PUBLIC_ORIGIN` to the site's absolute origin when serving under a different hostname.
