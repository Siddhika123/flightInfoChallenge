# Flight Info Challenge

Angular app (standalone components, signals, reactive forms) deployed on Firebase Hosting.

1. **Sign in** – the flight form is blocked by a route guard until you authenticate.
2. **Enter flight details** – airline, flight number, arrival date/time, guests, optional comments.
3. **Submit** – POSTs to the challenge endpoint with the required `token` and `candidate` headers, then shows a clear success or failure message.

## Demo credentials

| Email | Password |
|-------|----------|
| `demo@flightinfo.dev` | `Flight2026!` |

## Run locally

```bash
npm install
npm start          # http://localhost:4200
npm test           # unit tests
npm run build      # output: dist/flight-info-challenge/browser
```

## Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase use --add        # pick or create your Firebase project
npm run build
firebase deploy --only hosting
```

`firebase.json` already serves `dist/flight-info-challenge/browser` and rewrites all routes to `index.html` (SPA).

## Request details

`POST https://us-central1-crm-sdk.cloudfunctions.net/flightInfoChallenge`

| Header | Value |
|--------|-------|
| `token` | value from the challenge brief |
| `candidate` | `Siddhika` |

Body (`FlightInfoPayload`): `airline`, `arrivalDate` (`YYYY-MM-DD`), `arrivalTime` (`HH:mm`), `flightNumber`, `numOfGuests` (number), `comments?` (omitted when empty).
The constants live in `src/app/core/flight-api.service.ts`.

## Authentication notes

Auth is a client-side username/password gate (`src/app/core/auth.service.ts`): the password is compared as a salted SHA-256 digest, the session is kept in `sessionStorage`, and `authGuard` redirects unauthenticated users to `/login`. That is enough to gate the UI for this exercise, but it is not a security boundary: a production app should verify credentials server-side (e.g. Firebase Authentication) and swap the implementation behind `AuthService`.

## Structure

```
src/app/
  core/        auth.service, auth.guard, flight-api.service (+ specs)
  login/       sign-in page
  flight-form/ flight details form + success/failure UI
```
