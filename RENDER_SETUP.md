# Render Deployment Setup Guide

## Problem: 404 Error on Login/Register

If you're seeing:
```
POST https://bgi-new-dash-board-11.onrender.com/auth/login 404 (Not Found)
```

This means the **API base URL is not configured correctly** in Render.

## Solution: Configure Environment Variables in Render Dashboard

### Step 1: Find Your API Service URL

1. Go to [render.com/dashboard](https://render.com/dashboard)
2. Look for your **grievance-api** service (the Node.js web service)
3. Copy its URL (should look like: `https://grievance-api-xxxxx.onrender.com`)

### Step 2: Configure Frontend Environment Variables

1. Go to your **grievance-client** service (static site)
2. Click **Settings** (or **Environment**)
3. Add these environment variables:

| Key | Value | Example |
|-----|-------|---------|
| `VITE_API_BASE_URL` | Your API service URL + `/api/v1` | `https://grievance-api-xxxxx.onrender.com/api/v1` |
| `VITE_SOCKET_URL` | Your API service URL (without `/api/v1`) | `https://grievance-api-xxxxx.onrender.com` |

**⚠️ IMPORTANT:** Replace `xxxxx` with your actual service ID

### Step 3: Configure Backend CORS

1. Go to your **grievance-api** service
2. Click **Settings** (or **Environment**)
3. Add this environment variable:

| Key | Value |
|-----|-------|
| `CORS_ORIGIN` | Your client/frontend URL (static site URL) |

**Example:** `https://bgi-new-dash-board-11.onrender.com`

### Step 4: Redeploy Both Services

1. Go to **grievance-client** → Click **Manual Deploy** or wait for auto-deploy
2. Go to **grievance-api** → Click **Manual Deploy** or wait for auto-deploy

### Step 5: Test

1. Go to your client URL: `https://bgi-new-dash-board-11.onrender.com`
2. Try to login/register
3. Open browser DevTools (F12) → **Console** tab
4. You should see proper error messages if there are any issues

## Troubleshooting

### Still Getting 404?

Check the browser console for the actual URLs being used:

```javascript
// Open browser console and type:
// The console will show you the exact API URL being used
```

Look for messages like:
```
API 404 Error: {
  url: "/auth/login",
  baseURL: "https://grievance-api-xxxxx.onrender.com/api/v1",
  fullURL: "https://grievance-api-xxxxx.onrender.com/api/v1/auth/login"
}
```

If the `baseURL` looks wrong, the environment variables aren't set correctly.

### Services on Same Domain?

If both services are on the same Render domain (unusual), you may need to use a relative path:
- Set `VITE_API_BASE_URL` to `/api/v1`
- Set `VITE_SOCKET_URL` to `''` (empty string or current origin)

## Common Mistakes

❌ **Wrong:** `https://bgi-new-dash-board-11.onrender.com/api/v1`
- This points to the static site, not the API

✅ **Correct:** `https://grievance-api-xxxxx.onrender.com/api/v1`
- This points to the actual API service

## Still Need Help?

If you continue to have issues:

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Copy any error messages that appear
4. Check the exact URL in the Network tab for the failed request
5. Verify it matches your API service URL

