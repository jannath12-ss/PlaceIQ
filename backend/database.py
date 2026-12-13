import os
from dotenv import load_dotenv
from pymongo import AsyncMongoClient

# Load .env from the backend folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise ValueError("MONGO_URI is missing from .env file")

client = AsyncMongoClient(MONGO_URI)

database = client["placeiq"]
students_collection = database["students"]
users_collection = database["users"]
opportunities_collection = database["opportunities"]

async def test_connection():
    try:
        await client.admin.command("ping")
        print("MongoDB connected successfully!")
    except Exception as error:
        print("MongoDB connection failed:", error)