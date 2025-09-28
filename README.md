## Chaos Impostors

A real‑time drawing and social deduction game built with Node.js, Socket.IO, and a Vite + React frontend.

### Features
- Real‑time rooms and gameplay over WebSockets (Socket.IO)
- Drawing canvas and voting flow
- Lightweight Express backend

### Tech Stack
- Backend: Node.js, Express, Socket.IO
- Frontend: React 18, Vite, Tailwind CSS

### Requirements
- Node.js 18+ (recommended Node 20+)
- npm 9+

---

### Quick Start (Local)

1) Install all dependencies from the repo root:

```bash
npm run install:all
```

2) Start backend and frontend together (two dev servers):

```bash
npm run dev
```

- Backend: http://localhost:4000
- Frontend (Vite): http://localhost:5173

By default, the frontend points to `http://localhost:4000` via the fallback in `frontend/src/utils/socket.js`. You can override it with an env var (see below).

3) Open the game:

```text
http://localhost:5173
```

#### Start services separately (optional)

```bash
# Backend only
npm run dev:backend

# Frontend only (override backend URL if needed)
VITE_BACKEND_URL=http://localhost:4000 npm run dev:frontend
```

---

### Scripts (repo root)

```bash
# Install all deps (root + subprojects)
npm run install:all

# Start both dev servers (backend + frontend)
npm run dev

# Start backend only (nodemon)
npm run dev:backend

# Start frontend only (Vite)
npm run dev:frontend
```

Frontend specific:

```bash
# Build production assets
npm --prefix frontend run build

# Preview built frontend locally
npm --prefix frontend run preview
```

---

### Environment Variables

- Frontend:
  - `VITE_BACKEND_URL`: Full origin of the backend Socket.IO server.
    - Example (local): `VITE_BACKEND_URL=http://localhost:4000`
    - Example (prod): `VITE_BACKEND_URL=https://api.your-domain.com`

- Backend:
  - `PORT`: Defaults to `4000` if not provided by host.

The frontend reads `VITE_BACKEND_URL` in `frontend/src/utils/socket.js`. If not set, it falls back to `http://localhost:4000`.

---

### Project Structure

```text
backend/
  server.js          # Express + Socket.IO server
  game-logic.js      # Game flow and events
  package.json

frontend/
  src/
    App.jsx
    components/      # DoodleCanvas, GameBoard, Lobby, etc.
    pages/           # Home, Room
    utils/socket.js  # Socket.IO client (uses VITE_BACKEND_URL)
  index.html         # Vite entry
  package.json

package.json         # Root scripts to orchestrate both apps
```

---

### Deployment

You can deploy the backend and frontend separately.

1) Backend (Node service)
- Run `node backend/server.js` (or with a process manager like PM2)
- Set `PORT` according to your host
- Configure CORS appropriately for production (replace `origin: "*"` with your frontend origin)

2) Frontend (static hosting)
- Build: `npm --prefix frontend run build`
- Deploy the `frontend/dist/` directory to a static host (Vercel, Netlify, S3+CloudFront, Nginx, etc.)
- Set `VITE_BACKEND_URL` at build time (for Vercel/Netlify, configure it in project env settings)

3) Reverse proxy (optional but recommended)
- Terminate TLS and proxy WebSockets to the backend
- Ensure WebSocket headers are forwarded:
  - `Upgrade`, `Connection: upgrade`

Platforms that work well: Render (Web Service + Static Site), Railway (Service + Static), Fly.io, any VPS with Nginx.

---

### Troubleshooting

- Frontend shows blank page or 404 from Vite
  - Ensure `frontend/index.html` exists and Vite is running on port 5173
  - Restart the Vite dev server after adding or editing `index.html`

- Socket connection fails in production
  - Confirm `VITE_BACKEND_URL` points to the HTTPS backend origin
  - Make sure the reverse proxy forwards WebSocket headers
  - Avoid mixed content (HTTPS frontend calling HTTP backend)

- CORS errors
  - Update CORS in `backend/server.js` to allow your deployed frontend origin(s)

---

### License

MIT


