# 📜 History Archive — Interactive Full-Stack Gallery

A modern, full-stack **Historical & Visual Archive Gallery** built with **React**, **Node.js / Express**, and **MongoDB Atlas**. Users can explore curated historical milestones across **Science**, **Politics**, **Culture**, **Islamic History (Rashidun Caliphates)**, **Indian History**, and **Nature**, while Administrators manage the archive through a dedicated dashboard.

---

## ✨ Key Features

- **Dual-Role Authentication:** Separate **User** and **Admin** login flows backed by JWT tokens (`POST /api/auth/login`), with user login tracking in MongoDB Atlas.
- **Curated Interactive Gallery:** Instant search, category filtering with live counts, chronological sorting, **Grid / Timeline** view switching, a **🎲 Surprise Me** random spotlight, and an interactive **Lightbox Slideshow** (`←` / `→` / `Esc` keyboard support).
- **Personal Favorites & Downloads:** Users can star/unstar favorite artifacts (`PATCH /api/artifacts/:id/favorite`), filter via the top **Favorites** stat card, and open/download high-resolution images.
- **Minimalistic Dark & Light Themes:** Warm sandstone, sage, and smoked-glass theme with a one-click Dark/Light switcher (`🌙` / `☀️`) and a circular user avatar menu displaying the user's email and **Logout**.
- **Admin Dashboard (`/dashboard`):**
  - 4 live KPI stat cards (*Total Gallery Artifacts*, *Our Users*, *Collections*, *Locations Covered*).
  - **Our Users Modal:** Searchable table of logged-in users with email, ID, role, and active status.
  - **Collections Modal:** Category breakdown with location summaries and thumbnail previews.
  - **Manage Artifacts:** Table and Cards views with **View** (Lightbox), **Edit** (`EditArtifactModal`), **Delete** (with Undo toast), and **+ Add New Artifact** (`/upload` Studio with live card preview).

---

## 📸 Screenshots

### 1. Login Page (User & Admin Tabs)
| User Login | Admin Login |
| :---: | :---: |
| ![User Login](docs/screenshots/login-user.png) | ![Admin Login](docs/screenshots/login-admin.png) |

### 2. Website Gallery Page
![History Archive Gallery](docs/screenshots/gallery-page.png)

### 3. User Account Menu & Logout
![User Account Logout Menu](docs/screenshots/user-logout.png)

### 4. Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### 5. Admin Actions — Add, View & Edit
| Add New Artifact | View Artifact (Lightbox) | Edit Artifact |
| :---: | :---: | :---: |
| ![Add Artifact](docs/screenshots/admin-add.png) | ![View Artifact](docs/screenshots/admin-view.png) | ![Edit Artifact](docs/screenshots/admin-edit.png) |

---

## 🗂️ Project Structure

```text
MOSHARRAF-GALLERY/
├── client/                     # React 19 frontend (CRA)
│   ├── public/                 # Static HTML, manifest, icons
│   └── src/
│       ├── assets/             # Login background artwork
│       ├── components/         # Navbar, Login, Gallery, AdminDashboard, Modals, Upload
│       ├── data/               # Fallback initial seed artifacts
│       ├── services/           # Fetch API client (/api proxy)
│       ├── App.jsx             # Routing, state & API synchronization
│       └── App.test.js         # Frontend unit & integration tests (12 tests)
├── server/                     # Node.js + Express + Mongoose backend
│   ├── config/db.js            # MongoDB Atlas connection helper
│   ├── data/seedArtifacts.js   # Auto-seeder for 19 historical artifacts
│   ├── middleware/auth.js      # JWT authentication & admin authorization
│   ├── models/                 # Mongoose schemas (Artifact, User)
│   ├── routes/                 # /api/auth and /api/artifacts REST endpoints
│   ├── tests/api.test.js       # Backend Supertest + Jest suite (6 tests)
│   ├── .env.example            # Environment variable template
│   ├── app.js                  # Express app & CORS setup
│   └── index.js                # Server entry point
└── README.md
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, React Router DOM v7, Custom CSS Variables (Dark & Light Themes)
- **Backend:** Node.js, Express 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), CORS, Dotenv
- **Database:** MongoDB Atlas
- **Testing:** Jest, React Testing Library, Supertest

---

## 🔌 API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server and MongoDB connection status |
| `POST` | `/api/auth/login` | Public | User or Admin login + JWT issue |
| `GET` | `/api/auth/users` | Admin | List registered users (`Our Users`) |
| `GET` | `/api/artifacts` | Public | Fetch artifacts (supports category & search) |
| `POST` | `/api/artifacts` | Admin | Publish a new artifact |
| `PUT` | `/api/artifacts/:id` | Admin | Update an existing artifact |
| `PATCH` | `/api/artifacts/:id/favorite` | Public | Toggle artifact favorite status |
| `DELETE` | `/api/artifacts/:id` | Admin | Remove an artifact |

---

## 🚀 Setup & Running Locally

### 1. Configure Environment (`server/.env`)
Copy `server/.env.example` to `server/.env` and add your MongoDB Atlas connection string:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/history_archive?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_EMAIL=admin@historyarchive.com
CLIENT_ORIGIN=http://localhost:3000
```

### 2. Install & Run Backend (`server/`)
```powershell
cd server
npm install
npm run dev
```
> Runs on `http://localhost:5000` and automatically seeds 19 historical artifacts on first connection.

### 3. Install & Run Frontend (`client/`)
```powershell
cd client
npm install
npm start
```
> Opens `http://localhost:3000` (proxies `/api/*` requests to `http://localhost:5000`).

---

## 🧪 Running Tests

- **Backend tests (`server/`):**
  ```powershell
  cd server
  npm test
  ```
- **Frontend tests (`client/`):**
  ```powershell
  cd client
  npm test -- --watchAll=false
  ```

---

## 👤 Author

- **Name:** Md Mosharraf Ansari
- **Student Code:** `BWU/BCA/24/454`
- **Course Code:** `BCA57115` (Full Stack Development-2)
- **License:** [MIT](LICENSE)
