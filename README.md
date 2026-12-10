# History Archive — Full Stack Gallery

- **Name:** Md Mosharraf Ansari
- **Student code:** BWU/BCA/24/454
- **Course code:** BCA57115 (Full stack development-2)

## Structure

- `client/` — React frontend (Gallery, Timeline, Lightbox, Admin Dashboard, Upload Studio)
- `server/` — Node.js + Express + MongoDB Atlas (Mongoose) REST API

## Setup & Run

1. **Configure MongoDB Atlas (`server/.env`):**
   Paste your MongoDB Atlas connection string into `server/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/history_archive?retryWrites=true&w=majority
   ```
2. **Start the Backend (`server/`):**
   ```powershell
   cd server
   npm install
   npm run dev
   ```
   The API starts on `http://localhost:5000` and auto-seeds all 19 historical artifacts on first connection.
3. **Start the Frontend (`client/`):**
   ```powershell
   cd client
   npm install
   npm start
   ```
   Opens `http://localhost:3000` (proxied to `/api` on port `5000`).
