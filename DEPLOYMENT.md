# Deploying to Vercel (Step-by-Step)

## 🚀 Easy 1-Minute Deployment via Vercel Web Dashboard:

1. Go to **[https://vercel.com/new](https://vercel.com/new)**
2. Click **Import Git Repository** or **Upload Project**.
3. Select your `lms-project` folder.
4. **Build & Output Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `./`
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Output Directory**: `frontend/dist`
5. Click **Deploy**.

---

## 💻 Running Locally (On Your Machine)

If you want to run or test the project locally on your laptop:

### Terminal 1 (Backend):
```bash
cd backend
npm install
node server.js
```
*Server runs on `http://localhost:5001`*

### Terminal 2 (Frontend):
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*
