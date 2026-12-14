import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="student", nullable=False)  # "student" or "admin"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")
    grievances = relationship("Grievance", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    roll_number = Column(String(50), unique=True, index=True, nullable=True)
    department = Column(String(100), default="Computer Science & Engineering")
    semester = Column(Integer, default=5)
    cgpa = Column(Float, default=8.65)
    attendance_records = Column(Text, default="{}")  # JSON string of subject wise attendance
    enrolled_courses = Column(Text, default="[]")    # JSON list of subjects

    user = relationship("User", back_populates="profile")


class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), default="New Query Session")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="conversations")
    messages = relationship("ChatMessage", back_populates="conversation", cascade="all, delete-orphan")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False)
    sender = Column(String(20), nullable=False)  # "user" or "ai"
    message = Column(Text, nullable=False)
    sources = Column(Text, default="[]")  # JSON list of source citations
    query_category = Column(String(50), default="general")  # "academic", "administrative", "campus", "general"
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    conversation = relationship("Conversation", back_populates="messages")


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=True)
    category = Column(String(100), default="academic_regulations")
    uploaded_by = Column(String(100), default="admin")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    chunk_text = Column(Text, nullable=False)
    embedding = Column(Text, nullable=True)  # JSON-serialized vector array for universal compatibility
    metadata_json = Column(Text, default="{}")

    document = relationship("Document", back_populates="chunks")


class Notice(Base):
    __tablename__ = "notices"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=True)
    summary = Column(Text, nullable=False)
    important_dates = Column(Text, default="[]")      # JSON array of dates
    deadlines = Column(Text, default="[]")            # JSON array of deadlines
    eligibility = Column(Text, nullable=True)
    venue = Column(String(255), nullable=True)
    required_actions = Column(Text, default="[]")     # JSON array of actions
    is_urgent = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    type = Column(String(50), nullable=False)  # "hackathon", "internship", "scholarship", "workshop", "competition"
    organizer = Column(String(255), nullable=False)
    deadline = Column(String(100), nullable=False)
    eligibility = Column(Text, nullable=False)
    required_skills = Column(Text, default="[]")  # JSON array
    stipend_or_prize = Column(String(100), nullable=True)
    link = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Grievance(Base):
    __tablename__ = "grievances"

    id = Column(Integer, primary_key=True, index=True)
    tracking_id = Column(String(50), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    category = Column(String(100), nullable=False)  # "academic", "infrastructure", "hostel", "fees_admin", "harassment", "other"
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(50), default="Pending")  # "Pending", "In Review", "Resolved", "Escalated"
    admin_response = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="grievances")


class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    code = Column(String(20), unique=True, nullable=False)
    head_of_dept = Column(String(255), nullable=False)
    contact_email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    location = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)

    faculty_members = relationship("Faculty", back_populates="department", cascade="all, delete-orphan")


class Faculty(Base):
    __tablename__ = "faculty"

    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    name = Column(String(255), nullable=False)
    designation = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False)
    office_room = Column(String(100), nullable=False)
    office_hours = Column(String(255), nullable=False)
    research_interests = Column(Text, nullable=True)

    department = relationship("Department", back_populates="faculty_members")


class CampusFacility(Base):
    __tablename__ = "campus_facilities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False)  # "library", "lab", "classroom", "sports", "canteen", "health_center", "hostel"
    building = Column(String(255), nullable=False)
    room_number = Column(String(100), nullable=True)
    open_hours = Column(String(255), nullable=False)
    contact_person = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)


class AcademicSchedule(Base):
    __tablename__ = "academic_schedules"

    id = Column(Integer, primary_key=True, index=True)
    department = Column(String(100), nullable=False)
    semester = Column(Integer, nullable=False)
    subject = Column(String(255), nullable=False)
    day_of_week = Column(String(20), nullable=False)  # Monday - Friday
    time_slot = Column(String(50), nullable=False)
    room = Column(String(50), nullable=False)
    faculty_name = Column(String(255), nullable=False)
    type = Column(String(50), default="Lecture")  # "Lecture", "Lab", "Tutorial"


class ExamInfo(Base):
    __tablename__ = "exam_info"

    id = Column(Integer, primary_key=True, index=True)
    department = Column(String(100), nullable=False)
    semester = Column(Integer, nullable=False)
    subject = Column(String(255), nullable=False)
    exam_date = Column(String(50), nullable=False)
    time_slot = Column(String(50), nullable=False)
    room = Column(String(50), nullable=False)
    syllabus_topics = Column(Text, nullable=True)


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    department = Column(String(100), nullable=False)
    semester = Column(Integer, nullable=False)
    subject = Column(String(255), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(String(50), nullable=False)
    max_marks = Column(Integer, default=20)


class UnansweredQuery(Base):
    __tablename__ = "unanswered_queries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    query_text = Column(Text, nullable=False)
    category = Column(String(50), default="general")
    status = Column(String(50), default="Pending")  # "Pending", "Answered"
    escalated_at = Column(DateTime, default=datetime.datetime.utcnow)
    resolved_answer = Column(Text, nullable=True)
