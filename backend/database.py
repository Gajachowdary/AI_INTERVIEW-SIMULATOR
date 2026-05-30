# pyrefly: ignore [missing-import]
from pymongo import MongoClient, errors
import os
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

load_dotenv()

# Use 127.0.0.1 instead of localhost to avoid IPv6 resolution delays on Windows
MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")

try:
    # Set a short timeout for the initial connection check
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    # Ping the server to verify connection
    client.admin.command('ping')
    print("[SUCCESS] Successfully connected to MongoDB.")
except errors.ServerSelectionTimeoutError as err:
    print(f"[WARNING] Could not connect to MongoDB on startup: {err}")
    print("The server will start, but database operations may fail.")
    # Still create the client - it will retry on actual operations
    client = MongoClient(MONGO_URI)

db = client.ai_interview_db
