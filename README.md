My Smart License - Auth demo
---------------------------
- Backend: Express + SQLite + bcryptjs + jsonwebtoken
- Frontend: React (Vite) with simple Splash, Login and Home
- Default API URLs point to http://localhost:4000

How to run locally:
1. Open two terminals.

Terminal A (backend):
  cd my-smart-license-auth/backend
  npm install
  npm run dev

Terminal B (frontend):
  cd my-smart-license-auth/frontend
  npm install
  npm run dev

Open browser: http://localhost:5173

Note: For demo the JWT secret is in server.js; in production use environment variables.
