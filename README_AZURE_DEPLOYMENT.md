# Azure Deployment Guide for ilovecsv.xyz

Since you have $9,000 in Azure credits, this guide will walk you through deploying your Cognitive ETL app professionally.

## Step 1: Deploy the Backend (Extraction Engine) to Azure App Service
We will deploy the Python backend using a Docker container to ensure it runs exactly the same in the cloud as it does locally.

1. **Push to GitHub**: Make sure this entire project is pushed to a GitHub repository.
2. **Azure Portal**: Go to the Azure Portal and search for **App Services**. Click **Create -> Web App**.
3. **Configuration**:
   - **Resource Group**: Create a new one (e.g., `ilovecsv-rg`).
   - **Name**: `ilovecsv-api` (This will make your URL `ilovecsv-api.azurewebsites.net`).
   - **Publish**: Select **Docker Container**.
   - **Operating System**: Linux.
   - **Pricing Plan**: Since you have credits, pick a **Premium V3** or **Standard** plan to handle heavy PDF processing quickly. Do not pick Free.
4. **Docker Settings**: Connect your GitHub account and point it to the `Dockerfile` we just created.
5. Click **Review + create**. Azure will automatically build your Docker container and host the API.

## Step 2: Deploy the Frontend to Azure Static Web Apps
1. **Azure Portal**: Search for **Static Web Apps**. Click **Create**.
2. **Configuration**:
   - **Name**: `ilovecsv-frontend`.
   - **Plan type**: **Standard** (for enterprise features like custom domains).
   - **Source**: Select **GitHub** and authorize.
3. **Build Details**:
   - **Build Presets**: React.
   - **App location**: `/frontend` (Since the React app is inside the frontend folder).
   - **Output location**: `dist`
4. Click **Review + create**. Azure will automatically create a GitHub Action in your repo that builds and deploys your React UI globally!

## Step 3: Link them together
1. Open `frontend/src/App.jsx` in your code.
2. Find the line: `fetch('http://localhost:5000/api/extract'...)`
3. Change `http://localhost:5000` to your new Azure App Service URL (e.g., `https://ilovecsv-api.azurewebsites.net`).
4. Commit and push to GitHub. The Azure Static Web App will automatically rebuild and deploy the update!

## Step 4: Map your Domain (ilovecsv.xyz)
1. Go to your Static Web App in the Azure Portal.
2. Click **Custom domains** on the left menu -> **Add custom domain**.
3. Enter `www.ilovecsv.xyz` and follow the instructions to copy the CNAME record into your domain registrar (GoDaddy, Namecheap, etc.).
4. Azure will automatically provision a free SSL certificate for you.
