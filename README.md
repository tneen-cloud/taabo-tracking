# Taabo Cargo

Multi-package tracking and logistics app for **Taabo Cargo**. Track air and sea shipments, organize packages into groups, add notes, and export to CSV. Install as a PWA for a native-like experience.

## Features

- **Track packages** — Paste one or more tracking numbers and track air or sea shipments
- **Groups** — Organize shipments into custom groups
- **Notes** — Add notes to any package
- **Export** — Export selected packages or groups to CSV
- **Search** — Filter by tracking number, recipient, or notes
- **PWA** — Install on your device; works offline with caching and uses the Taabo Cargo logo as the app icon
- **Data** — All packages, groups, and notes are stored in MySQL and loaded when you open Track, Packages, or Groups. The app does not use localStorage.
- **Login** — Sessions last until you log out (long-lived); your credentials are not deleted. Tracked packages are saved to your account and shown on the Tracked packages page.

## Run locally

**Prerequisites:** Node.js 18+, MySQL (user `root`, password `root` by default)

1. Install dependencies:
   ```bash
   npm install
   ```
2. **Set up the database** (creates `taabo_cargo` and tables):
   ```bash
   npm run db:init
   ```
3. Run the app:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000)

To use different MySQL host/user/password, set `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, and optionally `MYSQL_DATABASE` (default `taabo_cargo`) before running `db:init` and the app.

## Build

```bash
npm run build
npm start
```

## Tech

- **Next.js 15** (App Router)
- **React 19**
- **Tailwind CSS**
- **Motion** for animations

---

**Taabo Cargo** — Global Logistics
