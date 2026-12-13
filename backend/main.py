
import os
import jwt

from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from pwdlib import PasswordHash

from database import (
    test_connection,
    students_collection,
    users_collection,
    opportunities_collection
)


# JWT Configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY is missing from .env file")

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


# Password Hashing
password_hash = PasswordHash.recommended()


# Create JWT Access Token
def create_access_token(data: dict):
    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({"exp": expire})

    return jwt.encode(
        to_encode,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


# Create PlaceIQ Application
app = FastAPI(
    title="PlaceIQ",
    description="AI-Assisted Campus Placement Management System",
    version="1.0.0"
)


# Connect Frontend with Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# MongoDB Connection and Student Migration
@app.on_event("startup")
async def startup_event():

    await test_connection()

    students = await students_collection.find({}).to_list(length=None)

    for student in students:

        existing_user = await users_collection.find_one(
            {"email": student["email"]}
        )

        if not existing_user:

            new_user = student.copy()
            new_user.pop("_id", None)
            new_user["role"] = "Student"

            await users_collection.insert_one(new_user)

    print("Student migration completed!")


# Verify JWT Token
security = HTTPBearer()


async def get_current_student(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        email = payload.get("sub")
        role = payload.get("role")

        if not email or role != "Student":
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        student = await users_collection.find_one(
            {"email": email, "role": "Student"}
        )

        if not student:
            raise HTTPException(
                status_code=401,
                detail="Student not found"
            )

        return student

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


# Home API
@app.get("/")
def home():

    return {
        "message": "Welcome to PlaceIQ!",
        "status": "Backend is running successfully"
    }


# About API
@app.get("/about")
def about():

    return {
        "project": "PlaceIQ",
        "purpose": "Campus Placement Management",
        "backend": "FastAPI"
    }


# Login Request Model
class LoginRequest(BaseModel):

    email: EmailStr
    password: str

    role: Literal[
        "Student",
        "Placement Officer",
        "Principal",
        "Department Coordinator"
    ]


# Student Login API
@app.post("/login")
async def login(data: LoginRequest):

    if data.role != "Student":
        raise HTTPException(
            status_code=403,
            detail="Staff login is not enabled yet"
        )

    student = await users_collection.find_one(
        {
            "email": data.email,
            "role": "Student"
        }
    )

    if (
        not student
        or not student.get("password")
        or not password_hash.verify(
            data.password,
            student["password"]
        )
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token({
        "sub": str(student["email"]),
        "role": "Student"
    })

    return {
        "message": "Student login successful!",
        "access_token": access_token,
        "token_type": "bearer",
        "email": student["email"],
        "role": "Student"
    }


# Student Registration Model
class StudentRegister(BaseModel):

    name: str
    email: EmailStr
    password: str
    department: str
    admission_number: str
    phone: str


# Student Registration API
@app.post("/register")
async def register_student(data: StudentRegister):

    existing_student = await students_collection.find_one(
        {"email": data.email}
    )

    if existing_student:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered"
        )

    existing_user = await users_collection.find_one(
        {"email": data.email}
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered"
        )

    hashed_password = password_hash.hash(data.password)

    student = {
        "name": data.name,
        "email": data.email,
        "password": hashed_password,
        "department": data.department,
        "admission_number": data.admission_number,
        "phone": data.phone,
        "role": "Student"
    }

    await students_collection.insert_one(student)

    await users_collection.insert_one(student.copy())

    return {
        "message": "Student registered successfully!",
        "email": data.email
    }


# Protected Student Profile API
@app.get("/student/profile")
async def get_student_profile(
    student: dict = Depends(get_current_student)
):

    return {
        "message": "Student profile accessed successfully!",
        "name": student["name"],
        "email": student["email"],
        "department": student["department"],
        "admission_number": student["admission_number"],
        "phone": student["phone"]
    }


# Opportunity Model
class OpportunityCreate(BaseModel):

    company: str
    role: str
    location: str
    type: str
    eligibility: str
    package: str
    status: str = "Open"


# Get All Placement Opportunities
@app.get("/opportunities")
async def get_opportunities():

    opportunities = await opportunities_collection.find(
        {},
        {"_id": 0}
    ).to_list(length=100)

    return {
        "message": "Opportunities fetched successfully!",
        "total": len(opportunities),
        "opportunities": opportunities
    }


# Add Placement Opportunity
# Will be implemented with Placement Officer authorization.
