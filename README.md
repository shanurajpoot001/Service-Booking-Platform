## Service Booking / Scheduling Platform (React Native + Expo)

This repository contains a **mobile scheduling app** where users can view service providers, pick time slots, and book/cancel appointments.

### Project structure

- `frontend/` — Expo React Native mobile application (AsyncStorage persistence)
- `backend/` — Optional Node.js + Express + MongoDB API (JWT auth)

### Features (Part II requirements)

- Register / Login / Logout (local persistence)
- Provider list (name, image, category) + provider details
- Book appointment by choosing an available time slot
- View booked appointments
- Cancel appointment
- Duplicate booking prevention (same provider + date + slot)
- Provider search + category filter (UI enhancement)
- Booking for the next 7 days (not only today)

### Tech stack

- React Native (Expo)
- React Navigation
- AsyncStorage
- (Bonus) Node.js, Express, MongoDB, JWT

### Assumptions

- Frontend currently runs in **offline mode using AsyncStorage** by default.
- (Bonus) Backend APIs are provided in `backend/` if you want to replace AsyncStorage with API calls.

### Run (Frontend)

```bash
cd frontend
npm install
npx expo start -c --port 8082
```

If port `8081` is free on your system, you can omit `--port 8082`.

### Run (Backend - Optional)

Requires MongoDB running locally or a MongoDB Atlas URI.

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### APK build instructions (for submission)

If Expo Go is not available or not compatible, you can generate an **APK** using EAS Build.

```bash
cd frontend
npm install
npm i -g eas-cli
eas login
eas build -p android --profile preview
```

EAS will provide a download link for the APK. Install it on the Android device for testing.

