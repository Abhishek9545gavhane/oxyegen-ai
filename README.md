# Oxyegen AI — Startup Website

A dark, responsive AI-company website with services, approach, careers and contact sections, plus a working open-application form.

## Stack
- Frontend: React + Vite + CSS + Lucide icons
- Backend: FastAPI + SQLite
- Resume uploads: local storage in development (PDF, DOC, DOCX; 5 MB maximum)

## Run locally (Windows PowerShell)

### 1. Backend
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload --port 8000
```
If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in that terminal and activate again.

### 2. Frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

The frontend sends applications to `http://localhost:8000/api/applications`. For a deployed API, create `frontend/.env`:
```env
VITE_API_URL=https://your-api-domain.example
```
Then rebuild with `npm run build`.

## API
- `GET /api/health` — health check
- `POST /api/applications` — multipart form fields: `name`, `email`, `phone`, `role`, `message`, optional `resume`

Application records are stored in `backend/applications.db`. Uploaded files are stored in `backend/uploads/`. These are development defaults, not a production storage strategy.

## Before public launch
1. Replace SQLite/local uploads with managed PostgreSQL and private S3 storage.
2. Add authentication for an admin application-review dashboard.
3. Add email notifications via AWS SES or another transactional provider; verify the sender domain and configure SPF/DKIM/DMARC.
4. Add CAPTCHA or equivalent bot protection, rate limiting, file malware scanning, retention rules and a privacy policy.
5. Set `CORS_ORIGINS` to your exact production frontend origin. Never use `*` for a production application endpoint.
6. Configure HTTPS, secrets management, backups and monitoring.
7. Add real LinkedIn/GitHub URLs before publishing; the current footer icons are visual placeholders.

## Brand details
Company name: **Oxyegen AI**  
Contact email: **gavhaneabhi9545@gmail.com**  
Domain: not selected.

This is an original design inspired by the reference site's careers workflow, not a copy of its brand assets or code.
