# Orbit (MERN + TypeScript + Tailwind)

Orbit is split into a Vite/React client and an Express/Mongoose API. The client now uses the real API only; there is no demo mode or mock-data fallback.

## Requirements
- Node.js 20 or newer
- npm
- MongoDB local instance or MongoDB Atlas connection string

## Configure the backend
Open PowerShell in the project folder:

```powershell
cd server
Copy-Item .env.example .env
```

Edit `server/.env` and set:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
JWT_SECRET=<a-random-secret-at-least-32-characters-long>
PORT=5000
CLIENT_URL=http://localhost:5173
```

Keep the `.env` file private and do not commit it. In MongoDB Atlas, add your current public IP to Network Access and ensure the database user/password are correct.

Install and start the API:

```powershell
npm install
npm run dev
```

The API connects to MongoDB before opening the HTTP port. Check `http://localhost:5000/api/health`; the response should include `"ok": true` and `"db": true`.

## Start the frontend
Open a second PowerShell window:

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000`.

## Authentication notes
- Signup requires a valid email and a password of at least 8 characters.
- Passwords are stored as bcrypt hashes; plaintext passwords are never stored.
- JWT sessions expire after 7 days.
- On app startup, the client validates the stored token against `/api/auth/me`.
- Old demo-mode tokens and demo user records in local browser storage are discarded automatically.

## Troubleshooting
- If the API does not start, check the backend terminal for MongoDB connection errors and verify `MONGO_URI`.
- If Atlas rejects the connection, check the database username/password and Atlas Network Access IP allowlist.
- If the client reports it cannot reach the server, ensure the API is running on port 5000.
- If signup/login returns an error, read the message displayed by the form and the backend terminal log.
- `JWT_SECRET` must be at least 32 characters. Restart the backend after changing `.env`.

## Current scope
Authentication, calendar creation/management, event creation/listing, discovery categories/calendars, and calendar people/follow endpoints are connected to MongoDB. Ticketing, payment, image uploads, email verification, password reset, and placeholder workspace tabs are not implemented yet.

## Phase 3
Free public upcoming events support registration, cancellation before start, organizer approval, attendee lists and manual ticket-code check-in. Pending requests reserve seats. MongoDB Atlas replica-set transactions serialize capacity changes; standalone MongoDB is not supported for these operations. QR scanning and paid tickets are not implemented. Copy your existing server/.env into the extracted project. Test with two separate accounts, including a capacity-one event, duplicate registration, unauthorized attendee access and repeated check-in.

## Phase 4.1
Install client dependencies again. Confirmed tickets display locally generated QR codes and a PNG download. Organizers can scan a QR to fill the existing check-in form, then explicitly submit. Camera access requires permission and localhost or HTTPS; manual entry remains available. CSV export uses the existing organizer-only attendee response and escapes spreadsheet formulas. No payment, email, or cloud credentials are needed. Phase 4.2/4.3 are not implemented.
