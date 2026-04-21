# AquaAccess Local Setup & Run Execution

This project consists of two linked servers: a **Python FastAPI backend** housing the specialized Machine Learning models, and a **Next.js frontend** powering the dynamic user interface. 

To run this project locally, you must open **two separate terminal windows** and run the following commands in each.

## 1. Start the Backend (API Server)

The backend handles the predictive models and data mapping. It runs on `http://localhost:8000`.

**Terminal 1:**
```powershell
# Navigate to the backend directory
cd AquaAccess/backend

# Activate the Python virtual environment
.\venv\Scripts\activate

# Start the FastAPI server 
uvicorn main:app --reload
```

## 2. Start the Frontend (Web Interface)

The Next.js frontend handles the web UI and makes requests to the Python backend. It hosts the dashboard on `http://localhost:3000`.

**Terminal 2:**
```powershell
# Navigate to the frontend directory
cd AquaAccess/frontend

# Since you may hit a Next.js Turbopack caching error from previous runs, 
# it's best to clear the local cache before starting the server:
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue

# Start the Next.js development server
npm run dev
```

## Troubleshooting Note
If your `npm run dev` crashes with a `[Error: Failed to open database...]` error from Turbopack, it means Next.js accidentally read a lockfile further up your hard drive (like `C:\Users\Aadarsh\package-lock.json`) and confused the workspace root. Removing the `.next` cache directory (as shown in Terminal 2 above) instantly fixes this before starting the dev server.
