# Extractify

Extractify converts supported university marksheet PDFs into reviewable CSV data. The workflow includes field mapping, type validation, optional arithmetic columns, a CSV preview, and download. The parser currently supports its configured marksheet layout and PDFs with selectable text; scanned images and arbitrary PDF layouts need OCR/layout-specific support.

## Run locally

From the repository root, start the API:

```powershell
Copy-Item .env.example .env
python -m pip install -r requirements.txt pytest
python app.py
```

In another terminal, start the Vite frontend:

```powershell
Set-Location frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open `http://localhost:5173`. The frontend reads `VITE_API_URL` from `frontend/.env.local`; the backend defaults to `http://localhost:5000`.

## Deployment

- Deploy the API from the repository root using `render.yaml`. Set `CORS_ORIGINS` to the exact frontend origin.
- Deploy the Vite frontend to Vercel with the project root set to `frontend`; set `VITE_API_URL` to the Render API origin before building.
- For Azure App Service containers, use the root `Dockerfile` and set `WEBSITES_PORT=5000`. For Azure Static Web Apps, build the `frontend` directory and set `VITE_API_URL` in the build environment.
- `function_app.py` is a separate Azure Functions blob-trigger flow. It needs `AzureWebJobsStorage` and the `raw-data` / `cleaned-data` containers.

Full steps are in [README_AZURE_DEPLOYMENT.md](README_AZURE_DEPLOYMENT.md).

## Verify

```sh
python -m pytest -q
cd frontend && npm test && npm run build
```

The backend upload endpoint is `POST /api/extract`; `GET /health` is the deployment health check. Uploads are limited by `MAX_UPLOAD_MB` (default 15 MB), and PDFs are limited by `MAX_PDF_PAGES` (default 100).


## Live Demo

- **Frontend:** https://ilovecsv-htzm.onrender.com
- **Backend Health:** https://extractify-api-lmp4.onrender.com/health
- *Note: Hosted on Render free tier—first load may take ~30–60s while the server wakes up.*

![Extractify Live Demo](demo.gif)
