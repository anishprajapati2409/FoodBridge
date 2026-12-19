<<<<<<< HEAD
# 🌿 FoodBridge

A food donation and redistribution platform. Donors (restaurants, hotels, hostels, event organisers, individuals) list surplus food, and NGOs / volunteers request and collect it before it goes to waste.

Built with the **MERN** stack (MongoDB, Express, React + Vite, Node) for a Software Developer Intern assessment.

> **Demo mode:** there is **no real login**. You pick a role on a "Choose role" screen. This is clearly labelled in the UI and is **not secure authentication**. NGOs are **not verified**. See [Limitations](#limitations) and [Future scope](#future-scope).

---

## Problem statement
Roughly one third of food produced for people is lost or wasted (FAO), yet many people go hungry. Surplus food spoils within hours, and donors and NGOs have no quick way to coordinate. FoodBridge gives them one place to list food with an expiry time, request exact quantities, accept or reject requests, and confirm collection.

## Features
- Responsive landing page (problem, solution, how it works, benefits, call to action, footer)
- Demo role selection (Donor, Receiver/NGO, Volunteer, Admin)
- Donor dashboard: total / available / requested / completed counts, **calculated from MongoDB**
- Create, edit, delete donations (food name, category, quantity, unit, prepared time, best-before, pickup address, contact, description)
- Browse donations with search and category / status filters
- Request a quantity with a message; donor accepts or rejects
- Both sides confirm collection, then status becomes **Completed**
- Blocks: quantity above what is available, duplicate active requests, expired donations, invalid dates, invalid status transitions
- Loading, empty, success and error states on every page; sidebar on desktop, bottom navigation on mobile
- Admin overview with live statistics and tables of all donations and requests

## User roles
| Role | What they can do |
|---|---|
| Donor | Create / edit / delete own donations, see incoming requests, accept / reject, confirm handover |
| Receiver / NGO | Browse, search, filter, request, cancel a pending request, confirm collection |
| Volunteer | Same workflow as Receiver in this MVP |
| Admin | Read-only monitoring of all donations and requests |

## Technology stack
- **Frontend:** React 18, Vite, React Router, Axios, Lucide icons, plain CSS (CSS variables, no framework)
- **Backend:** Node.js, Express 4, Mongoose 9, dotenv, cors
- **Database:** MongoDB (local or Atlas)
- **API style:** REST + JSON, JavaScript (no TypeScript)

## Architecture
```
React (Vite) client ──Axios──▶ Express REST API ──Mongoose──▶ MongoDB
   localhost:5173               localhost:5000
```
- The browser never sees `MONGODB_URI`. Only the server reads it from `server/.env`.
- In development Vite proxies `/api` to the Express server, so no CORS setup is needed in the browser.
- Request flow on the server: `route → identify (demo user) → requireRole → validateId → controller → model`. All errors go to one central error middleware.

### Database models
**Donation:** `donorId, donorName, foodName, category, totalQuantity, availableQuantity, unit, preparedAt, bestBefore, pickupAddress, donorContact, description, status, createdAt, updatedAt`
Indexes: `{status, bestBefore}`, `{category}`, `{createdAt}`, `{donorId}`.

**Request:** `donation (ref), receiverId, receiverName, requestedQuantity, message, status, donorConfirmed, receiverConfirmed, respondedAt, completedAt, createdAt, updatedAt`
Index: **partial unique** `{donation, receiverId}` for Pending / Accepted / Collected requests (one active request per receiver per donation).

### Status rules
- **Request:** `Pending → Accepted | Rejected | Cancelled`, `Accepted → Collected → Completed`
  (receiver confirms → *Collected*; once the donor also confirms → *Completed*)
- **Donation:** `Available → Requested → Accepted → Completed`, and `Available / Requested → Expired` when best-before passes.
  The donation status is recalculated from its requests and remaining quantity (`services/donationService.js`).
- A donation becomes **Completed** when all its quantity has been given away and the requests are completed. A donation with leftover quantity stays open for other receivers.

### Race conditions
Accepting a request is done in two **atomic** MongoDB operations (`findOneAndUpdate`): (1) claim the request only if it is still `Pending`, (2) subtract the quantity only if `availableQuantity >= requested`. Two donors' clicks (or two tabs) can never allocate more than is available. If step 2 fails, step 1 is undone. Transactions were not used so the project also works on simple setups.
Limitation: the "undo" is a second write, so a server crash between the two writes could leave a request `Accepted` without the quantity subtracted. A transaction would remove this gap (future work).

## Folder structure
```
FoodBridge/
├── client/
│   ├── index.html, vite.config.js, package.json, .env.example
│   └── src/
│       ├── assets/        (empty; the UI uses emoji + Lucide icons)
│       ├── components/    Layout, DonationCard, RequestItem, StatusBadge, StatCard, Alert, Loader, EmptyState, RequireRole
│       ├── context/       DemoUserContext (demo identity in localStorage)
│       ├── hooks/         useFetch, useAction, useDebounce
│       ├── pages/         Landing, RoleSelect, DonorDashboard, DonationForm, MyDonations,
│       │                  AvailableDonations, DonationDetails, MyRequests, AdminOverview
│       ├── services/      api.js (Axios instance + API functions)
│       └── utils/         format.js
└── server/
    ├── config/db.js
    ├── models/            Donation.js, Request.js
    ├── controllers/       donationController, requestController, statsController
    ├── routes/            donationRoutes, requestRoutes, statsRoutes
    ├── middleware/        demoUser, validateId, errorHandler
    ├── services/          donationService (expiry + status sync)
    ├── utils/             AppError, asyncHandler, response, validators, constants
    ├── server.js, package.json, .env.example
```

## Setup

**Prerequisites:** Node.js 20.19+ and npm, plus MongoDB Community Server running locally or a MongoDB Atlas URI.

### Quick start (local MongoDB)
From the project root:
```bash
npm install
npm run setup
```
If `server/.env` does not exist, copy `server/.env.example` to `server/.env`. Start MongoDB, then run:
```bash
npm run dev
```
Open http://localhost:5173. The API is at http://localhost:5000 and its health check is http://localhost:5000/api/health. Donation and request data is saved in the persistent `foodbridge` MongoDB database.

### Use MongoDB Atlas instead
Create an Atlas cluster, add a database user, allow your IP in Network Access, and replace `MONGODB_URI` in `server/.env` with the Atlas URI (include `/foodbridge` before `?` to name the database).

### Environment variables
| File | Variable | Meaning |
|---|---|---|
| `server/.env` | `MONGODB_URI` | Local or Atlas connection string (**secret, never commit**) |
| `server/.env` | `PORT` | API port (default 5000) |
| `server/.env` | `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS |
| `client/.env` | `VITE_API_URL` | Optional API URL for production builds (leave empty in dev) |

Only `.env.example` files are committed. `.env` is in `.gitignore`.

### Run commands
| Where | Command | Purpose |
|---|---|---|
| root | `npm run dev` | start API and frontend together |
| root | `npm run build` | build the client |
| server | `npm run dev` | start API with auto-restart (nodemon) |
| server | `npm start` | start API |
| client | `npm run dev` | start Vite dev server |
| client | `npm run build` | production build into `client/dist` |

## API endpoints
All endpoints except `/api/health` need the demo headers `x-demo-user-id`, `x-demo-user-name`, `x-demo-role` (the React app sends them). Responses look like `{ "success": true, "message": "...", "data": ... }`; errors look like `{ "success": false, "message": "...", "errors": { field: "..." } }`.

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/api/health` | any | server + DB status |
| POST | `/api/donations` | donor | create donation |
| GET | `/api/donations?search=&category=&status=` | any | list (`status=open` = still requestable) |
| GET | `/api/donations/mine` | donor | my donations |
| GET | `/api/donations/:id` | any | details (+ requests for owner, own request for receiver) |
| PUT | `/api/donations/:id` | donor (owner) | edit (blocked if active requests) |
| DELETE | `/api/donations/:id` | donor (owner) | delete (blocked if active / completed requests) |
| POST | `/api/donations/:id/requests` | receiver, volunteer | create request |
| GET | `/api/donations/:id/requests` | owner, admin | requests of a donation |
| GET | `/api/requests/mine` | receiver, volunteer | my requests |
| GET | `/api/requests/incoming` | donor | requests on my donations |
| GET | `/api/requests` | admin | all requests |
| PATCH | `/api/requests/:id/accept` | donor (owner) | accept (atomic) |
| PATCH | `/api/requests/:id/reject` | donor (owner) | reject |
| PATCH | `/api/requests/:id/cancel` | receiver (owner) | cancel a pending request |
| PATCH | `/api/requests/:id/confirm` | donor / receiver of the request | confirm collection |
| GET | `/api/stats/donor` | donor | dashboard counts from DB |
| GET | `/api/stats/admin` | admin | admin counts from DB |

HTTP codes used: 200, 201, 400 (validation / bad ID), 401 (no demo identity), 403 (wrong role / not owner), 404, 409 (conflict: duplicate, invalid transition, quantity), 503 (database unavailable), 500.

## Screenshots / demo instructions
Add your own screenshots to a `docs/` folder after running the app, then link them here.
Quick demo (use **two browser windows**, one normal and one private, because the demo identity is stored per browser):
1. Window A: *Donor* → **Add donation** (for example 10 plates, best before in 6 hours).
2. Window B: *Receiver* → open the donation → request 4 plates.
3. Window A: **Dashboard** → Accept the request.
4. Window B: **My requests** → *Confirm collection*. Window A: open the donation → *Confirm handover*. Status becomes **Completed**.
5. Use *Switch role* → *Admin* to see the overview.

## Testing
See [`TESTING.md`](./TESTING.md) for the manual checklist and a results table to fill in.
Run the manual checklist in [`TESTING.md`](./TESTING.md) to verify the database-backed workflows in your environment.

## Code0 experience
See [`CODE0_LOG.md`](./CODE0_LOG.md). It is a template: fill it in **only** with what you really did with the Code0 extension.

## Limitations
- Demo role selector, **not real authentication**. Anyone can fake the headers. Ownership checks use the demo ID.
- NGOs and donors are **not verified**.
- Quantities are whole numbers only.
- Expiry is applied when data is read (no background job).
- No image upload, maps, notifications or pagination (lists show the latest 100).
- Accept uses two atomic operations rather than a transaction (see Race conditions).
- No committed automated test suite; see [`TESTING.md`](./TESTING.md) for the latest verification results and remaining manual checks.

## Future scope
JWT login with passwords, email verification and NGO verification (documents / admin approval), notifications (email / SMS / WhatsApp), map and distance-based search, photo upload, ratings, pagination, background expiry job, MongoDB transactions, automated tests (Jest + Supertest, Playwright), deployment (Render / Vercel).
=======
# FoodBridge
FoodBridge is a MERN weFoodBridge is a food donation and redistribution platform built with MongoDB Atlas, Express.js, React (Vite) and Node.js. Donors such as restaurants, hotels, hostels and individuals list surplus food with quantity, best-before time and pickup details. NGOs and volunteers browse, search and filter the listings, then request the quantity they can collect. The donor accepts or rejects each request, and both sides confirm the pickup so the donation is marked Completed.

The app blocks invalid input, requests above the available quantity, duplicate active requests and expired food. Accepting a request uses atomic database updates, so two requests cannot take the same quantity. Dashboard numbers are calculated from the database. Roles are chosen through a labelled demo selector, not real login, and NGOs are not verified. Real authentication is listed as future scope.

Tech stack (one line):
React, Vite, React Router, Axios, plain CSS · Node.js, Express, Mongoose · MongoDB Atlas · REST APIsb app that connects food donors with NGOs and volunteers to reduce food waste.
>>>>>>> f74f032e616f0a14fea728ee1afbdbaabdeb0eae
