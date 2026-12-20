# IMovies — Movie Ticket Booking Made Simple

A full-stack, premium dark-themed movie ticket booking platform built with **React (Vite)**, **Tailwind CSS v4**, **Framer Motion**, **Node.js**, **Express.js**, and **MongoDB**.

---

## Features Implemented

- **Homepage Showcase**: Floating pill navigation, cinematic hero banner with vertical thumbnail switcher, live movie search with instant results, city selector, dual movie info + quick ticket bento cards, trending/now showing/upcoming/recommended rails, popular theatres, copyable promo coupons, testimonials, and newsletter subscription.
- **Movies Catalog & Detail Pages**: Search and multi-filter by genre, language, IMDb rating, release status, and sort order. Each movie page includes trailer modal, cast & crew, wishlist toggle, inline date/theatre/showtime picker, live seat map, and verified audience ratings & reviews.
- **Interactive Booking & Concurrency Protection**: Curved-screen multi-tier seat selection (`Standard`, `Premium`, `VIP Recliner`) backed by MongoDB **atomic conditional seat locking** and a unique `{ showId, seatId }` index to prevent double bookings. Seats hold for 10 minutes during checkout.
- **Checkout & Razorpay Test Mode**: Full price breakdown (tickets, convenience fee, GST, discount coupons), payment method selector, HMAC-SHA256 verification when live Razorpay test credentials are configured, and a clearly labeled simulated test-mode checkout fallback when keys are unset.
- **Digital QR Ticket**: Scannable QR code (`qrcode.react`), booking ID, print/download PDF support, and one-click **WhatsApp sharing**.
- **User Auth & Dashboard**: JWT authentication, salted `bcryptjs` password hashing, registration, login/logout, forgot/reset password flow, profile management, wishlist, notification center, upcoming/past bookings, and booking cancellation with automatic seat release.
- **Admin Studio Bento Dashboard**: Dark + vivid orange bento analytics overview with calendar & circular show occupancy gauges, interactive live orange seat map, layered Income bar chart (`Recharts`), Viewers sparkline, Customers-by-time heatmap, Customer Satisfaction segmented arc gauge, and full CRUD for **Movies** (including poster & banner uploads via `multer`), **Theatres**, **Shows**, **Bookings**, **Users**, **Payments**, and **Coupons**.
- **Info Pages**: About Us, Contact Us (persisted to MongoDB), FAQ accordion, Privacy Policy, and Terms & Conditions.

---

## Project Structure

```
IMovies/
├── .env.example              # Root server env reference
├── package.json              # Convenience scripts
├── server/
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # Auth, Movies, Theatres, Shows, Bookings, Payments, Reviews, Coupons, Admin, Misc
│   ├── middleware/           # JWT auth, admin guard, multer uploads, centralized error handler
│   ├── models/               # 11 Mongoose collections with indexes & validations
│   ├── routes/               # Express REST API routes
│   ├── utils/                # Token generator, SMTP email wrapper, atomic seat helpers
│   ├── seed.js               # Idempotent rich sample dataset
│   └── server.js             # Express entry point
└── client/
    ├── public/images/        # Local cinematic posters, hero banners & theatre visuals
    └── src/
        ├── api/client.js     # Axios client with JWT interceptor & helpers
        ├── components/       # Navbar, Footer, MovieCard, SeatGrid, DigitalTicket, TrailerModal, CityModal
        ├── context/          # AuthContext, CityContext, ToastContext
        └── pages/            # Home, Movies, MovieDetail, Theatres, Booking, Checkout, TicketSuccess, MyBookings, Admin, Auth, Info
```

---

## Demo Accounts (created by `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@imovies.app` | `Admin@123` |
| **User** | `user@imovies.app` | `User@123` |

**Active Coupon Codes**: `IMOVIES20` (20% off, max ₹250), `FIRST100` (₹100 off above ₹400), `VIP150` (₹150 off above ₹700).

---

## Setup & Installation

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `server/.env` to your MongoDB Atlas URI).

### 2. Configure Environment Variables
`server/.env` is pre-configured for local development. For production or live test gateways, refer to `.env.example`:
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Optional. Obtain test keys from the Razorpay Dashboard to enable live test-mode payments.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: Optional. When unset, emails are logged cleanly to the server console.

### 3. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed the Database
```bash
npm run seed
```

### 5. Run Both Servers
In terminal 1 (Backend API on `http://localhost:5000`):
```bash
npm run dev:server
```
In terminal 2 (React Vite Frontend on `http://localhost:5173`):
```bash
npm run dev:client
```

### 6. Build for Production
```bash
npm run build
```

---

## Key REST API Endpoints

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password/:token`, `POST /api/auth/wishlist/:movieId`
- `GET /api/movies`, `GET /api/movies/meta`, `GET /api/movies/:id`, `POST/PUT/DELETE /api/movies` (admin)
- `GET /api/theatres`, `POST/PUT/DELETE /api/theatres` (admin)
- `GET /api/shows`, `GET /api/shows/:id/seats`, `POST/DELETE /api/shows` (admin)
- `POST /api/bookings/lock`, `POST /api/bookings/apply-coupon`, `GET /api/bookings/my`, `PUT /api/bookings/:id/cancel`
- `POST /api/payments/create-order`, `POST /api/payments/verify`
- `GET/POST /api/reviews/movie/:movieId`
- `GET /api/coupons`, `POST /api/coupons/validate`
- `GET /api/admin/stats`, `/api/admin/users`, `/api/admin/bookings`, `/api/admin/payments`
- `POST /api/misc/newsletter`, `POST /api/misc/contact`
