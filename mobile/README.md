# YANGA ASSET Mobile

The Expo mobile app for the YANGA ASSET campus system. The first screen is a branded sign-in design using the school seal, ASSET mark, campus photography, navy-and-gold colors, and Plus Jakarta Sans from the frontend.

## Get started

Install dependencies and start the Expo development server from this directory:

```powershell
npm install
npx expo start
```

For a physical Android phone, install Expo Go and scan the QR code while the phone and computer are connected to the same Wi-Fi. If the local network blocks the connection, use the configured ngrok tunnel:

```powershell
npx expo start --tunnel ngrok -c
```

## Connect to the backend

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_BASE_URL` to the reachable API base URL, including `/api/v1`. Use the deployed backend URL or your computer's LAN IP when testing on a phone; `localhost` on the phone points to the phone itself. Do not include credentials in this public Expo variable.

Restart Expo after changing `.env`:

```powershell
npx expo start --tunnel ngrok -c
```

Sign in with a verified `BORROWER` account. The mobile app supports requester identity, borrowing requests, request tracking, replies to information requests, cancellation, return requests, issuance review and acknowledgment, notifications, and activity history. A GSO identity verification is required before creating a borrowing request. The remaining request types and password recovery still need mobile-specific forms and flows; use the web portal for those.
