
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

# Existing collections
students_collection = database["students"]
users_collection = database["users"]
opportunities_collection = database["opportunities"]
companies_collection = database["companies"]
applicants_collection = database["applicants"]

# AI Mock Test results
mock_test_results_collection = database["mock_test_results"]


async def test_connection():
    try:
        await client.admin.command("ping")
        print("MongoDB connected successfully!")
    except Exception as error:
        print("MongoDB connection failed:", error)
