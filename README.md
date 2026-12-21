# IMovies – Movie Ticket Booking Made Simple 🎬

A full-stack movie ticket booking platform built using the MERN stack. IMovies provides an interactive experience for exploring movies, selecting theatres and showtimes, booking seats, and managing digital tickets.

## 🚀 Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Framer Motion
- Axios

**Backend**
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcryptjs

**Database**
- MongoDB
- Mongoose

## ✨ Key Features

- Movie discovery and search
- Movie details, trailers, genres and ratings
- Theatre and showtime selection
- Interactive seat selection
- User registration and login
- Secure password hashing and JWT authentication
- Movie ticket booking
- Booking history and digital QR tickets
- Coupon and discount functionality
- Admin dashboard and management features
- Responsive dark-themed user interface

## 📁 Project Structure

```text
IMovies-Final/
├── client/
│   ├── public/
│   └── src/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── seed.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd IMovies-Final
```

### 2. Install dependencies

```bash
cd server
npm install
cd ../client
npm install
cd ..
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory.

Configure the required values using `.env.example` as a reference.

Keep sensitive credentials private. Never upload your actual `.env` file to GitHub.

### 4. Start MongoDB

Make sure MongoDB is running locally or configure a valid MongoDB connection URI.

### 5. Seed the database

From the project root:

```bash
npm run seed
```

This command populates the configured database with sample application data.

### 6. Run the backend

Open a terminal:

```bash
cd server
npm run dev
```

Backend: `http://localhost:5001`

### 7. Run the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend: `http://localhost:5173`

### 8. Build the frontend

From the project root:

```bash
npm run build
```

## 🔐 Security Notes

- Passwords are hashed before storage.
- JWT authentication protects authorized routes.
- Environment variables are used for sensitive configuration.
- Payment functionality should be tested using test credentials or simulated mode only.

## 🎯 Project Objective

The objective of IMovies is to simplify movie ticket booking through a user-friendly platform that brings movie discovery, theatre selection, seat booking and digital ticket management together.

## 👩‍💻 Project Attribution

This repository is an adapted version of the original IMovies project by [Sonam287](https://github.com/Sonam287/IMovies), used with the original author's permission.

I am continuing to work on understanding, testing, configuring and improving the project as part of my development learning journey.

## 📌 Project Status

Development and testing in progress.

---

**IMovies – Movie Ticket Booking Made Simple.**