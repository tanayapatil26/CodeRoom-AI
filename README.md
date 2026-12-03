# CodeRoom AI

**An AI-powered, real-time collaborative coding platform built with the MERN stack.**

CodeRoom AI is a collaborative development environment where developers can create shared coding rooms, work together on multi-file projects, and communicate in real time. It combines live code synchronization, room-based collaboration, integrated chat, browser-based code execution, and an AI coding copilot in one workspace.

The AI copilot helps developers **explain code, debug errors, refactor existing implementations, and generate code**, making collaboration and development more efficient.

Built using **MongoDB, Express.js, React.js, Node.js, Socket.IO, WebSockets, and Yjs**, with JWT-based authentication and role-based room access.

> 
> **Project status:** Deployed and publicly accessible. Production login and dashboard access have been verified, and the latest backend security updates are live. Core collaboration features have been tested locally; complete production end-to-end verification and automated testing remain future work.



## Live Demo

- **Frontend:** [CodeRoom AI](https://coderoom-ai.pages.dev)
- **Backend:** https://coderoom-ai-backend.onrender.com

> Note: The backend uses Render's free tier and may take a little time to wake up after inactivity.


## Screenshots

### Landing Page
![CodeRoom AI Landing Page](screenshots/01-landing-page.png)

### Dashboard
![CodeRoom AI Dashboard](screenshots/02-dashboard.png)

### Collaborative Code Editor

## Screenshots

### Landing Page
![CodeRoom AI Landing Page](screenshots/01-landing-page.png)

### Dashboard
![CodeRoom AI Dashboard](screenshots/02-dashboard.png)

### Collaborative Code Editor
![CodeRoom AI Collaborative Editor](screenshots/03-collaborative-editor.png)


**GitHub Repository:** https://github.com/tanayapatil26/CodeRoom-AI

---

## Highlights

- **Real-time collaborative editor:** Monaco Editor with Yjs document synchronization and live awareness/cursors.
- **Rooms and role-based access:** Create coding rooms, invite collaborators, and manage host, admin, collaborator, and viewer permissions.
- **Real-time communication:** Room chat, typing indicators, participant presence, and activity notifications using Socket.IO.
- **AI coding copilot:** Explain, debug, refactor, optimize, review, generate, and chat actions with Gemini or OpenAI streaming support.
- **Browser-based preview:** Preview HTML, CSS, and JavaScript projects in a sandboxed iframe and inspect captured console output.
- **Persistent workspace:** MongoDB stores users, rooms, files, Yjs document state, messages, and AI history.
- **Security foundations:** JWT authentication, password hashing, request validation, rate limiting, Helmet security headers, and room-membership checks.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Zustand, Tailwind CSS |
| Code Editor | Monaco Editor, Yjs, y-monaco |
| Real-time Communication | Socket.IO, WebSockets, y-websocket |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI Integration | Gemini API, OpenAI API |
| Authentication | JWT, bcryptjs |
| Validation and Security | Zod, Helmet, express-rate-limit |

## Architecture

```text
                    ┌─────────────────────────────┐
                    │        React + Vite         │
                    │    Monaco Editor / UI       │
                    └──────────────┬──────────────┘
                                   │
             ┌─────────────────────┼─────────────────────┐
             │                     │                     │
          REST API             Socket.IO            Yjs WebSocket
          /api/*               /socket.io           /yjs/:fileId
             │                     │                     │
             └─────────────────────┼─────────────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │       Express Server        │
                    │ Auth / Rooms / Files / AI   │
                    └──────────┬───────────┬──────┘
                               │           │
                           MongoDB     Gemini / OpenAI
```

**Why both Socket.IO and Yjs?**

Socket.IO handles application events such as chat, participant presence, typing indicators, and notifications.

Yjs handles concurrent document editing through CRDT-based synchronization, helping multiple collaborators maintain a consistent document state.

## Getting Started

### Prerequisites

- Node.js 18 or newer.
- npm.
- MongoDB running locally or a MongoDB Atlas connection string.
- A Gemini or OpenAI API key to use the AI coding copilot.

The editor and room features can be explored without configuring an AI provider, but AI requests require a valid API configuration.

### 1. Clone the repository

```bash
git clone https://github.com/tanayapatil26/CodeRoom-AI.git
cd CodeRoom-AI
```

### 2. Configure the backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and configure the environment variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/coderoom
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173

AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.8-flash

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

AI_MAX_PROMPT_CHARS=12000
```

Use a long, unique value for `JWT_SECRET`. Keep real credentials in your local `.env` file or your hosting provider's secret manager. Never commit credentials to GitHub.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/api/health
```

### 3. Configure and start the frontend

Open a second terminal from the repository root:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite, normally:

```text
http://localhost:5173
```

During local development, Vite proxies `/api`, `/socket.io`, and `/yjs` to the backend on port 5000.

### 4. Try collaboration

1. Create an account in one browser window.
2. Create a coding room and copy its invite code or link.
3. Open a second browser profile or incognito window and create another account.
4. Join the room using the second account.
5. Edit the same file from both windows and observe synchronization.
6. Try room chat, browser preview, and AI copilot actions after configuring an AI API key.

## Environment Variables

### Server

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP server port. Defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. |
| `JWT_EXPIRES_IN` | No | Token lifetime. Defaults to `7d`. |
| `CLIENT_ORIGIN` | No | Allowed frontend origin or comma-separated origins. |
| `AI_PROVIDER` | No | AI provider: `gemini` or `openai`. |
| `GEMINI_API_KEY` | For Gemini | Gemini API key. |
| `GEMINI_MODEL` | No | Gemini model name. |
| `OPENAI_API_KEY` | For OpenAI | OpenAI API key. |
| `OPENAI_MODEL` | No | OpenAI model name. |
| `AI_MAX_PROMPT_CHARS` | No | Maximum selected-code/context size used by the AI route. |

### Client

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Deployment only | Public base URL of the backend API. |
| `VITE_SOCKET_URL` | Deployment only | Backend origin used by Socket.IO. |
| `VITE_WS_URL` | Deployment only | Yjs WebSocket endpoint, such as `wss://api.example.com/yjs`. |

**Security note:** Vite exposes `VITE_*` variables to the browser. Never put private API keys, JWT secrets, or database credentials in frontend environment variables.

## Repository Structure

```text
CodeRoom-AI/
├── client/
│   ├── src/
│   │   ├── components/   # Editor, chat, AI panel, preview, participants
│   │   ├── hooks/        # Yjs document/provider lifecycle
│   │   ├── lib/          # API, sockets, preview runner, UI helpers
│   │   ├── pages/        # Landing, auth, dashboard, join, room
│   │   └── store/        # Auth and toast state
│   └── .env.example
│
├── server/
│   ├── src/
│   │   ├── config/       # MongoDB connection
│   │   ├── middleware/   # Authentication, validation, rate limits
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # Auth, rooms, files, AI APIs
│   │   ├── services/     # AI provider, room access, starter files
│   │   ├── socket/       # Socket.IO events and presence
│   │   └── yjs/          # WebSocket sync and document registry
│   └── .env.example
│
├── .github/
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── SECURITY.md
```

## Deployment

CodeRoom AI is deployed using the following services:

| Component | Hosting provider | Purpose |
|---|---|---|
| Frontend | Cloudflare Pages | React application |
| Backend | Render | Node.js and Express API |
| Database | MongoDB Atlas | Cloud database |

**Live application:** https://coderoom-ai.pages.dev

**Backend:** https://coderoom-ai-backend.onrender.com

### Deployment Configuration

The production deployment uses:

- `MONGODB_URI` for the MongoDB Atlas connection.
- `JWT_SECRET` for authentication.
- `CLIENT_ORIGIN` configured for the production frontend.
- `VITE_API_URL` and `VITE_SOCKET_URL` pointing to the backend.
- `VITE_WS_URL` pointing to the backend's Yjs WebSocket endpoint.
- HTTPS and secure WebSocket connections.

Configure private environment variables through the hosting provider's environment settings rather than committing them to the repository.

**Free-tier hosting note:** Render free services may spin down when inactive. The first request after inactivity can take longer while the service starts again.

## Verification Status

### Confirmed

- [x] Frontend production build completes successfully.
- [x] Frontend is deployed and publicly accessible.
- [x] Backend deployment starts and connects to MongoDB Atlas.
- [x] Production login and dashboard access have been checked.
- [x] AI quota error handling has been updated and deployed.
- [x] Core collaboration and application features have been tested locally.

### Further Production Verification

- [ ] Test room creation and joining with two separately authenticated production users.
- [ ] Verify live editor synchronization and cursor awareness after reconnecting.
- [ ] Verify production chat, participant presence, and typing indicators.
- [ ] Verify host, admin, collaborator, and viewer permissions in production.
- [ ] Verify browser preview and console output in production.
- [ ] Verify file, chat, and document persistence after reconnecting.
- [ ] Recheck AI streaming when the configured provider's quota is available.
- [ ] Complete automated end-to-end testing.

## Current Limitations and Future Improvements

- Automated unit, integration, and browser-based end-to-end tests still need to be added.
- Version history and restore functionality are not currently included.
- Browser preview currently targets HTML, CSS, and JavaScript rather than a full Node.js runtime.
- Rate limiting is in-memory; a shared store such as Redis would be preferable for horizontally scaled deployments.
- Large rooms and large multi-file projects need additional load and performance testing.

## Security

Read [SECURITY.md](SECURITY.md) before deploying or reporting a vulnerability.

- Keep API keys and database credentials private.
- Never commit `.env` files containing real secrets.
- Do not execute untrusted code outside the provided preview sandbox.
- Use secure HTTPS and WebSocket connections in production.

## License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.
