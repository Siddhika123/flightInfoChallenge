# Flight Info Challenge

Angular app (standalone components, signals, reactive forms) deployed on Firebase Hosting.

1. **Sign in with Google** – the flight form is blocked by a route guard until you authenticate.
2. **Enter flight details** – airline, flight number, arrival date/time, guests, optional comments.
3. **Submit** – POSTs to the challenge endpoint with the required `token` and `candidate` headers, then shows a clear success or failure message.

## Authentication (Google + GitHub + email/password + phone via Firebase Auth)

Users sign in with **Google**, **GitHub**, **email + password** (with a "Create one" option) or **phone** (SMS code). `authGuard` waits for Firebase to restore the session and redirects anonymous users to `/login`, so the form is unreachable without a successful sign-in. Any Google account can sign in. For the email/password path, create a reviewer account (see below) and share its credentials.

### One-time Firebase setup
1. [Firebase console](https://console.firebase.google.com) → create/select a project.
2. **Build → Authentication → Get started → Sign-in method**: enable **Google**, **GitHub**, **Email/Password** and **Phone**.
   For GitHub: create an OAuth App at <https://github.com/settings/developers> with callback URL `https://<authDomain>/__/auth/handler` (shown in the Firebase GitHub provider panel), then paste its Client ID and Client secret into Firebase.
   For phone, add a *Phone numbers for testing* entry (e.g. `+1 650-555-1234` / code `123456`) so reviewers can sign in without a real SMS; real SMS may require the Blaze plan.
   Then **Users → Add user** to create the reviewer account and list it under *Demo credentials* below.
3. **Project settings → Your apps → Add web app**, then copy the config into `src/app/core/firebase.config.ts`.
4. **Authentication → Settings → Authorized domains**: `localhost` and `<project-id>.web.app` are there by default; add any custom domain.

## Demo credentials

_Add the reviewer email/password here after creating the user in Firebase._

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

## Structure

```
src/app/
  core/        auth.service (Firebase), firebase.config, auth.guard, flight-api.service (+ specs)
  login/       sign-in page
  flight-form/ flight details form + success/failure UI
```
