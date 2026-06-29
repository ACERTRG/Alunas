# ALUNAS

Vercel-ready shift management dashboards for a Subway-style franchise business. The app is intentionally frontend-heavy, stores data in `localStorage`, and keeps the data access layer small so it can later be replaced with API or database calls.

## File Structure

```text
alunas/
  app/
    employee/page.tsx
    manager/page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    AppShell.tsx
    EmployeeDashboard.tsx
    ManagerDashboard.tsx
  lib/
    calculations.ts
    sample-data.ts
    storage.ts
    types.ts
  next.config.mjs
  package.json
  tsconfig.json
```

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Check

```bash
npm run build
npm start
```

## Deploy On Vercel

1. Push this folder to a Git repository.
2. In Vercel, choose **Add New Project** and import the repository.
3. Use the default Next.js settings.
4. Deploy.

No environment variables or backend services are required.
