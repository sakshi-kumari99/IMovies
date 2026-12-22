# IMovies — Movie Ticket Booking Made Simple

A modern, full-stack movie ticket booking platform built using the **MERN stack**. IMovies brings movie discovery, theatre selection, seat booking, and digital ticket management together in a user-friendly web application.

The project combines a responsive React frontend with a Node.js and Express backend, supported by MongoDB for data storage.

---

## Features Implemented

### 1. Movie Discovery
- Browse available movies through a modern movie catalogue.
- View movie posters and relevant movie information.
- Explore movie genres, ratings, and details.
- Discover currently available movies.

### 2. Movie Details
- View detailed information about selected movies.
- Access movie-related information before booking.
- Navigate from the movie catalogue to the booking experience.

### 3. Theatre and Show Selection
- Explore available theatres.
- View available show information.
- Select a preferred theatre and show for booking.

### 4. Interactive Seat Selection
- View the available seating layout.
- Select seats for a movie booking.
- Review the selected seats before proceeding.

### 5. User Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected access to authorized functionality.

### 6. Movie Ticket Booking
- Select a movie, theatre, show, and seats.
- Submit booking information through the backend.
- Access booking-related information.
- View digital ticket information where supported.

### 7. Booking Management
- View booking history.
- Access booking details.
- Manage booking-related information through the application.

### 8. Coupon and Discount Functionality
- Support for promotional coupon codes.
- Validate coupon information through the application.
- Apply eligible discounts during the booking process.

### 9. Admin Functionality
- Administrative dashboard.
- Management functionality for supported application modules.
- Access to administrative features through authorized access.

### 10. Responsive User Interface
- Modern dark-themed design.
- Responsive layouts.
- Interactive components and animations.
- Smooth navigation and user experience.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| HTTP Requests | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Development Tools | VS Code, Postman |
| Version Control | Git, GitHub |

---

## Project Architecture

IMovies follows a client-server architecture.

```text
             USER
               |
               v
       REACT FRONTEND
               |
               v
          REST APIs
               |
               v
       EXPRESS SERVER
               |
               v
        CONTROLLERS
               |
               v
          MODELS
               |
               v
          MONGODB
```

The frontend communicates with the backend through REST API requests. Express handles incoming requests, controllers process application logic, and Mongoose models interact with MongoDB.

---

## Project Structure

```text
IMovies-Final/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── seed.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Database and Demo Data

The application uses MongoDB to store its data.

The database seed script prepares sample data for local development.

| Data | Seeded Records |
|---|---:|
| Movies | 10 |
| Theatres | 6 |
| Coupons | 3 |

### Sample Coupon Codes

- `IMOVIES20`
- `FIRST100`
- `VIP150`

Demo user and admin accounts are also created by the seed script for local testing.

---

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sakshi-kumari99/IMovies.git
cd IMovies
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Use the following configuration as a reference:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/imovies_final
JWT_SECRET=your_private_secret
```

Use a private secret for your local environment. Never upload your actual `.env` file to GitHub.

### 5. Start MongoDB

Make sure your MongoDB service is running.

### 6. Seed the Database

Return to the project root:

```bash
cd ..
npm run seed
```

This command inserts the sample movies, theatres, coupons, and demo accounts into the configured database.

### 7. Start the Backend

Open a terminal:

```bash
cd server
npm run dev
```

Backend:

`http://localhost:5001`

### 8. Start the Frontend

Open a second terminal:

```bash
cd client
npm run dev
```

Frontend:

`http://localhost:5173`

---

## API Architecture

The backend exposes REST API routes for the application's major modules.

| Module | Purpose |
|---|---|
| Authentication | Registration and login |
| Movies | Movie information and catalogue |
| Theatres | Theatre information |
| Bookings | Booking creation and retrieval |
| Coupons | Coupon validation |
| Administration | Authorized management operations |

API requests are handled by the Express server, with MongoDB used for persistent data storage.

---

## Running the Production Build

To create the frontend production build:

```bash
npm run build
```

The generated production files are available in the frontend build output directory.

---

## Security Considerations

- Passwords are hashed before storage.
- JWT is used for authentication.
- Protected functionality requires appropriate authorization.
- Environment variables are used for sensitive configuration.
- Actual secrets and credentials must remain outside the public repository.
- Payment testing should use test mode or simulated transactions.

---

## Future Enhancements

- Production payment gateway integration.
- Email and SMS booking notifications.
- Movie reviews and user ratings.
- Advanced movie recommendation functionality.
- Cloud database integration.
- Production deployment and monitoring.
- Enhanced analytics and reporting.

---

## Project Objective

The objective of IMovies is to develop a convenient online movie ticket booking platform where users can explore movies, choose theatres and shows, select seats, and manage their bookings through a modern web interface.

---

## 🎬 Project Demo

[Watch IMovies Demo Video](https://drive.google.com/file/d/1aDp2UPzBn2UVLk0Z895sJHeTczMtVQA_/view?usp=sharing)

## Repository

**GitHub:** https://github.com/sakshi-kumari99/IMovies

**Project:** IMovies — Movie Ticket Booking Made Simple

**Developer:** Sakshi Kumari
