# User Registration Management System

A full-stack user registration and management app built with React, Node.js, Express, and MongoDB. It includes a registration form with client and server validation, profile picture uploads, password hashing, and a user table where you can view, edit, activate/deactivate, search, filter, and delete accounts.

## What's Included

**Registration & Edit Form**
- Full Name, Email, Password, Confirm Password (with show/hide toggle)
- Mobile Number, Date of Birth, and Age (auto-calculated from DOB and cross-checked)
- Gender radio buttons, dependent Country/State dropdowns, and Hobbies checkboxes
- Profile picture upload (JPG, PNG, WEBP up to 2 MB) with live preview
- Address textarea, Terms & Conditions checkbox, and Submit / Reset / Cancel Edit actions

**Validation & Security**
- Client-side validation in React and matching server-side validation in Express
- Duplicate email check (unique index on `email`, returns `409 Conflict` if already registered)
- Password rules (8+ characters with uppercase, lowercase, and a number) and `bcryptjs` hashing before saving
- Inline field-specific error messages for both client and server errors

**User Grid & Actions**
- Responsive table showing profile picture, name, email, mobile, gender, age, country, registration date, status, and actions
- **View**: opens a modal with all user details and timestamps
- **Edit / Update**: loads the user into the form and saves changes to MongoDB
- **Activate / Deactivate**: switches status between `Active` and `Inactive` without deleting the record
- **Delete**: asks for confirmation in a modal and removes both the user and their uploaded image
- **Search & Filter**: search by name or email and filter by `All`, `Active`, or `Inactive`

## Folder Structure

```
client/
  src/
    api/          # API calls to Express
    components/   # Form, grid, modals, avatar, toast
    constants/    # Countries, states, hobbies, upload limits
    styles/       # App stylesheet
    utils/        # Frontend validation helpers
server/
  src/
    config/       # MongoDB connection
    constants/    # Shared options and limits
    controllers/  # Route handlers
    middleware/   # Multer file upload config
    models/       # Mongoose User schema
    routes/       # Express routes
    utils/        # Server validation and file cleanup
  uploads/        # Stored profile pictures
```

## Getting Started

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local MongoDB or MongoDB Atlas)

### 1. Install dependencies
From the root folder:
```bash
npm install
npm run install:all
```

### 2. Set up environment variables
Copy `server/.env.example` to `server/.env` and update your MongoDB connection string:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/user_registration_db
MONGO_FALLBACK_MEMORY=false
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=2
```
*(Set `MONGO_FALLBACK_MEMORY=true` if you want the server to spin up an embedded MongoDB instance when local MongoDB isn't running.)*

Copy `client/.env.example` to `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SERVER_ORIGIN=http://localhost:5000
```

### 3. Run the app
Start both the backend and frontend together from the root directory:
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

You can also run them separately with `npm run server` and `npm run client`.

## API Endpoints

Base URL: `http://localhost:5000/api`

- `GET /health` — server health check and database mode
- `GET /options` — countries/states, genders, and hobbies lists
- `GET /users` — list users (supports `?search=` and `?status=Active|Inactive|All`)
- `GET /users/:id` — get a single user by ID
- `POST /users` — create a new user (`multipart/form-data`)
- `PUT /users/:id` — update an existing user (`multipart/form-data`, password optional)
- `PATCH /users/:id/status` — toggle or set `Active` / `Inactive` status
- `DELETE /users/:id` — delete a user and remove their uploaded profile picture
