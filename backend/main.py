
import os
import jwt
import io
import re

from datetime import datetime, timedelta, timezone
from typing import Literal, Optional

from bson import ObjectId
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from pypdf import PdfReader
from docx import Document
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from pwdlib import PasswordHash

from database import (
    test_connection,
    students_collection,
    users_collection,
    opportunities_collection,
    companies_collection,
    applicants_collection,
    mock_test_results_collection
)


# ==========================================
# JWT CONFIGURATION
# ==========================================

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY is missing from .env file")

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

password_hash = PasswordHash.recommended()


# ==========================================
# CREATE JWT ACCESS TOKEN
# ==========================================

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


# ==========================================
# CREATE PLACEIQ APPLICATION
# ==========================================

app = FastAPI(
    title="PlaceIQ",
    description="AI-Assisted Campus Placement Management System",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# DATABASE STARTUP
# ==========================================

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


# ==========================================
# AUTHENTICATION
# ==========================================

security = HTTPBearer()


async def get_current_student(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    try:
        payload = jwt.decode(
            credentials.credentials,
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


async def get_current_placement_officer(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    try:
        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        email = payload.get("sub")
        role = payload.get("role")

        if not email or role != "Placement Officer":
            raise HTTPException(
                status_code=403,
                detail="Placement Officer access required"
            )

        officer = await users_collection.find_one({
            "email": email,
            "role": "Placement Officer"
        })

        if not officer:
            raise HTTPException(
                status_code=401,
                detail="Placement Officer not found"
            )

        return officer

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


# ==========================================
# HOME API
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to PlaceIQ!",
        "status": "Backend is running successfully"
    }


# ==========================================
# ABOUT API
# ==========================================

@app.get("/about")
def about():

    return {
        "project": "PlaceIQ",
        "purpose": "Campus Placement Management",
        "backend": "FastAPI"
    }


# ==========================================
# LOGIN MODEL
# ==========================================

class LoginRequest(BaseModel):

    email: EmailStr
    password: str

    role: Literal[
        "Student",
        "Placement Officer",
        "Principal",
        "Department Coordinator"
    ]


# ==========================================
# LOGIN API
# ==========================================

@app.post("/login")
async def login(data: LoginRequest):

    user = await users_collection.find_one({
        "email": data.email,
        "role": data.role
    })

    if (
        not user
        or not user.get("password")
        or not password_hash.verify(data.password, user["password"])
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token({
        "sub": str(user["email"]),
        "role": user["role"]
    })

    return {
        "message": f"{user['role']} login successful!",
        "access_token": access_token,
        "token_type": "bearer",
        "email": user["email"],
        "role": user["role"]
    }


# ==========================================
# STUDENT REGISTRATION MODEL
# ==========================================

class StudentRegister(BaseModel):

    name: str
    email: EmailStr
    password: str
    department: str
    admission_number: str
    phone: str


# ==========================================
# STUDENT REGISTRATION API
# ==========================================

@app.post("/register")
async def register_student(data: StudentRegister):

    existing_student = await students_collection.find_one({
        "email": data.email
    })

    existing_user = await users_collection.find_one({
        "email": data.email
    })

    if existing_student or existing_user:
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


# ==========================================
# STUDENT PROFILE API
# ==========================================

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


# ==========================================
# AI MOCK TEST RESULT MODELS
# ==========================================

class MockTestResultCreate(BaseModel):

    category_id: str
    category_name: str
    score: int = Field(ge=0)
    total_questions: int = Field(gt=0)
    answers: dict[str, str] = Field(default_factory=dict)


# ==========================================
# SAVE STUDENT MOCK TEST RESULT
# ==========================================

@app.post("/student/mock-tests/results")
async def save_mock_test_result(
    data: MockTestResultCreate,
    student: dict = Depends(get_current_student)
):

    if data.score > data.total_questions:
        raise HTTPException(
            status_code=400,
            detail="Score cannot exceed total questions"
        )

    percentage = round(
        (data.score / data.total_questions) * 100,
        2
    )

    result = {
        "student_name": student.get("name", ""),
        "student_email": student["email"],
        "department": student.get("department", ""),
        "category_id": data.category_id,
        "category_name": data.category_name,
        "score": data.score,
        "total_questions": data.total_questions,
        "percentage": percentage,
        "answers": data.answers,
        "completed_at": datetime.now(timezone.utc)
    }

    saved_result = await mock_test_results_collection.insert_one(result)

    return {
        "message": "Mock test result saved successfully!",
        "result_id": str(saved_result.inserted_id),
        "score": data.score,
        "total_questions": data.total_questions,
        "percentage": percentage
    }


# ==========================================
# GET STUDENT MOCK TEST HISTORY
# ==========================================

@app.get("/student/mock-tests/results")
async def get_mock_test_results(
    student: dict = Depends(get_current_student)
):

    results = await mock_test_results_collection.find({
        "student_email": student["email"]
    }).sort("completed_at", -1).to_list(length=100)

    for result in results:
        result["id"] = str(result.pop("_id"))

    return {
        "message": "Mock test history fetched successfully!",
        "total": len(results),
        "results": results
    }


# ==========================================
# STUDENT APPLICATION MODEL
# ==========================================

class StudentApplicationCreate(BaseModel):

    opportunity_id: str


# ==========================================
# STUDENT APPLY FOR OPPORTUNITY
# ==========================================

@app.post("/student/applications")
async def apply_for_opportunity(
    data: StudentApplicationCreate,
    student: dict = Depends(get_current_student)
):

    if not ObjectId.is_valid(data.opportunity_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid opportunity ID"
        )

    opportunity = await opportunities_collection.find_one({
        "_id": ObjectId(data.opportunity_id)
    })

    if not opportunity:
        raise HTTPException(
            status_code=404,
            detail="Opportunity not found"
        )

    if opportunity.get("status", "Open").lower() != "open":
        raise HTTPException(
            status_code=400,
            detail="This opportunity is not open for applications"
        )

    existing_application = await applicants_collection.find_one({
        "email": student["email"],
        "opportunity_id": data.opportunity_id
    })

    if existing_application:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this opportunity"
        )

    application = {
        "name": student["name"],
        "email": student["email"],
        "admission_number": student["admission_number"],
        "department": student.get("department", ""),
        "phone": student.get("phone", ""),
        "opportunity_id": data.opportunity_id,
        "company": opportunity["company"],
        "role": opportunity["role"],
        "location": opportunity.get("location", ""),
        "type": opportunity.get("type", ""),
        "package": opportunity.get("package", ""),
        "round": "Not Started",
        "status": "In Progress",
        "created_at": datetime.now(timezone.utc)
    }

    result = await applicants_collection.insert_one(application)

    return {
        "message": "Application submitted successfully!",
        "application_id": str(result.inserted_id)
    }


# ==========================================
# STUDENT VIEW OWN APPLICATIONS
# ==========================================

@app.get("/student/applications")
async def get_student_applications(
    student: dict = Depends(get_current_student)
):

    applications = await applicants_collection.find({
        "email": student["email"]
    }).to_list(length=500)

    for application in applications:
        application["id"] = str(application.pop("_id"))

    return {
        "message": "Student applications fetched successfully!",
        "total": len(applications),
        "applications": applications
    }


# ==========================================
# OPPORTUNITY MODELS
# ==========================================

class OpportunityCreate(BaseModel):

    company: str
    role: str
    location: str
    type: str
    eligibility: str
    package: str
    status: str = "Open"


class OpportunityUpdate(BaseModel):

    company: Optional[str] = None
    role: Optional[str] = None
    location: Optional[str] = None
    type: Optional[str] = None
    eligibility: Optional[str] = None
    package: Optional[str] = None
    status: Optional[str] = None


# ==========================================
# STUDENT OPPORTUNITIES
# ==========================================

@app.get("/opportunities")
async def get_opportunities():

    opportunities = await opportunities_collection.find({}).to_list(
        length=100
    )

    for opportunity in opportunities:
        opportunity["id"] = str(opportunity.pop("_id"))

    return {
        "message": "Opportunities fetched successfully!",
        "total": len(opportunities),
        "opportunities": opportunities
    }


# ==========================================
# OFFICER OPPORTUNITIES
# ==========================================

@app.get("/officer/opportunities")
async def get_officer_opportunities(
    officer: dict = Depends(get_current_placement_officer)
):

    opportunities = await opportunities_collection.find({}).to_list(
        length=100
    )

    for opportunity in opportunities:
        opportunity["id"] = str(opportunity.pop("_id"))

    return {
        "message": "Opportunities fetched successfully!",
        "total": len(opportunities),
        "opportunities": opportunities
    }


@app.post("/officer/opportunities")
async def add_opportunity(
    data: OpportunityCreate,
    officer: dict = Depends(get_current_placement_officer)
):

    opportunity = data.model_dump()
    opportunity["created_at"] = datetime.now(timezone.utc)

    result = await opportunities_collection.insert_one(opportunity)

    return {
        "message": "Opportunity added successfully!",
        "opportunity_id": str(result.inserted_id)
    }


@app.put("/officer/opportunities/{opportunity_id}")
async def update_opportunity(
    opportunity_id: str,
    data: OpportunityUpdate,
    officer: dict = Depends(get_current_placement_officer)
):

    if not ObjectId.is_valid(opportunity_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid opportunity ID"
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update data provided"
        )

    update_data["updated_at"] = datetime.now(timezone.utc)

    result = await opportunities_collection.update_one(
        {"_id": ObjectId(opportunity_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Opportunity not found"
        )

    return {
        "message": "Opportunity updated successfully!"
    }


@app.delete("/officer/opportunities/{opportunity_id}")
async def delete_opportunity(
    opportunity_id: str,
    officer: dict = Depends(get_current_placement_officer)
):

    if not ObjectId.is_valid(opportunity_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid opportunity ID"
        )

    result = await opportunities_collection.delete_one({
        "_id": ObjectId(opportunity_id)
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Opportunity not found"
        )

    return {
        "message": "Opportunity deleted successfully!"
    }


# ==========================================
# COMPANY MODELS
# ==========================================

class CompanyCreate(BaseModel):

    name: str
    location: str
    industry: str
    website: Optional[str] = None
    contact_person: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    description: Optional[str] = None


class CompanyUpdate(BaseModel):

    name: Optional[str] = None
    location: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    contact_person: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    description: Optional[str] = None


# ==========================================
# OFFICER COMPANIES
# ==========================================

@app.get("/officer/companies")
async def get_companies(
    officer: dict = Depends(get_current_placement_officer)
):

    companies = await companies_collection.find({}).to_list(
        length=100
    )

    for company in companies:
        company["id"] = str(company.pop("_id"))

    return {
        "message": "Companies fetched successfully!",
        "total": len(companies),
        "companies": companies
    }


@app.post("/officer/companies")
async def add_company(
    data: CompanyCreate,
    officer: dict = Depends(get_current_placement_officer)
):

    company = data.model_dump()
    company["created_at"] = datetime.now(timezone.utc)

    result = await companies_collection.insert_one(company)

    return {
        "message": "Company added successfully!",
        "company_id": str(result.inserted_id)
    }


@app.put("/officer/companies/{company_id}")
async def update_company(
    company_id: str,
    data: CompanyUpdate,
    officer: dict = Depends(get_current_placement_officer)
):

    if not ObjectId.is_valid(company_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid company ID"
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update information provided"
        )

    update_data["updated_at"] = datetime.now(timezone.utc)

    result = await companies_collection.update_one(
        {"_id": ObjectId(company_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Company not found"
        )

    return {
        "message": "Company updated successfully!"
    }


@app.delete("/officer/companies/{company_id}")
async def delete_company(
    company_id: str,
    officer: dict = Depends(get_current_placement_officer)
):

    if not ObjectId.is_valid(company_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid company ID"
        )

    result = await companies_collection.delete_one({
        "_id": ObjectId(company_id)
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Company not found"
        )

    return {
        "message": "Company deleted successfully!"
    }


# ==========================================
# APPLICANT MODELS
# ==========================================

class ApplicantCreate(BaseModel):

    admission_number: str
    opportunity_id: str
    round: str = "Not Started"
    status: str = "In Progress"


class ApplicantUpdate(BaseModel):

    round: Optional[str] = None
    status: Optional[str] = None


# ==========================================
# GET ALL APPLICANTS
# PLACEMENT OFFICER ONLY
# ==========================================

@app.get("/officer/applicants")
async def get_applicants(
    officer: dict = Depends(get_current_placement_officer)
):

    applicants = await applicants_collection.find({}).to_list(
        length=500
    )

    for applicant in applicants:
        applicant["id"] = str(applicant.pop("_id"))

    return {
        "message": "Applicants fetched successfully!",
        "total": len(applicants),
        "applicants": applicants
    }


# ==========================================
# ADD APPLICANT
# PLACEMENT OFFICER ONLY
# ==========================================

@app.post("/officer/applicants")
async def add_applicant(
    data: ApplicantCreate,
    officer: dict = Depends(get_current_placement_officer)
):

    student = await users_collection.find_one({
        "admission_number": data.admission_number,
        "role": "Student"
    })

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    if not ObjectId.is_valid(data.opportunity_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid opportunity ID"
        )

    opportunity = await opportunities_collection.find_one({
        "_id": ObjectId(data.opportunity_id)
    })

    if not opportunity:
        raise HTTPException(
            status_code=404,
            detail="Opportunity not found"
        )

    existing_applicant = await applicants_collection.find_one({
        "admission_number": data.admission_number,
        "opportunity_id": data.opportunity_id
    })

    if existing_applicant:
        raise HTTPException(
            status_code=409,
            detail="Student is already added to this opportunity"
        )

    applicant = {
        "name": student["name"],
        "email": student["email"],
        "admission_number": student["admission_number"],
        "department": student.get("department", ""),
        "phone": student.get("phone", ""),
        "opportunity_id": data.opportunity_id,
        "company": opportunity["company"],
        "role": opportunity["role"],
        "round": data.round,
        "status": data.status,
        "created_at": datetime.now(timezone.utc)
    }

    result = await applicants_collection.insert_one(applicant)

    return {
        "message": "Applicant added successfully!",
        "applicant_id": str(result.inserted_id)
    }


# ==========================================
# UPDATE APPLICANT
# PLACEMENT OFFICER ONLY
# ==========================================

@app.put("/officer/applicants/{applicant_id}")
async def update_applicant(
    applicant_id: str,
    data: ApplicantUpdate,
    officer: dict = Depends(get_current_placement_officer)
):

    if not ObjectId.is_valid(applicant_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid applicant ID"
        )

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update information provided"
        )

    update_data["updated_at"] = datetime.now(timezone.utc)

    result = await applicants_collection.update_one(
        {"_id": ObjectId(applicant_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Applicant not found"
        )

    return {
        "message": "Applicant updated successfully!"
    }


# ==========================================
# DELETE APPLICANT
# PLACEMENT OFFICER ONLY
# ==========================================

@app.delete("/officer/applicants/{applicant_id}")
async def delete_applicant(
    applicant_id: str,
    officer: dict = Depends(get_current_placement_officer)
):

    if not ObjectId.is_valid(applicant_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid applicant ID"
        )

    result = await applicants_collection.delete_one({
        "_id": ObjectId(applicant_id)
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Applicant not found"
        )

    return {
        "message": "Applicant deleted successfully!"
    }


# ==========================================
# STUDENT RESUME ANALYZER
# ==========================================

MAX_RESUME_SIZE = 5 * 1024 * 1024  # 5 MB

# Basic rule-based skill detection.
# This is a working first version, not an external AI model.

RESUME_SKILLS = [
    "Python", "Java", "C", "C++", "C#", "JavaScript", "TypeScript",
    "HTML", "CSS", "React", "Node.js", "FastAPI", "Django", "Flask",
    "SQL", "MySQL", "MongoDB", "PostgreSQL", "Git", "GitHub",
    "REST API", "Machine Learning", "Artificial Intelligence",
    "Data Analysis", "Pandas", "NumPy", "Excel", "Power BI",
    "Communication", "Leadership", "Teamwork", "Problem Solving",
    "Time Management"
]


def extract_resume_text(filename: str, file_bytes: bytes) -> str:
    """Extract readable text from a PDF or DOCX resume."""

    extension = os.path.splitext(filename.lower())[1]

    try:

        if extension == ".pdf":

            reader = PdfReader(io.BytesIO(file_bytes))

            if reader.is_encrypted:

                try:
                    reader.decrypt("")

                except Exception:
                    raise HTTPException(
                        status_code=400,
                        detail="This PDF is password-protected. Please upload an unlocked PDF."
                    )

            pages_text = []

            for page in reader.pages:
                pages_text.append(page.extract_text() or "")

            return "\n".join(pages_text).strip()

        if extension == ".docx":

            document = Document(io.BytesIO(file_bytes))

            paragraphs = [
                paragraph.text for paragraph in document.paragraphs
            ]

            # Also include text from tables.

            for table in document.tables:

                for row in table.rows:

                    paragraphs.append(
                        " ".join(cell.text for cell in row.cells)
                    )

            return "\n".join(paragraphs).strip()

    except HTTPException:
        raise

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="The resume could not be read. Please check the file and try again."
        )

    raise HTTPException(
        status_code=400,
        detail="Unsupported file type. Please upload a PDF or DOCX file."
    )


@app.post("/student/resume/analyze")
async def analyze_student_resume(
    resume: UploadFile = File(...),
    student: dict = Depends(get_current_student)
):

    """
    Accept a student's PDF or DOCX resume and return basic
    rule-based skill detection and improvement suggestions.
    The uploaded file is processed in memory and is not saved.
    """

    filename = resume.filename or ""
    extension = os.path.splitext(filename.lower())[1]

    if extension not in [".pdf", ".docx"]:

        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF or DOCX file."
        )

    file_bytes = await resume.read(MAX_RESUME_SIZE + 1)

    if not file_bytes:

        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(file_bytes) > MAX_RESUME_SIZE:

        raise HTTPException(
            status_code=413,
            detail="File size must be 5 MB or less."
        )

    resume_text = extract_resume_text(filename, file_bytes)

    if len(resume_text.strip()) < 30:

        raise HTTPException(
            status_code=422,
            detail=(
                "No readable resume text was found. If this is a scanned PDF, "
                "please upload a text-based PDF or DOCX file."
            )
        )

    # Match skill names without case sensitivity.

    detected_skills = []
    text_lower = resume_text.lower()

    for skill in RESUME_SKILLS:

        pattern = (
            r"(?<![a-z0-9])"
            + re.escape(skill.lower())
            + r"(?![a-z0-9])"
        )

        if re.search(pattern, text_lower):
            detected_skills.append(skill)

    # Simple content checks.

    section_checks = {

        "Contact information": [
            r"\b(email|e-mail)\b",
            r"\b(phone|mobile|contact)\b"
        ],

        "Education": [
            r"\b(education|academic|qualification)\b"
        ],

        "Skills": [
            r"\b(skills|technical skills|technologies)\b"
        ],

        "Experience or projects": [
            r"\b(experience|internship|project|projects)\b"
        ]
    }

    present_sections = []
    missing_sections = []

    for section, patterns in section_checks.items():

        if any(
            re.search(pattern, text_lower)
            for pattern in patterns
        ):

            present_sections.append(section)

        else:
            missing_sections.append(section)

    suggestions = []

    if not detected_skills:

        suggestions.append(
            "Add a clearly labelled Skills section with relevant skills you can demonstrate."
        )

    else:

        suggestions.append(
            "Keep your Skills section focused on technologies and abilities relevant to each role."
        )

    if "Experience or projects" in missing_sections:

        suggestions.append(
            "Consider adding academic projects, internships, or practical work you have completed."
        )

    if "Education" in missing_sections:

        suggestions.append(
            "Add an Education section with your course, institution, and relevant details."
        )

    if "Contact information" in missing_sections:

        suggestions.append(
            "Make sure your resume includes professional contact information."
        )

    if len(resume_text.split()) < 100:

        suggestions.append(
            "Your resume text is quite short. Consider adding relevant project details and responsibilities where appropriate."
        )

    if not suggestions:

        suggestions.append(
            "Review the resume for clear formatting, accurate details, and relevance to the role."
        )

    return {

        "message": "Resume analyzed successfully.",
        "student": student.get("name", ""),
        "filename": filename,
        "word_count": len(resume_text.split()),
        "detected_skills": detected_skills,
        "present_sections": present_sections,
        "missing_sections": missing_sections,
        "suggestions": suggestions,
        "analysis_type": "Basic rule-based analysis"
    }
