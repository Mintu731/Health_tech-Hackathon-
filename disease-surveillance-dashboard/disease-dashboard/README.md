# Disease Surveillance Dashboard — Frontend

A modern analytics dashboard for the Disease Surveillance System API.

## Tech Stack
- **React 18** + Vite
- **Tailwind CSS** (glassmorphism, dark/light mode)
- **Recharts** (Line, Bar, Pie charts)
- **Axios** (API integration)
- **React Router v6**
- **Lucide React** (icons)
- **Google Fonts** — Syne + DM Sans + JetBrains Mono

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Start your Spring Boot backend
Make sure the backend is running at `http://localhost:8080`

### 3. Start the frontend dev server
```bash
npm run dev
```

The app runs at: `http://localhost:5173`

> The Vite dev server proxies `/api/*` → `http://localhost:8080/*` automatically — no CORS issues.

---

## Pages

| Route          | Page          | Description                            |
|----------------|---------------|----------------------------------------|
| `/`            | Dashboard     | Stats cards, charts, alerts, patients  |
| `/trends`      | Trends        | Disease trend analysis with filters    |
| `/alerts`      | Alerts        | Alert cards grouped by severity level  |
| `/upload`      | Upload CSV    | Drag-and-drop CSV upload               |
| `/add-patient` | Add Patient   | Manual patient entry form              |

---

## API Integration

All API calls are in `src/services/api.js` and proxy to `http://localhost:8080`.

| Function          | Endpoint              |
|-------------------|-----------------------|
| `getPatients()`   | GET /patients         |
| `getPatientStats()` | GET /patients/stats |
| `addPatient()`    | POST /patients        |
| `uploadCsv()`     | POST /csv/upload      |
| `getTrends()`     | GET /trend/diseases   |
| `getHighAlerts()` | GET /alerts/high      |
| `getAllAlerts()`  | GET /alerts/all       |

---

## Build for Production
```bash
npm run build
```

Output in `dist/` folder — serve with any static host or Nginx.

---

## Features
- ✅ Dark / Light mode toggle
- ✅ Responsive layout (sidebar + main)
- ✅ Glassmorphism + animated cards
- ✅ Disease trend line charts
- ✅ Region bar charts
- ✅ Disease distribution pie chart
- ✅ Growth rate horizontal bar chart
- ✅ Alert severity filtering
- ✅ Equipment recommendation display
- ✅ Drag-and-drop CSV upload with result summary
- ✅ Patient add form with validation
- ✅ Real-time API integration
