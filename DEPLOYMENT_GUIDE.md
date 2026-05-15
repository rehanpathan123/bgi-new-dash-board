# Deployment Guide - Render

This guide will help you deploy the AI Citizen Grievance System to Render.

## Prerequisites

1. **Render Account** - Sign up at [render.com](https://render.com)
2. **GitHub Repository** - Your code is already pushed to: `https://github.com/rehanpathan123/bgi-new-dash-board`
3. **Environment Variables** - Have your `.env` variables ready

## Step-by-Step Deployment

### 1. Deploy Backend (Server) to Render

#### 1.1 Create a New Web Service

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. Click **"New +"** → Select **"Web Service"**
3. Choose **"Deploy an existing repository"**
4. Connect your GitHub account and select `bgi-new-dash-board`

#### 1.2 Configure Backend Service

- **Name**: `grievance-api` (or your preferred name)
- **Environment**: `Node`
- **Build Command**: 
  ```bash
  cd server && npm install
  ```
- **Start Command**: 
  ```bash
  cd server && npm start
  ```
- **Plan**: Choose "Free" or paid plan based on your needs

#### 1.3 Add Environment Variables

In the "Environment" section, add these variables (copy from your server `.env`):

```
NODE_ENV=production
PORT=8080
API_VERSION=v1
CORS_ORIGIN=https://your-frontend-domain.onrender.com

MONGODB_URI=mongodb+srv://jayesh:jayesh@jaz69.hrae4xh.mongodb.net/ai_grievance?retryWrites=true&w=majority&appName=jaz69
JWT_ACCESS_SECRET=strong-secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_SECRET=strong-refresh-secret
JWT_REFRESH_EXPIRES=7d

CLOUDINARY_CLOUD_NAME=dwdwnvf2g
CLOUDINARY_API_KEY=453267534654284
CLOUDINARY_API_SECRET=Q5x5KquO_oxJKBKE7ors3xS-8Fk

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=200

AI_PROVIDER=huggingface
OPENAI_API_KEY=sk-your-key-here
HF_API_KEY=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
HF_ZERO_SHOT_MODEL=facebook/bart-large-mnli
HF_SENTIMENT_MODEL=distilbert-base-uncased-finetuned-sst-2-english
HF_IMAGE_MODEL=google/vit-base-patch16-224
HF_AUDIO_MODEL=openai/whisper-base
HF_EMBED_MODEL=sentence-transformers/all-MiniLM-L6-v2

LOG_LEVEL=info
```

#### 1.4 Deploy

- Click **"Create Web Service"**
- Wait for deployment to complete (usually 2-5 minutes)
- Your backend URL will be: `https://grievance-api.onrender.com`

---

### 2. Deploy Frontend (Client) to Render

#### 2.1 Create a New Static Site (Recommended)

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. Click **"New +"** → Select **"Static Site"**
3. Connect to your GitHub repository

#### 2.2 Configure Frontend Service

- **Name**: `grievance-client` (or your preferred name)
- **Build Command**: 
  ```bash
  cd client && npm install && npm run build
  ```
- **Publish Directory**: `client/dist`

#### 2.3 Add Environment Variables

Add to "Environment" section:

```
VITE_API_BASE_URL=https://grievance-api.onrender.com/api/v1
```

#### 2.4 Deploy

- Click **"Create Static Site"**
- Wait for deployment (usually 2-5 minutes)
- Your frontend URL will be: `https://grievance-client.onrender.com`

---

### 3. Update CORS Configuration

After deployment, update your backend environment variable:

1. Go to your backend service on Render
2. Edit the `CORS_ORIGIN` environment variable to match your frontend URL:
   ```
   CORS_ORIGIN=https://grievance-client.onrender.com
   ```
3. Redeploy the service

---

## Alternative: Deploy Everything as One Service (Advanced)

If you want to serve both frontend and backend from a single Render service:

### Build Setup

Update your server's `app.js` to serve static files:

```javascript
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(path.join(__dirname, '../../client/dist')));

// Fallback for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
});
```

### Build Command
```bash
cd client && npm install && npm run build && cd ../server && npm install
```

### Start Command
```bash
cd server && npm start
```

---

## Troubleshooting

### Issue: "Port already in use"
- Render automatically assigns ports. Remove any hardcoded port references.

### Issue: "Cannot find module"
- Ensure all dependencies are in `package.json`
- Check that build commands are correct

### Issue: "API connection failing"
- Verify `VITE_API_BASE_URL` matches your backend URL
- Check CORS settings in backend environment variables
- Ensure backend service is running

### Issue: "Database connection error"
- Verify `MONGODB_URI` is correct
- Check MongoDB Atlas IP whitelist includes Render's IPs

### Issue: "Build fails"
- Check build logs in Render dashboard
- Verify `build` script in `package.json` is correct

---

## Useful Render CLI Commands

```bash
# Install Render CLI
npm install -g @render-sh/cli

# Login to Render
render login

# Deploy using CLI
render deploy
```

---

## Monitoring & Logs

1. Go to your service dashboard
2. Click **"Logs"** tab to view real-time logs
3. Click **"Metrics"** to see performance metrics

---

## Custom Domain (Optional)

1. Go to service settings
2. Click **"Custom Domain"**
3. Add your domain (e.g., `grievance.yourdomain.com`)
4. Follow DNS configuration instructions

---

## Cost Estimates

- **Backend (Web Service)**: $7/month (paid) or free with limitations
- **Frontend (Static Site)**: Free
- **Total**: ~$7/month for production

For more info: [render.com/pricing](https://render.com/pricing)

---

## Next Steps

1. Create Render account
2. Connect GitHub repository
3. Deploy backend service
4. Deploy frontend service
5. Update environment variables
6. Test the application
7. Set up custom domain (optional)

---

## Support

- Render Docs: https://render.com/docs
- MongoDB Atlas: https://docs.atlas.mongodb.com
- GitHub: https://github.com/rehanpathan123/bgi-new-dash-board
