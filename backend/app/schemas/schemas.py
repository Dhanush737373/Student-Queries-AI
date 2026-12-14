from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

# Auth & User
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    roll_number: Optional[str] = None
    department: Optional[str] = "Computer Science & Engineering"
    semester: Optional[int] = 5

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    full_name: str
    email: str

class StudentProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    roll_number: Optional[str]
    department: str
    semester: int
    cgpa: float
    attendance_records: Any
    enrolled_courses: Any

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    profile: Optional[StudentProfileOut] = None

# Chatbot
class MessageCreate(BaseModel):
    message: str
    conversation_id: Optional[int] = None

class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    conversation_id: int
    sender: str
    message: str
    sources: List[Dict[str, Any]] = []
    query_category: str
    created_at: datetime

class ConversationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[MessageOut] = []

class EscalateQueryRequest(BaseModel):
    query_text: str
    category: Optional[str] = "academic"

# Notices
class NoticeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    original_filename: Optional[str]
    summary: str
    important_dates: List[str] = []
    deadlines: List[str] = []
    eligibility: Optional[str]
    venue: Optional[str]
    required_actions: List[str] = []
    is_urgent: bool
    created_at: datetime

# Opportunities
class OpportunityCreate(BaseModel):
    title: str
    type: str
    organizer: str
    deadline: str
    eligibility: str
    required_skills: List[str] = []
    stipend_or_prize: Optional[str] = None
    link: Optional[str] = None

class OpportunityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    type: str
    organizer: str
    deadline: str
    eligibility: str
    required_skills: List[str] = []
    stipend_or_prize: Optional[str]
    link: Optional[str]
    is_active: bool
    created_at: datetime

# Grievances
class GrievanceCreate(BaseModel):
    category: str
    title: str
    description: str

class GrievanceStatusUpdate(BaseModel):
    status: str
    admin_response: Optional[str] = None

class GrievanceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tracking_id: str
    user_id: int
    category: str
    title: str
    description: str
    status: str
    admin_response: Optional[str]
    created_at: datetime
    updated_at: datetime
    user_name: Optional[str] = None

# Campus Services
class DepartmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    code: str
    head_of_dept: str
    contact_email: str
    phone: Optional[str]
    location: str
    description: Optional[str]

class FacultyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    designation: str
    email: str
    office_room: str
    office_hours: str
    research_interests: Optional[str]
    department_name: Optional[str] = None

class CampusFacilityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str
    building: str
    room_number: Optional[str]
    open_hours: str
    contact_person: Optional[str]
    description: Optional[str]

# Academic
class AttendanceCalcRequest(BaseModel):
    attended_classes: int
    total_classes: int
    target_percentage: float = 75.0

class AttendanceCalcResponse(BaseModel):
    current_percentage: float
    target_percentage: float
    status: str
    classes_needed: int
    bunks_available: int
    message: str

class AcademicScheduleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    department: str
    semester: int
    subject: str
    day_of_week: str
    time_slot: str
    room: str
    faculty_name: str
    type: str

class ExamInfoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    department: str
    semester: int
    subject: str
    exam_date: str
    time_slot: str
    room: str
    syllabus_topics: Optional[str]

class AssignmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    department: str
    semester: int
    subject: str
    title: str
    description: Optional[str]
    due_date: str
    max_marks: int

# Admin Stats
class AdminStatsOut(BaseModel):
    total_students: int
    total_documents: int
    total_notices: int
    total_opportunities: int
    pending_grievances: int
    unanswered_queries: int
    total_conversations: int

class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    filename: str
    category: str
    uploaded_by: str
    created_at: datetime
    chunks_count: int

class UnansweredQueryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    query_text: str
    category: str
    status: str
    escalated_at: datetime
    resolved_answer: Optional[str]
