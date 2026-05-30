# Deploying the client

This document describes how to produce a production build and deploy the `client` app.

Local build

```bash
cd client
npm ci
npm run build
# The production-ready files will be in client/dist
```

Netlify

- Create a new site and connect your repo.
- Set the build command to `npm run build` and the publish directory to `client/dist`.
- Ensure the project root is the repository root (Netlify will run install at root then run the build in `client`).

Vercel

- Import the project and set the root directory to `/client` or configure the build command to `npm run build` and the output directory to `dist` if you choose the `client` folder as the project root.

GitHub Actions

- A workflow is included at `.github/workflows/client-build.yml` which builds the client and uploads `client/dist` as an artifact on push/PR. To deploy from CI, add an extra step to upload to your host (Netlify/Vercel CLI or SSH deploy).

Serving statically (example)

- You can serve the build locally for testing using a static server:

```bash
npx serve client/dist
# or
npx http-server client/dist
```

If you want, I can add an automated deploy step to the workflow for Netlify or Vercel — tell me which provider to target and I'll add it.
