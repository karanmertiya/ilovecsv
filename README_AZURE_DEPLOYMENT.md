# Extractify deployment guide

Extractify has three deployment paths: a Flask API, a Vite frontend, and an optional Azure Functions blob trigger. The first two make up the interactive web app; the blob trigger is separate.

## Render API + Vercel frontend

### Render

Create a Render Blueprint from the repository root so Render reads `render.yaml`. It installs `requirements.txt`, starts the Flask API with Gunicorn on Render's `PORT`, and checks `/health`.

Set `CORS_ORIGINS` in the Render service environment to the exact deployed frontend origin, for example:

```text
https://your-extractify.vercel.app
```

For more than one origin, separate the origins with commas. Do not add a trailing slash. The upload limit defaults to 15 MB and the PDF page limit defaults to 100; the Blueprint sets both explicitly.

### Vercel

Create a separate Vercel project for this repository and set **Root Directory** to `frontend`. Vercel detects Vite and uses the `dist` output directory. Set this environment variable for Production and Preview:

```text
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com
```

Deploy or redeploy after changing it. The value is public and is inserted into the frontend at build time; never place API secrets in a `VITE_*` variable.

After Vercel gives you the frontend URL, make sure the same origin is present in Render's `CORS_ORIGINS` setting and redeploy the API if you changed it.

## Azure App Service container + static frontend

### API container

Deploy the repository's root `Dockerfile` to a Linux custom-container App Service. The container starts Gunicorn and listens on port 5000 unless the platform supplies `PORT`.

In **App Service → Settings → Environment variables**, set:

- `WEBSITES_PORT=5000` so App Service routes to the container port.
- `CORS_ORIGINS=https://YOUR-FRONTEND-DOMAIN`.
- `MAX_UPLOAD_MB=15` and `MAX_PDF_PAGES=100` if you want the documented defaults.

The app does not store uploaded PDFs on disk. It processes them in memory and returns extracted data to the browser.

### Static frontend

Deploy the `frontend` directory to Azure Static Web Apps with app location `frontend`, build command `npm ci && npm run build`, and output location `dist`. Set `VITE_API_URL` to the App Service API origin in the GitHub Actions build environment so Vite can embed it in the generated site.

## Optional Azure Functions blob trigger

`function_app.py` runs separately from the Flask API. Deploy the repository as a Python Azure Functions app, keep the root `requirements.txt`, and configure `AzureWebJobsStorage`. Create the `raw-data` and `cleaned-data` containers in that storage account. Uploading a supported PDF to `raw-data` writes its CSV result under `cleaned-data`.

## Local configuration

Copy the root `.env.example` to `.env` for API settings. Copy `frontend/.env.example` to `frontend/.env.local` for the browser API address. Do not commit the `.env` or `.env.local` copies.