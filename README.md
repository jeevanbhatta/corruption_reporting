## Corruption Reporting App

Simple, intuitive web app to submit instances of corruption. Reports are stored locally in a JSON file on the server.

### Prerequisites
- Node.js 18+ and npm

### Setup
```bash
npm install
```

### Run
```bash
npm run dev
# or
npm start
```

App will be available at `http://localhost:3000`.

### Language
- Default language is Nepali (नेपाली). Use the toggle at the top to switch between Nepali and English.

### Storage
- Reports are saved to `data/reports.json`.
- This is a simple file-based store for demo/small deployments.
- Uploaded videos are saved to `uploads/` and served from `/uploads/<filename>`.

### API
- `POST /api/reports` — create a new report
  - Body: `multipart/form-data` (preferred) or `application/json`
  - Fields: `description` (required), `incidentType?`, `date?`, `location?`, `name?`, `contact?`, `video?` (file)
- `GET /api/reports` — list all reports (no auth; disable if needed)
- `GET /api/health` — health check

### Privacy & Safety
- Avoid including highly sensitive personal information.
- Submissions can be anonymous; leave name/contact blank or check "Submit anonymously".
- For production, consider encryption, authentication, and secure hosting.
- Be cautious when uploading videos; they may include identifying audio/visual metadata.

