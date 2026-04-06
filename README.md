# ePREMA RPH Backend (Gemini Proxy)

## 1) Setup
```powershell
cd C:\Users\user\Documents\Codex\eprema-rph-backend
npm install
Copy-Item .env.example .env
```

Edit `.env`:
- `GEMINI_API_KEY` = API key baru
- `APP_TOKEN` = token rahsia bebas

## 2) Run
```powershell
npm start
```
Health check:
- `http://localhost:8787/health`

## 3) API
POST `/generate-rph`
Headers:
- `Authorization: Bearer <APP_TOKEN>`
- `Content-Type: application/json`

Body JSON:
```json
{
  "prompt": "Arahan RPH...",
  "images": [
    { "mimeType": "image/jpeg", "data": "<base64>" }
  ]
}
```

Response:
```json
{
  "text": "output RPH dari Gemini"
}
```

## 4) Deploy
Deploy folder ini ke Render/Railway/VPS dan set env vars yang sama.
Kemudian extension call URL backend, bukan terus Gemini.
