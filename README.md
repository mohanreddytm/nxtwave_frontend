# Go Business — Referral Dashboard

A responsive referral management web application built with React + Vite.

## Features

- **Authentication** — JWT-based login via API; token stored in `jwt_token` cookie
- **Protected routes** — unauthenticated users redirected to `/login`
- **Dashboard** — overview metrics, service summary, share referral panel, sortable/searchable referrals table
- **Pagination** — client-side, 10 rows per page with Previous / Next / numbered pages
- **Referral detail** — deep-link to `/referral/:id`, fetched via `?id=` param
- **404 page** — accessible without a token

## Tech Stack

- React 18 + Vite
- React Router DOM v6
- js-cookie

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Test Credentials

Email:    admin@example.com
Password: admin123

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── App.jsx                     # BrowserRouter + Routes + ProtectedRoute
├── main.jsx                    # Entry point
├── index.css                   # Global styles
├── components/
│   └── Navbar.jsx              # Sticky top nav with Log out
└── pages/
    ├── LoginPage.jsx           # /login
    ├── DashboardPage.jsx       # / - metrics, table, pagination
    ├── ReferralDetailPage.jsx  # /referral/:id
    └── NotFoundPage.jsx        # * - 404
```

## API Endpoints

| Purpose         | Request                              |
|-----------------|--------------------------------------|
| Sign in         | POST /api/auth/signin                |
| All referrals   | GET /api/referrals                   |
| Search          | GET /api/referrals?search=query      |
| Sort            | GET /api/referrals?sort=asc|desc     |
| Single referral | GET /api/referrals?id=<id>           |

All referral requests include: Authorization: Bearer <jwt_token>
