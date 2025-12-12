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

## Flow
1) Landing page displays "Router Demo".
2) It loads the DQC toolbox via `/api/toolbox`, requests a `requestId` for survey `ROUTER_DEMO`.
3) Sends `{ requestId, surveyId }` to `/api/route`.
4) Backend fetches DQC data (Authorization `apikey ${DQC_API_KEY}`):
   - `deviceScore > 10` → frontend redirects to `/success` page.
   - `deviceScore <= 10` or any error → navigates to `/blocked` page.

Frontend never sees the raw API key; the backend owns all calls to DQC.

