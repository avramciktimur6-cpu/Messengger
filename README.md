# Messenger

Telegram-like messenger with real-time chat, groups, channels, and user profiles.

## Features

- 🔐 User authentication (register/login)
- 💬 Private chats (1:1)
- 👥 Group chats
- 📢 Channels
- 👤 User profiles
- ⚙️ Settings
- ⚡ Real-time messaging (WebSocket)
- 🎨 Modern UI (React + TailwindCSS)

## Tech Stack

- **Frontend:** React, TypeScript, TailwindCSS, Vite, Socket.io-client
- **Backend:** Node.js, Express, Socket.io, SQLite (better-sqlite3)
- **Real-time:** WebSocket via Socket.io

## Quick Start

```bash
# Install dependencies
npm install

# Start development servers (client + server)
npm run dev

# Or start separately:
npm run dev --workspace=server  # Backend on :3001
npm run dev --workspace=client  # Frontend on :5173
```

## Project Structure

```
├── client/     # React frontend
├── server/     # Node.js backend
├── shared/     # Shared TypeScript types
└── package.json
```

## API

- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET /api/chats` — Get user chats
- `POST /api/chats` — Create chat
- `GET /api/chats/:id/messages` — Get messages
- `POST /api/chats/:id/messages` — Send message

## Deployment

The app is a Node.js server (API + WebSocket) with a static React build.

1. Copy `.env.example` to `.env` and set a strong `JWT_SECRET` and `CLIENT_URL`.
2. Build: `npm run build`
3. Start in production: `NODE_ENV=production npm start` (server exits if `JWT_SECRET` is not set).
4. Serve the `client/dist` folder via a static file server or reverse proxy in front of the API.

Any PaaS/VPS that supports Node.js works (Render, Railway, Heroku, a VPS with systemd, etc.).

## License

MIT
