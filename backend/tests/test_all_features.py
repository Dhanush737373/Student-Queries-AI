import pytest

def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_student_registration_and_login(client):
    # Register new student
    register_payload = {
        "email": "freshman@college.edu",
        "password": "Password@123",
        "full_name": "Freshman Student",
        "roll_number": "26CS099",
        "department": "Computer Science & Engineering",
        "semester": 1
    }
    reg_res = client.post("/api/auth/register", json=register_payload)
    assert reg_res.status_code == 200
    data = reg_res.json()
    assert "access_token" in data
    assert data["role"] == "student"

    # Login
    login_payload = {
        "email": "freshman@college.edu",
        "password": "Password@123"
    }
    log_res = client.post("/api/auth/login", json=login_payload)
    assert log_res.status_code == 200
    token = log_res.json()["access_token"]

    # Verify Profile
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["full_name"] == "Freshman Student"
    assert me_res.json()["role"] == "student"

def test_admin_role_security_protection(client):
    # Log in as normal student
    log_res = client.post("/api/auth/login", json={"email": "student@college.edu", "password": "Student@123"})
    student_token = log_res.json()["access_token"]
    student_headers = {"Authorization": f"Bearer {student_token}"}

    # Student trying to access admin stats -> MUST BE FORBIDDEN (403)
    admin_res = client.get("/api/admin/stats", headers=student_headers)
    assert admin_res.status_code == 403

    # Admin Login
    admin_log = client.post("/api/auth/admin-login", json={"email": "admin@college.edu", "password": "Admin@Secure2026"})
    assert admin_log.status_code == 200
    admin_token = admin_log.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Admin accessing admin stats -> 200 OK
    stats_res = client.get("/api/admin/stats", headers=admin_headers)
    assert stats_res.status_code == 200
    assert "total_students" in stats_res.json()

def test_attendance_calculator(client):
    # Case 1: Student with 32 attended out of 40 (80%), target 75%
    req1 = {"attended_classes": 32, "total_classes": 40, "target_percentage": 75.0}
    res1 = client.post("/api/academic/attendance/calculate", json=req1)
    assert res1.status_code == 200
    data1 = res1.json()
    assert data1["current_percentage"] == 80.0
    assert data1["status"] == "On Track"
    assert data1["bunks_available"] >= 2

    # Case 2: Student with 20 attended out of 35 (57.14%), target 75%
    req2 = {"attended_classes": 20, "total_classes": 35, "target_percentage": 75.0}
    res2 = client.post("/api/academic/attendance/calculate", json=req2)
    assert res2.status_code == 200
    data2 = res2.json()
    assert data2["current_percentage"] < 65.0
    assert data2["status"] == "Critical Shortage"
    assert data2["classes_needed"] > 0

def test_rag_chatbot_with_grounded_answer(client):
    log_res = client.post("/api/auth/login", json={"email": "student@college.edu", "password": "Student@123"})
    token = log_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Question about attendance rules that exists in seeded documents
    chat_payload = {"message": "What happens if my attendance is below 65 percent?"}
    chat_res = client.post("/api/chat/message", json=chat_payload, headers=headers)
    assert chat_res.status_code == 200
    res_data = chat_res.json()
    assert res_data["ai_response"]["is_grounded"] is True
    assert len(res_data["ai_response"]["sources"]) > 0
    assert "Attendance" in res_data["ai_response"]["sources"][0]["title"]
    assert "conv_id" not in res_data or res_data["conversation_id"] > 0

def test_grievance_submission_and_tracking(client):
    log_res = client.post("/api/auth/login", json={"email": "student@college.edu", "password": "Student@123"})
    token = log_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Submit Grievance
    g_payload = {
        "category": "infrastructure",
        "title": "Air Conditioner malfunctioning in Alan Turing Lab",
        "description": "The AC unit in Lab A-104 is producing high noise and not cooling properly during afternoon sessions."
    }
    submit_res = client.post("/api/grievances/submit", json=g_payload, headers=headers)
    assert submit_res.status_code == 200
    g_data = submit_res.json()
    tracking_id = g_data["tracking_id"]
    assert tracking_id.startswith("GRV-")
    assert g_data["status"] == "Pending"

    # Track by ID
    track_res = client.get(f"/api/grievances/track/{tracking_id}")
    assert track_res.status_code == 200
    assert track_res.json()["title"] == g_payload["title"]

def test_campus_services_and_notices(client):
    # Departments
    dept_res = client.get("/api/campus/departments")
    assert dept_res.status_code == 200
    assert len(dept_res.json()) >= 1

    # Faculty
    fac_res = client.get("/api/campus/faculty?search=Raman")
    assert fac_res.status_code == 200
    assert len(fac_res.json()) >= 1

    # Facilities
    facility_res = client.get("/api/campus/facilities?category=library")
    assert facility_res.status_code == 200
    assert len(facility_res.json()) >= 1

    # Notices
    notices_res = client.get("/api/notices/")
    assert notices_res.status_code == 200
    assert len(notices_res.json()) >= 1

    # Opportunities
    opp_res = client.get("/api/opportunities/?type=hackathon")
    assert opp_res.status_code == 200
    assert len(opp_res.json()) >= 1
