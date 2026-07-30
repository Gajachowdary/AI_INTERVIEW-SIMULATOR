# pyrefly: ignore [missing-import]
from fastapi import FastAPI
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from routers import auth, interview
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
import os
load_dotenv()

app = FastAPI(title="AI Interview API")

# Allow CORS from local dev and deployed frontend (set FRONTEND_URL env var on Render)
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(interview.router, prefix="/api/interview", tags=["interview"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Interview API"}
