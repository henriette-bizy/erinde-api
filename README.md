# e-RINDE API

REST API backend for the Early Health Risk Awareness System (e-RINDE).

**Stack:** Node.js · Express · TypeScript · Prisma · PostgreSQL (Neon)

---

## API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/health` | None | Health check |
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Login, get JWT |
| GET | `/api/auth/me` | Bearer | Get current user |
| PATCH | `/api/auth/me` | Bearer | Update profile |
| DELETE | `/api/auth/me` | Bearer | Delete account |
| POST | `/api/assessments` | Bearer | Save assessment |
| GET | `/api/assessments` | Bearer | List my assessments |
| GET | `/api/assessments/:id` | Bearer | Get one assessment |

---

## Local Development Setup

### Step 1 — Clone and install
```bash
cd erinde-api
npm install
```

### Step 2 — Set up Neon PostgreSQL (free)

1. Go to **https://neon.tech** and sign up for a free account
2. Click **"New Project"** → give it a name (e.g. `erinde`)
3. Select a region close to you (e.g. `AWS / eu-west-1`)
4. Once created, click **"Connection string"** → copy the string that looks like:
   ```
   postgresql://username:password@ep-xxx.eu-west-1.aws.neon.tech/neondb?sslmode=require
   ```

### Step 3 — Create your .env file
```bash
cp .env.example .env
```
Edit `.env` and paste your Neon connection string:
```env
DATABASE_URL="postgresql://username:password@ep-xxx.neon.tech/neondb?sslmode=require"
JWT_SECRET="pick_any_long_random_string_here_at_least_32_chars"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

### Step 4 — Push database schema to Neon
```bash
npm run db:generate
npm run db:push
```
You should see: `Your database is now in sync with your Prisma schema.`

### Step 5 — Run the dev server
```bash
npm run dev
```
Open **http://localhost:4000/health** — you should see:
```json
{ "status": "ok", "service": "erinde-api" }
```

---

## Connecting the Frontend

In your `erinde/` Next.js project, create a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```
Now the frontend will use the real backend instead of localStorage.

---

## Deploying to Render (Free Hosting)

### Step 1 — Push erinde-api to GitHub
Create a **separate GitHub repository** named `erinde-api` and push:
```bash
git init
git add .
git commit -m "initial backend"
git remote add origin https://github.com/YOUR_USERNAME/erinde-api.git
git push -u origin main
```

### Step 2 — Deploy on Render
1. Go to **https://render.com** and sign up (free)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account and select the `erinde-api` repo
4. Fill in the settings:
   - **Name:** `erinde-api`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run db:generate && npm run build`
   - **Start Command:** `npm run db:migrate && npm start`
5. Click **"Advanced"** → **"Add Environment Variable"** and add:
   - `DATABASE_URL` → your Neon connection string
   - `JWT_SECRET` → your secret string
   - `FRONTEND_URL` → your Vercel frontend URL (e.g. `https://erinde.vercel.app`)
   - `NODE_ENV` → `production`
6. Click **"Create Web Service"**
7. Wait ~3 minutes for deployment. Your API URL will be:
   `https://erinde-api.onrender.com`

### Step 3 — Update the frontend environment on Vercel
1. Go to your Vercel project → **Settings** → **Environment Variables**
2. Add: `NEXT_PUBLIC_API_URL` = `https://erinde-api.onrender.com`
3. **Redeploy** the frontend (Settings → Deployments → Redeploy)

### Step 4 — Test it's working
Visit: `https://erinde-api.onrender.com/health`
You should see: `{ "status": "ok", "service": "erinde-api" }`

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `DATABASE_URL` error | Make sure Neon connection string has `?sslmode=require` at the end |
| Render build fails | Check that `npm run build` works locally first (`tsc`) |
| CORS errors in browser | Set `FRONTEND_URL` in Render env vars to your exact Vercel URL |
| 401 errors | Token may be expired — log out and log back in |
