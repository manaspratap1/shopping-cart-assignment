# Shopping Cart Full-Stack Assignment

This project is a full-stack implementation of the assignment defined in the specification at:

[Fullstack - Shopping Cart specification](./Fullstack\ -\ Shopping\ Cart.\ (3).pdf)

---

## Architecture

- **Backend**: Go, Gin web framework, GORM ORM, PostgreSQL database  
- **Frontend**: React (Vite), minimal styling, classic look  
- **Auth**: Single server-stored token per user (via `X-Auth-Token` header)  
- **Flow**: Signup → Login → List Items → Add to Cart → Checkout → Order History

---

## Folder Structure
├── backend/
│ ├── main.go
│ ├── database.go
│ ├── models.go
│ ├── middleware.go
│ ├── handlers.go
│ ├── router.go
│ ├── .env.example
│ └── … other files
├── frontend/
│ ├── package.json
│ ├── vite.config.js
│ ├── .env.example
│ ├── public/
│ ├── src/
│ │ ├── main.jsx
│ │ ├── App.jsx
│ │ ├── index.css
│ │ ├── api.js
│ │ ├── components/
│ │ │ └── HeaderBar.jsx
│ │ └── pages/
│ │ ├── Login.jsx
│ │ └── ItemsList.jsx
│ └── …
└── README.md


---

## Requirements

- PostgreSQL database (example connection via `.env` file)  
- Go 1.20+  
- Node.js 16+ (for frontend)  
- Should be run locally; frontend connects to backend via `VITE_API_BASE` in `.env`.

---

## Setup & Run

### Backend

1. Navigate to backend folder:
   ```bash
   cd backend

2. Create .env file (copy from .env.example) and set:

    DATABASE_URL=postgres://postgres:root@localhost:5432/shoppingdb?sslmode=disable
    PORT=8080

3. (Optional) Ensure your database & tables are created (see SQL statements in schema section).

4. Run migrations (or your code may skip migrations if you created tables manually).

5. go mod tidy
   go run .
   Backend server will start on http://localhost:8080.

Frontend

1. Navigate to frontend folder:

  cd ../frontend


2. Install dependencies:

  npm install


3. Create .env (copy from .env.example):

  VITE_API_BASE=http://localhost:8080


4. Start dev server:

  npm run dev


Frontend will be available at http://localhost:3000.   