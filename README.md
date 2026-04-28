<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/45adc01c-55c5-45d1-a5ef-01b9e0040dae

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set `VITE_GEMINI_API_KEY` in `.env.local` to your Gemini API key
3. Run the app:
   `npm run dev`

## Full Local Setup (App + Working MySQL DB)

### 1) Requirements

- Node.js 18+ (Node 20 recommended)
- npm (comes with Node)
- MySQL 8.0+ (or MariaDB compatible with used features)

### 2) Install app dependencies

```bash
npm install
```

### 3) Configure environment

Copy `.env.example` to `.env.local` and set values:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
VITE_API_URL=
VITE_USE_MOCKS=true
VITE_PAYMENT_PUBLIC_KEY=your_payment_public_key_here
```

Notes:
- If `VITE_API_URL` is empty and `VITE_USE_MOCKS=true`, the app runs in demo/mock mode.
- The current frontend works out-of-the-box with mocks; MySQL is for your database deliverable/demo and backend integration.

### 4) Create and load the database

From project root, run scripts in this exact order:

```bash
mysql -u root -p < database/01-schema/SafeWayInitialisation.sql
mysql -u root -p safeway < database/02-programmability/FunctionsStoredProceduresViews.sql
mysql -u root -p safeway < database/03-triggers/SafeWayTriggers.sql
mysql -u root -p safeway < database/04-seed/SampleData.sql
mysql -u root -p safeway < database/05-analytics/AdvancedCTEQueriesIndexes.sql
```

PowerShell alternative:

```powershell
Get-Content .\database\01-schema\SafeWayInitialisation.sql | mysql -u root -p
Get-Content .\database\02-programmability\FunctionsStoredProceduresViews.sql | mysql -u root -p safeway
Get-Content .\database\03-triggers\SafeWayTriggers.sql | mysql -u root -p safeway
Get-Content .\database\04-seed\SampleData.sql | mysql -u root -p safeway
Get-Content .\database\05-analytics\AdvancedCTEQueriesIndexes.sql | mysql -u root -p safeway
```

### 5) Verify DB is working

```sql
USE safeway;
SHOW TABLES;
SELECT COUNT(*) AS users_count FROM users;
SELECT COUNT(*) AS incidents_count FROM incidents;
SHOW TRIGGERS;
SHOW FULL TABLES WHERE Table_type = 'VIEW';
```

You should see:
- populated lookup data (`roles`, `incident_types`, `severity_levels`)
- at least two users from seed data
- triggers and views successfully created

### 6) Run the frontend

```bash
npm run dev
```

Then open: `http://localhost:5173`

## Run With Real Backend + MySQL

### 1) Prepare backend environment

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and set:

```env
PORT=4000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=safeway
```

### 2) Start backend

```bash
cd backend
npm run dev
```

Health check:

```bash
curl http://localhost:4000/health
```

### 3) Switch frontend to backend mode

In `.env.local`:

```env
VITE_API_URL=http://localhost:4000
VITE_USE_MOCKS=false
```

Then start frontend (from project root):

```bash
npm run dev
```

### 4) What is now backed by MySQL API

- users list and login source (`GET /users`)
- reports read/create (`GET /reports`, `POST /reports`)
- moderation (`PATCH /reports/:id/moderate`)
- confirmations (`POST /reports/:id/confirm`)
- notifications read (`GET /notifications/:userId`)
- platform income (`GET /platform-income`)

### 7) Default demo login accounts (frontend mock mode)

- Admin: `admin@safeway.ma` / `admin123`
- Premium: `premium@safeway.ma` / `premium123`
- Standard: `user@safeway.ma` / `user123`

### 8) Common issues

- `ERROR 1418` when creating functions: enable binary log trust (MySQL server config) or run with proper function privileges.
- `Unknown database 'safeway'`: run the schema script first (`01-schema`).
- Trigger/procedure errors: check execution order and rerun from step 4.
- Frontend starts but features look offline/demo: that is expected when `VITE_USE_MOCKS=true` and no backend API is configured.

## Database Scripts

Database files are organized under `database/` for clean setup and easier presentation:

- `database/01-schema/SafeWayInitialisation.sql`
- `database/02-programmability/FunctionsStoredProceduresViews.sql`
- `database/03-triggers/SafeWayTriggers.sql`
- `database/04-seed/SampleData.sql`
- `database/05-analytics/AdvancedCTEQueriesIndexes.sql`

Execution order is documented in `database/README.md`.
