# JobMarket Analytics (MERN)

Job Market Analysis Dashboard — cities, skills, remote vs office, salary by experience, monthly trend,
job roles analysis and detailed insights. MongoDB + Express + React (Vite) + Node.

## Setup
Requirements: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

### 1. Backend
    cd server
    npm install
    # edit .env if needed (MONGO_URI)
    npm run dev          # http://localhost:5000
The first start auto-seeds the database (28,750 jobs + analytics data).
To reset data any time: `npm run seed`.

### 2. Frontend
    cd client
    npm install
    npm run dev          # http://localhost:5173

## .env files
server/.env  -> PORT, MONGO_URI, CLIENT_URL
client/.env  -> VITE_API_URL (backend API base URL)

## Pages
/ Dashboard · /cities · /skills · /salary (Job Roles Analysis) · /reports (Detailed Insights) ·
/settings · /jobs (search results)

## API
GET /api/analytics/{summary,cities,skills,skill-demand,remote,salary,trend,skill-trend,roles,categories,insights}
GET /api/jobs?q=&city=&skill=&page= · POST /api/subscribe

## Notes
- Sidebar "Explore Jobs" button on the dashboard is intentionally non-clickable.
- Data is demo/seed data. To use real data (Kaggle CSV or API, follow the site's ToS), import into the `jobs` collection
  with fields: title, company, city, skills[], primarySkill, remote, experience, salaryLPA, postedAt.
