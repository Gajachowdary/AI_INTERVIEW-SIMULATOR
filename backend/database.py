# pyrefly: ignore [missing-import]
from pymongo import MongoClient, errors
import os
import sys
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
    print(f"[ERROR] Failed to connect to MongoDB: {err}")
    print("Please make sure MongoDB is installed and running on your machine.")
    sys.exit(1)

db = client.ai_interview_db
