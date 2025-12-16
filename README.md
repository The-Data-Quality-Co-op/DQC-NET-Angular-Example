# Router Demo (Angular + .NET)

Mock router that demonstrates how to integrate DQC Quality Tools into a web application stack: Angular frontend, .NET backend, with a single `.env` holding the `DQC_API_KEY`.

## Prereqs
- Node + npm
- .NET 7 SDK

## Configure env
Create `.env` at repo root:
```
DQC_API_KEY=YOUR_DQC_API_KEY
```

## Run backend (.NET)
```
cd dotnet-router
dotnet run --urls http://localhost:5297
```
Endpoints:
- `GET /api/health` – health check
- `GET /api/toolbox` – proxies the DQC toolbox script without exposing the key
- `POST /api/route` – body `{ requestId, surveyId }`; returns `{ action: "success" }` or `{ action: "blocked" }`

## Run frontend (Angular)
```
cd angular-router
npm start
```
`ng serve` is wired with `proxy.conf.json`, so `/api/*` calls go to `http://localhost:5297`.

## Run frontend (Angular 6)
```
cd angularv6-router
npm install
npm start
```
Notes:
- The Angular 6 sample loads the toolbox via a **classic script**: `GET /api/toolbox-legacy.js` which exposes `window.DQCToolBox` (no ESM import in the app).
- If you run on Node 17+ (including Node 20+), Angular CLI 6 / Webpack 4 requires `NODE_OPTIONS=--openssl-legacy-provider`. The sample’s `npm start/build/test` scripts set this automatically (via `angularv6-router/scripts/run-ng.js`).

## Flow
1) Landing page displays "Router Demo".
2) It loads the DQC toolbox via `/api/toolbox`, requests a `requestId` for survey `ROUTER_DEMO`.
3) Sends `{ requestId, surveyId }` to `/api/route`.
4) Backend fetches DQC data (Authorization `apikey ${DQC_API_KEY}`):
   - `deviceScore > 10` → frontend redirects to `/success` page.
   - `deviceScore <= 10` or any error → navigates to `/blocked` page.

Frontend never sees the raw API key; the backend owns all calls to DQC.

