# AI-Powered Citizen Grievance Classification & Redressal System

A production-ready MERN stack platform that lets citizens file civic complaints through text, image, audio, or video, automatically classifies and routes them with AI, and provides transparent tracking with real-time updates.

> Refer to `ai_citizen_grievance_system_prd.md` for the full product spec.

---

## Tech Stack

### Frontend
- **React 18** + **Vite** (fast HMR, optimized builds)
- **Tailwind CSS** (utility-first styling)
- **Framer Motion** (animations)
- **React Router DOM v6** (routing)
- **Axios** (HTTP client with interceptors)
- **Zustand** (lightweight state management)
- **React Hook Form** + **Zod** (forms & validation)
- **Recharts** (analytics charts)
- **Leaflet + React-Leaflet** (maps & heatmaps)
- **Socket.io-client** (real-time updates)

### Backend
- **Node.js 20** + **Express 4**
- **MongoDB Atlas** + **Mongoose**
- **Socket.io** (real-time bidirectional events)
- **JWT** + **bcrypt** (authentication)
- **Cloudinary** (media storage)
- **Multer** (file upload pipeline)
- **Joi** (request validation)
- **Winston** + **Morgan** (logging)
- **Helmet**, **CORS**, **express-rate-limit** (security)

### DevOps
- **Docker** + **docker-compose** (containerization)
- **ESLint** + **Prettier** (code quality)
- **Husky** + **lint-staged** (pre-commit hooks)
- **dotenv** + **dotenv-safe** (env management)

---

## Folder Structure

```
ai_grevience_system/
├── client/                         # React (Vite) frontend
│   ├── public/
│   ├── src/
│   │   ├── api/                    # Axios instances + API modules
│   │   ├── assets/                 # Images, icons, fonts
│   │   ├── components/
│   │   │   ├── ui/                 # Base primitives (Button, Input, Modal)
│   │   │   ├── common/             # Reusable composite components
│   │   │   ├── layouts/            # Layout wrappers
│   │   │   └── maps/               # Leaflet wrappers
│   │   ├── config/                 # Runtime config (env, theme)
│   │   ├── constants/              # Routes, roles, categories
│   │   ├── features/               # Feature-based modules
│   │   │   ├── auth/
│   │   │   ├── complaints/
│   │   │   ├── dashboard/
│   │   │   ├── notifications/
│   │   │   └── analytics/
│   │   ├── hooks/                  # Custom hooks
│   │   ├── lib/                    # Third-party wrappers (socket, cloudinary)
│   │   ├── pages/                  # Route pages
│   │   ├── routes/                 # Route definitions + guards
│   │   ├── store/                  # Zustand stores
│   │   ├── styles/                 # Global Tailwind layer
│   │   ├── utils/                  # Pure utilities
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── .eslintrc.cjs
│   ├── .prettierrc
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                         # Node + Express backend
│   ├── src/
│   │   ├── config/                 # DB, cloudinary, logger, env
│   │   ├── constants/              # Roles, statuses, categories
│   │   ├── controllers/            # Thin route handlers
│   │   ├── middlewares/            # auth, error, validate, upload
│   │   ├── models/                 # Mongoose schemas
│   │   ├── routes/                 # API routers (v1)
│   │   ├── services/               # Business logic
│   │   ├── sockets/                # Socket.io namespaces & handlers
│   │   ├── utils/                  # ApiError, ApiResponse, asyncHandler
│   │   ├── validators/             # Joi schemas
│   │   ├── jobs/                   # Cron / background jobs
│   │   ├── app.js                  # Express app composition
│   │   └── server.js               # HTTP + Socket.io bootstrap
│   ├── .env.example
│   ├── .eslintrc.cjs
│   ├── .prettierrc
│   ├── Dockerfile
│   ├── nodemon.json
│   └── package.json
│
├── .editorconfig
├── .gitignore
├── docker-compose.yml
├── package.json                    # Root workspace scripts
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js >= 20
- npm >= 10
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account

### 1. Clone & install
```bash
git clone <repo-url> ai_grevience_system
cd ai_grevience_system
npm run setup        # installs root, client, and server dependencies
```

### 2. Configure environment
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
# fill in MongoDB URI, JWT secrets, Cloudinary credentials
```

### 3. Run in development
```bash
npm run dev          # runs client + server concurrently
```

- Client: http://localhost:5173
- Server: http://localhost:8080
- API base: http://localhost:8080/api/v1

### 4. Run with Docker
```bash
docker compose up --build
```

---

## Available Scripts

### Root
| Script | Description |
| --- | --- |
| `npm run setup` | Install all dependencies (root + client + server) |
| `npm run dev` | Run client + server concurrently |
| `npm run dev:client` | Run only the frontend |
| `npm run dev:server` | Run only the backend |
| `npm run build` | Build production frontend |
| `npm run lint` | Lint both workspaces |
| `npm run format` | Format both workspaces with Prettier |

### Server
| Script | Description |
| --- | --- |
| `npm run dev` | Start server with nodemon |
| `npm start` | Start server in production mode |
| `npm run lint` | Lint server source |
| `npm run lint:fix` | Auto-fix lint issues |

### Client
| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Lint client source |

---

## API Surface (v1)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Register citizen |
| POST | `/api/v1/auth/login` | Login (citizen/admin) |
| GET  | `/api/v1/auth/me` | Current user |
| POST | `/api/v1/complaints` | Submit complaint (multipart) |
| GET  | `/api/v1/complaints` | List complaints (filters) |
| GET  | `/api/v1/complaints/:id` | Complaint detail |
| PATCH | `/api/v1/complaints/:id/status` | Update status (admin) |
| GET  | `/api/v1/dashboard/stats` | Aggregate stats |
| GET  | `/api/v1/dashboard/heatmap` | Geo heatmap data |
| POST | `/api/v1/ai/analyze` | Run AI classification on text/media |

All responses follow:
```json
{ "success": true, "data": <payload>, "message": "..." }
```

Errors:
```json
{ "success": false, "message": "...", "errors": [] }
```

---

## Architecture Principles

- **Feature-first folders** on the client — each domain owns its components, hooks, store slice, and API calls.
- **Layered server** (route → controller → service → model) with thin controllers and reusable services.
- **Single source of truth for env** via `src/config/env.js` (server) and `src/config/env.js` (client).
- **Consistent API envelope** through `ApiResponse` and `ApiError` utilities.
- **Centralized error handling** — every async handler is wrapped with `asyncHandler` and forwards to the global error middleware.
- **Role-based access control** enforced via middleware and reused on the client through route guards.
- **Real-time first** — Socket.io rooms are scoped per user and per department.

---

## Coding Standards

- ESM modules everywhere (`"type": "module"`).
- 2-space indent, single quotes, trailing commas, no semicolons enforced via Prettier.
- Pre-commit hook runs `eslint --fix` + `prettier --write` on staged files.
- Commits follow Conventional Commits (`feat:`, `fix:`, `chore:`...).
- Never commit `.env` files — always update `.env.example`.

---

## License

MIT
