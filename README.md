# TaskFlow – Task Management Application

A full-stack Task Management web application built with **FastAPI** (backend) and **React + Vite** (frontend), featuring JWT authentication and a beautiful dark-mode UI.

---

## 📁 Project Structure

```
Assignment/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── auth.py          # JWT authentication utilities
│   │   ├── database.py      # SQLAlchemy database setup
│   │   ├── models.py        # User & Task ORM models
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── auth.py      # Register & Login endpoints
│   │       └── tasks.py     # CRUD task endpoints
│   ├── main.py              # FastAPI app entry point
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js     # Axios instance with JWT interceptors
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── components/
    │   │   └── PrivateRoute.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   └── DashboardPage.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    └── index.html
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+

---

### Backend Setup

```bash
cd backend

# Install dependencies
python -m pip install -r requirements.txt

# Start the server
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: **http://localhost:8000**  
Interactive docs (Swagger UI): **http://localhost:8000/docs**

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint              | Description         | Auth Required |
|--------|-----------------------|---------------------|---------------|
| POST   | `/api/auth/register`  | Register new user   | ❌            |
| POST   | `/api/auth/login`     | Login & get token   | ❌            |

#### Register – Request Body
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

#### Login – Request Body
```json
{
  "username": "john_doe",
  "password": "secret123"
}
```

#### Login – Response
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00"
  }
}
```

---

### Tasks (All require `Authorization: Bearer <token>`)

| Method | Endpoint           | Description       |
|--------|--------------------|-------------------|
| POST   | `/api/tasks/`      | Create a task     |
| GET    | `/api/tasks/`      | Get all tasks     |
| GET    | `/api/tasks/{id}`  | Get task by ID    |
| PUT    | `/api/tasks/{id}`  | Update a task     |
| DELETE | `/api/tasks/{id}`  | Delete a task     |

#### Create/Update Task – Request Body
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "high"
}
```
> Priority values: `"low"`, `"medium"`, `"high"`

#### Task Response
```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "priority": "high",
  "created_at": "2024-01-01T12:00:00",
  "updated_at": "2024-01-01T12:00:00",
  "owner_id": 1
}
```

---

## 🛠️ Tech Stack

### Backend
| Tool | Purpose |
|------|---------|
| **FastAPI** | Web framework |
| **SQLAlchemy** | ORM / database layer |
| **SQLite** | Database (zero-config) |
| **python-jose** | JWT token generation & validation |
| **passlib (bcrypt)** | Password hashing |
| **Pydantic v2** | Data validation & serialization |
| **Uvicorn** | ASGI server |

### Frontend
| Tool | Purpose |
|------|---------|
| **React 18** | UI library |
| **Vite** | Build tool / dev server |
| **React Router v6** | Client-side routing |
| **Axios** | HTTP client with interceptors |
| **react-hot-toast** | Toast notifications |
| **CSS (Vanilla)** | Custom design system |

---

## ✨ Features

- 🔐 **JWT Authentication** – Secure register/login with bcrypt-hashed passwords
- ✅ **Full Task CRUD** – Create, read, update, delete tasks
- 🏷️ **Priority Levels** – Low / Medium / High with color coding
- ☑️ **Task Completion Toggle** – Mark tasks done/undone instantly
- 🔍 **Filter Tasks** – All / Active / Completed tabs
- 📊 **Statistics** – Live counts of total, active, and completed tasks
- 🌙 **Dark Mode UI** – Glassmorphism design with smooth animations
- 📱 **Responsive** – Works on desktop and mobile
- 🔒 **Route Protection** – Private routes redirect unauthenticated users

---

## 🔧 Environment Variables

`backend/.env`:
```
SECRET_KEY=your-super-secret-key-change-this-in-production-please
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DATABASE_URL=sqlite:///./taskmanager.db
```

---

## 📸 API Screenshots

> Screenshots taken from **http://localhost:8000/docs** (Swagger UI)

- `POST /api/auth/register` – User registration
- `POST /api/auth/login` – User login with JWT response
- `GET /api/tasks/` – Fetch all tasks (authenticated)
- `POST /api/tasks/` – Create new task
- `PUT /api/tasks/{id}` – Update task
- `DELETE /api/tasks/{id}` – Delete task
