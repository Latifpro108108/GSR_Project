# GSR Hydration Web App

React dashboard for live hydration data from Firebase Realtime Database.

## 1) Setup

1. Copy `.env.example` to `.env`.
2. Fill Firebase values from your Firebase project.
3. Run:
   - `npm install`
   - `npm run dev`

## 2) Firebase Realtime Database shape

Write data to:

- `hydrationReadings/{autoKey}`

Each item:

```json
{
  "hydrationIndex": 58,
  "contact": true,
  "conductance": 8.2,
  "timestamp": 1770000000000
}
```

## 3) Secure Realtime Database rules

Rules file is in `database.rules.json`.

- Read: authenticated users only (web uses anonymous sign-in).
- Write: only `device-writer@latinum.com`.
- Validation: enforces schema and value ranges for each reading.

Deploy rules:

1. Install Firebase CLI: `npm i -g firebase-tools`
2. Login: `firebase login`
3. In your Firebase project folder:
   - `firebase init database` (select your project, choose `database.rules.json`)
   - `firebase deploy --only database`

## 4) ESP -> Firebase

Use `sketch_apr19a/firebase_sender_example.ino` as the sender template.
Replace demo hydration value with your real reading from `gsr_sensor.ino`.

## 5) Included pages

- Dashboard
- Historical Trends
- Recommendations
- Before / After
- Profile
- Live Sync
