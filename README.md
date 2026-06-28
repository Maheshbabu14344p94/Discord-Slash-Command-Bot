# 🛸 Nebula Command Center

The Nebula Command Center is an enterprise-grade Discord automation platform. It allows organizations to monitor, analyze, audit, and intelligently process Discord slash command webhooks in real-time. 

Designed with a premium, dark-first glassmorphic visual language (inspired by Stripe, Linear, and Apple VisionOS), the platform is powered by Next.js 15, Express.js, TypeScript, Prisma, and Socket.IO, with background queues and Google Gemini AI analytics.

---

## 🛠 Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts, Socket.IO Client.
- **Backend**: Express.js, Node.js, TypeScript, Prisma, Socket.IO, BullMQ (with automatic in-memory queue fallback).
- **Database**: Prisma ORM, configured with a zero-setup SQLite database (`dev.db`) for local testing, swappable to PostgreSQL (Neon) in one line.
- **AI Engine**: Google Gemini API (via `@google/generative-ai`) with a local Intelligent NLP pattern matcher fallback.

---

## 🚀 Quick Start (Local Run in 60 seconds)

Nebula is engineered with a **Zero-Friction local launch philosophy**. You do not need to configure a Discord bot, run a Redis server, or obtain a Google Gemini API key to experience the entire product. It runs locally out of the box.

### Step 1: Install Dependencies
Open your terminal in the project root directory and run:
```bash
npm install
```

### Step 2: Initialize the Database
Set up your local SQLite database using Prisma:
```bash
npm run prisma:migrate
```
*This automatically creates a local database file `apps/api/prisma/dev.db`.*

### Step 3: Seed the Database
Populate the database with rich historical metrics, server setups, slash commands, and realistic logs:
```bash
npm run prisma:seed
```

### Step 4: Launch the Platform
Start both the Express API backend and Next.js frontend concurrently:
```bash
npm run dev
```
*Next.js will start on [http://localhost:3000](http://localhost:3000) and the Express API on [http://localhost:3001](http://localhost:3001).*

---

## 🔑 Administrator Credentials

To enter the dashboard, click **Launch Dashboard** on the landing page and log in with these pre-seeded administrator details:
- **Email**: `mahesh@nebula.sh`
- **Password**: `password123`

---

## 🌟 Interactive "Wow" Features to Explore

When reviewing the application, be sure to experience these premium features:

1. **Interactive Simulation Controller (Bottom of Page)**: Click on the floating control panel at the bottom of the dashboard. Trigger mock slash commands (like `/report database replication lag`) and watch the entire real-time lifecycle unfold in front of you. You will see it flow through signature checks, log in the table, trigger the AI analysis loader, mirror webhooks, update KPI widgets, and tick the traffic charts live!
2. **AI Command Inspector Drawer**: Click on any row in the **Recent Interactions** log table. A diagnostic drawer will slide open from the right, showing the raw command JSON, cryptographic signature verification logs, Gemini AI categories/priority tagging, and Slack/Discord webhook delivery timeline reports.
3. **Web Audio API Sound Engine**: Toggle the speaker icon in the navbar. The application synthesizes subtle, tactile clicks, success chimes, and warning alerts directly in the browser using waves and gains, avoiding laggy media asset loading.
4. **HTML5 Canvas Aurora Background**: The deep space background features floating color gradients and drifting star fields rendering continuously on `requestAnimationFrame` using hardware acceleration.
5. **resilient Client-Side Offline Mode**: If you stop the Express backend and run only the Next.js frontend, the client-side API layer detects the connection failure and seamlessly runs an **offline mock engine**. You can still log in, page through charts, and watch simulated commands inject every 15 seconds!

---

## ⚡ Transitioning to Production (PostgreSQL, Real AI, Real Bot)

To connect Nebula to your production infrastructure, follow these simple configuration steps:

### 1. Database (PostgreSQL)
1. In `apps/api/prisma/schema.prisma`, change the database provider to `postgresql`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Add your database connection string (e.g., Neon Postgres) to `apps/api/.env`:
   ```env
   DATABASE_URL="postgres://user:password@host/dbname?sslmode=require"
   ```
3. Re-run `npm run prisma:migrate` to push the schema.

### 2. Google Gemini AI
Obtain an API key from Google AI Studio and append it to `apps/api/.env`. The AI service will automatically stop using local mocks and make real live cognitive analyses:
```env
GEMINI_API_KEY="your_google_gemini_api_key"
```

### 3. Webhook Mirrors (Slack & Discord)
Add real webhook URLs to `apps/api/.env`. The queue service will begin dispatching actual Block Kit cards and rich embeds to your channels:
```env
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/..."
DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..."
```

### 4. Live Discord Slash Commands Webhook
1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications).
2. Save your bot's **Public Key**, **Client ID**, and **Client Secret** inside `apps/api/.env`.
3. Set your application's **Interactions Endpoint URL** in the Developer Portal to point to your hosted endpoint (e.g., `https://your-api.com/interactions`).
4. Click **Connect Discord** in the Nebula Dashboard to install the bot onto your servers and register the slash commands automatically!
