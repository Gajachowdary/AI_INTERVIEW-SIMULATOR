# pyrefly: ignore [missing-import]
from fastapi import APIRouter, HTTPException, status
# pyrefly: ignore [missing-import]
from pydantic import BaseModel, EmailStr
# pyrefly: ignore [missing-import]
import bcrypt
from jose import jwt
from datetime import datetime, timedelta
import os
from database import db

router = APIRouter()

SECRET_KEY = os.getenv("JWT_SECRET", "supersecretjwtkey")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 1 week

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    target_role: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

@router.post("/signup")
def signup(user: UserCreate):
    try:
        existing = db.users.find_one({"email": user.email})
        
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(user.password.encode('utf-8'), salt).decode('utf-8')
        
        if existing:
            if existing.get("password"):
                # Real user already exists
                raise HTTPException(status_code=400, detail="Email already registered")
            else:
                # User exists but only from resume upload (no password)
                db.users.update_one(
                    {"email": user.email},
                    {"$set": {
                        "name": user.name,
                        "password": hashed_password,
                        "target_role": user.target_role
                    }}
                )
                return {"message": "User account completed successfully"}
        else:
            new_user = {
                "name": user.name,
                "email": user.email,
                "password": hashed_password,
                "target_role": user.target_role
            }
            db.users.insert_one(new_user)
            return {"message": "User created successfully"}
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        raise HTTPException(status_code=500, detail=traceback.format_exc())

@router.post("/login")
def login(user: UserLogin):
    try:
        db_user = db.users.find_one({"email": user.email})
        if not db_user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        
        stored_password = db_user.get("password")
        if not stored_password:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials (no password set)")
            
        try:
            is_valid = bcrypt.checkpw(user.password.encode('utf-8'), stored_password.encode('utf-8'))
        except ValueError:
            # Fallback if the stored password was not a valid bcrypt hash
            is_valid = False
            
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        
        access_token = create_access_token(data={"sub": db_user["email"]})
        return {
            "access_token": access_token, 
            "token_type": "bearer",
            "name": db_user.get("name", "User"),
            "target_role": db_user.get("target_role", "Candidate")
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Internal server error during login")
