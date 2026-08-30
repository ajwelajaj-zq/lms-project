# Deployment Guide for MERN LMS Portal

This guide explains how to host the LMS application on free cloud platforms (Render / Railway / Vercel).

---

## ⚡ Option 1: Live Public Tunnel (Currently Active)

Your project is currently hosted live with public HTTPS links:
- **Public URL 1**: `https://vavtf-2409-40f3-1012-fc2f-9c92-4c41-29da-ad51.run.pinggy-free.link`
- **Public URL 2**: `https://9ae1e936abeff2.lhr.life`

*(Both URLs serve the full React frontend + Express API + embedded MongoDB)*

---

## 🌐 Option 2: Deploy to Render.com (100% Free Permanent Cloud Hosting)

Render can host both the frontend and backend under a single Web Service.

### Steps:
1. Push your code to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial LMS commit"
   git remote add origin https://github.com/your-username/lms-project.git
   git push -u origin main
   ```
2. Go to **[render.com](https://render.com)** and create a new **Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Build Command**: `cd frontend && npm install && npm run build && cd ../backend && npm install`
   - **Start Command**: `cd backend && node server.js`
   - **Environment Variables**:
     - `NODE_ENV`: `production`
     - `PORT`: `10000`
5. Click **Deploy Web Service**. Render will build the React frontend into `frontend/dist` and run the Express server on a permanent free URL like `https://lms-portal.onrender.com`.

---

## 🌐 Option 3: Deploy to Vercel (Frontend) + Railway (Backend)

1. **Frontend (Vercel)**:
   - Connect the `frontend` folder to Vercel.
   - Set Root Directory to `frontend`.
   - Add environment variable `VITE_API_URL` pointing to your deployed backend URL.
2. **Backend (Railway / Render)**:
   - Connect the `backend` folder to Railway.
   - Start command: `node server.js`.
