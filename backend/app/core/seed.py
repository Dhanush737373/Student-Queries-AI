import json
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import get_password_hash
from app.models.models import (
    User, StudentProfile, Document, DocumentChunk, Notice, Opportunity,
    Grievance, Department, Faculty, CampusFacility, AcademicSchedule,
    ExamInfo, Assignment
)
from app.services.rag_service import chunk_text, generate_embedding

def seed_database(db: Session):
    # Check if admin already exists
    admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
    if not admin:
        admin = User(
            email=settings.ADMIN_EMAIL,
            hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
            full_name="University Administrator",
            role="admin"
        )
        db.add(admin)
        db.commit()

    # Check if demo student exists
    student = db.query(User).filter(User.email == "student@college.edu").first()
    if not student:
        student = User(
            email="student@college.edu",
            hashed_password=get_password_hash("Student@123"),
            full_name="Dhanush Kumar",
            role="student"
        )
        db.add(student)
        db.commit()
        db.refresh(student)

        profile = StudentProfile(
            user_id=student.id,
            roll_number="21CS042",
            department="Computer Science & Engineering",
            semester=5,
            cgpa=8.84,
            attendance_records=json.dumps({
                "Data Structures & Algorithms": {"attended": 38, "total": 42},
                "Database Management Systems": {"attended": 32, "total": 35},
                "Computer Networks": {"attended": 28, "total": 40},
                "Operating Systems": {"attended": 35, "total": 40},
                "Theory of Computation": {"attended": 22, "total": 32}
            }),
            enrolled_courses=json.dumps([
                "Data Structures & Algorithms",
                "Database Management Systems",
                "Computer Networks",
                "Operating Systems",
                "Theory of Computation"
            ])
        )
        db.add(profile)
        db.commit()

    # Seed Departments
    if db.query(Department).count() == 0:
        departments_data = [
            Department(
                name="Computer Science & Engineering",
                code="CSE",
                head_of_dept="Dr. Rajesh Raman",
                contact_email="hod.cse@college.edu",
                phone="+91 80 2345 6701",
                location="Academic Block A, 3rd Floor",
                description="Department of Computer Science & Engineering offering B.Tech, M.Tech, and Ph.D programs."
            ),
            Department(
                name="Electronics & Communication Engineering",
                code="ECE",
                head_of_dept="Dr. Ananya Sharma",
                contact_email="hod.ece@college.edu",
                phone="+91 80 2345 6702",
                location="Academic Block B, 2nd Floor",
                description="Leading research in Signal Processing, VLSI, and Wireless Embedded Systems."
            ),
            Department(
                name="Mechanical Engineering",
                code="ME",
                head_of_dept="Dr. Vikram Sen",
                contact_email="hod.mech@college.edu",
                phone="+91 80 2345 6703",
                location="Workshop Complex, Ground Floor",
                description="Specializing in Thermal Systems, Robotics, and Advanced Manufacturing."
            ),
            Department(
                name="Information Science & Engineering",
                code="ISE",
                head_of_dept="Dr. Meera Nambiar",
                contact_email="hod.ise@college.edu",
                phone="+91 80 2345 6704",
                location="Academic Block A, 4th Floor",
                description="Focus on Machine Learning, Cloud Systems, and Cyber Security."
            )
        ]
        db.add_all(departments_data)
        db.commit()

    # Seed Faculty
    if db.query(Faculty).count() == 0:
        cse = db.query(Department).filter(Department.code == "CSE").first()
        ece = db.query(Department).filter(Department.code == "ECE").first()
        faculty_data = [
            Faculty(
                department_id=cse.id,
                name="Dr. Rajesh Raman",
                designation="Professor & HOD",
                email="r.raman@college.edu",
                office_room="A-301",
                office_hours="Mon & Wed: 2:00 PM - 4:00 PM",
                research_interests="High Performance Computing, Distributed Systems"
            ),
            Faculty(
                department_id=cse.id,
                name="Prof. Sunita Iyer",
                designation="Associate Professor",
                email="s.iyer@college.edu",
                office_room="A-312",
                office_hours="Tue & Thu: 10:00 AM - 12:00 PM",
                research_interests="Database Systems, Query Optimization, Big Data"
            ),
            Faculty(
                department_id=cse.id,
                name="Dr. Arvind Varma",
                designation="Assistant Professor",
                email="a.varma@college.edu",
                office_room="A-315",
                office_hours="Daily: 3:30 PM - 4:30 PM",
                research_interests="Artificial Intelligence, Computer Vision"
            ),
            Faculty(
                department_id=ece.id,
                name="Dr. Ananya Sharma",
                designation="Professor & HOD",
                email="a.sharma@college.edu",
                office_room="B-201",
                office_hours="Mon & Fri: 11:00 AM - 1:00 PM",
                research_interests="VLSI Architecture, Digital Signal Processing"
            ),
            Faculty(
                department_id=ece.id,
                name="Prof. Karthik Rao",
                designation="Assistant Professor",
                email="k.rao@college.edu",
                office_room="B-208",
                office_hours="Wed & Fri: 2:00 PM - 3:30 PM",
                research_interests="Embedded IoT, Microcontrollers, Wireless Sensor Networks"
            )
        ]
        db.add_all(faculty_data)
        db.commit()

    # Seed Campus Facilities
    if db.query(CampusFacility).count() == 0:
        facilities_data = [
            CampusFacility(
                name="Central Library & Knowledge Hub",
                category="library",
                building="Dr. APJ Abdul Kalam Library Building",
                room_number="Levels 1 - 3",
                open_hours="Mon-Fri: 8:00 AM - 10:00 PM | Sat-Sun: 9:00 AM - 5:00 PM",
                contact_person="Mr. R. Raghavan (Chief Librarian)",
                description="Over 85,000 volumes, 120 subscribed journals, high-speed Wi-Fi study cubicles, and 24/7 digital repository access."
            ),
            CampusFacility(
                name="Alan Turing High-Performance Computing Lab",
                category="lab",
                building="Academic Block A",
                room_number="A-104",
                open_hours="Mon-Sat: 8:30 AM - 8:00 PM",
                contact_person="Ms. Priya Sen (Lab In-charge)",
                description="80 Intel Xeon workstations with NVIDIA RTX GPUs, configured for Machine Learning, Deep Learning, and Cloud Simulation."
            ),
            CampusFacility(
                name="Advanced IoT & Embedded Systems Lab",
                category="lab",
                building="Academic Block B",
                room_number="B-110",
                open_hours="Mon-Fri: 9:00 AM - 5:30 PM",
                contact_person="Mr. Suresh Gowda",
                description="Equipped with FPGA development boards, Raspberry Pi 5 kits, oscilloscopes, and PCB prototyping machines."
            ),
            CampusFacility(
                name="Student Health & Wellness Care Center",
                category="health_center",
                building="Student Amenity Center",
                room_number="Ground Floor, Room G-05",
                open_hours="24/7 Emergency Care | Doctor Consultation: 9:00 AM - 6:00 PM",
                contact_person="Dr. K. Srinivas (Resident Medical Officer)",
                description="Emergency triage beds, basic diagnostic pharmacy, 24/7 ambulance support, and student counselling psychological helpline."
            ),
            CampusFacility(
                name="Main Food Court & Cafeteria",
                category="canteen",
                building="Central Pavilion",
                room_number="Pavilion Plaza",
                open_hours="Daily: 7:30 AM - 10:30 PM",
                contact_person="Mr. Thomas Mathew (F&B Manager)",
                description="Hygienic vegetarian and non-vegetarian food counters, fresh fruit juice bar, bakery, and subsidized student meal plans."
            ),
            CampusFacility(
                name="Indoor Sports Complex & Gymnasium",
                category="sports",
                building="Vivekananda Sports Arena",
                room_number="Arena Block",
                open_hours="Daily: 6:00 AM - 9:00 AM & 4:30 PM - 9:00 PM",
                contact_person="Coach Sandeep Patil (Physical Director)",
                description="Badminton courts, table tennis arena, Olympic-grade wooden squash court, and fully equipped modern fitness gym."
            )
        ]
        db.add_all(facilities_data)
        db.commit()

    # Seed Approved College Documents for RAG
    if db.query(Document).count() == 0:
        docs_to_seed = [
            {
                "title": "Academic Regulations and Grading System 2026",
                "filename": "Academic_Regulations_2026.pdf",
                "category": "academic",
                "text": """UNIVERSITY ACADEMIC REGULATIONS 2026
1. Grading System:
The university follows a 10-point Relative Letter Grading system:
- O (Outstanding): 10 grade points (Marks >= 90%)
- A+ (Excellent): 9 grade points (Marks 80-89%)
- A (Very Good): 8 grade points (Marks 70-79%)
- B+ (Good): 7 grade points (Marks 60-69%)
- B (Above Average): 6 grade points (Marks 50-59%)
- C (Pass): 5 grade points (Marks 40-49%)
- F (Fail): 0 grade points (Marks < 40%)
Minimum CGPA requirement for graduation is 5.00 with zero active backlogs. Total credits required for B.Tech degree is 160 credits.

2. Makeup Examinations and Re-evaluation:
A student securing an F grade can appear for supplementary examinations held at the end of each semester.
Re-evaluation applications must be submitted within 7 calendar days of results announcement along with a fee of Rs. 600 per paper via the student ERP portal.

3. Dean's Honour List:
Students with a semester SGPA of 9.20 and above without any disciplinary citations are awarded the Dean's Commendation Certificate."""
            },
            {
                "title": "Attendance Policy and Shortage Regulations",
                "filename": "Attendance_Policy_2026.pdf",
                "category": "academic",
                "text": """ATTENDANCE RULES AND CONDONATION NORMS
1. Mandatory Attendance Threshold:
Every student is strictly required to maintain a minimum of 75% attendance in each registered theory, tutorial, and practical course to be eligible to appear for the End Semester Examinations.

2. Medical Condonation (65% to 75%):
If a student's attendance falls between 65% and 74.99% due to genuine medical grounds or sanctioned university extracurricular/sports representation:
- The student must submit an official medical certificate or sports sanction letter within 3 working days of resumption of classes to the Department Office.
- The Dean of Academic Affairs may grant attendance condonation upon payment of a prescribed condonation fee of Rs. 500 per course.

3. Critical Shortage and Detention (<65%):
Students securing below 65% aggregate attendance in any course are NOT eligible for condonation under any circumstances.
Such students are awarded an FA (Failure due to Attendance Shortage) grade and are detained from the final examination of that subject. Detained students must re-register for the course in a subsequent semester or summer term."""
            },
            {
                "title": "Campus Examination Code and Malpractice Guidelines",
                "filename": "Exam_Guidelines_2026.pdf",
                "category": "academic",
                "text": """CAMPUS EXAMINATION GUIDELINES AND INTEGRITY CODE
1. Hall Entry Rules:
Students must occupy their allocated seats 10 minutes prior to exam commencement. No candidate will be admitted into the examination hall after 15 minutes from the scheduled start time.
Carrying the Physical Student Identity Card and Exam Hall Ticket is mandatory for entry.

2. Prohibited Items:
Smartphones, programmable calculators, smartwatches, Bluetooth devices, and loose paper notes are strictly prohibited inside the examination hall.
Possession of prohibited electronic devices, even in switched-off state, constitutes a Level-1 Malpractice offence.

3. Penalties for Malpractice:
- Level 1 (Possession of unauthorized material): Immediate cancellation of the current course examination paper and award of F grade.
- Level 2 (Copying or assisting another student): Cancellation of all examination papers in the current semester.
- Level 3 (Impersonation or tampering): Debarment from the university for a minimum of one academic year."""
            },
            {
                "title": "Tuition Fees, Concessions and Merit Scholarships",
                "filename": "Fee_and_Scholarship_Norms.pdf",
                "category": "administrative",
                "text": """TUITION FEES, PAYMENT SCHEDULE AND SCHOLARSHIPS
1. Semester Fee Payment Schedule:
Semester tuition fees must be cleared through the online ERP gateway on or before the designated fee deadline (typically 15 days before the semester start date).
A late penalty of Rs. 100 per day is charged for delays up to 10 days. Beyond 10 days, student portal access is temporarily frozen.

2. University Merit Scholarships:
- Category A (Top 5% in each branch): 50% tuition fee waiver for the subsequent academic year, provided CGPA is >= 9.00 with zero active backlogs.
- Category B (Merit-cum-Means): Full or partial waiver for students whose family annual income is below Rs. 3,50,000 with a minimum CGPA of 7.50.
Applications for scholarships open annually in the month of August through the Student Welfare Portal.

3. Refund Policy:
Refund requests upon withdrawal follow UGC guidelines: 100% refund (minus Rs. 1000 processing fee) if withdrawal is notified 15 days before formal class commencement."""
            },
            {
                "title": "Campus Hostel Code of Conduct and Leave Rules",
                "filename": "Hostel_Code_of_Conduct.pdf",
                "category": "campus",
                "text": """CAMPUS HOSTEL REGULATIONS AND RESIDENTIAL CODE
1. Timings and Curfew:
The campus hostel gates close at 9:30 PM on weekdays (Sunday to Thursday) and 10:30 PM on Fridays and Saturdays.
Biometric attendance is logged between 9:00 PM and 10:00 PM every evening.

2. Night-Out and Leave Permission:
Students desiring to leave campus overnight must submit a digital leave request on the Hostel ERP portal at least 24 hours in advance.
All night-out permissions require verified digital confirmation or SMS/call approval from the registered parent/guardian.
Unauthorized night absence attracts a disciplinary fine of Rs. 1000 and mandatory parental reporting.

3. Room Amenities and Maintenance:
Cooking inside dorm rooms, heating coils, and high-wattage air conditioners are strictly forbidden. Laundry facilities operate from 6:00 AM to 9:00 PM daily."""
            }
        ]

        for item in docs_to_seed:
            doc = Document(
                title=item["title"],
                filename=item["filename"],
                category=item["category"],
                uploaded_by="admin"
            )
            db.add(doc)
            db.commit()
            db.refresh(doc)

            chunks = chunk_text(item["text"])
            for idx, c in enumerate(chunks):
                emb = generate_embedding(c)
                chunk_obj = DocumentChunk(
                    document_id=doc.id,
                    chunk_index=idx,
                    chunk_text=c,
                    embedding=json.dumps(emb),
                    metadata_json=json.dumps({"title": item["title"], "category": item["category"]})
                )
                db.add(chunk_obj)
        db.commit()

    # Seed Notices
    if db.query(Notice).count() == 0:
        notices_data = [
            Notice(
                title="Mid-Semester Examinations Schedule - Odd Semester 2026",
                original_filename="MidSem_Timetable_2026.pdf",
                summary="Mid-semester examinations for all B.Tech 3rd, 5th, and 7th semester students will be conducted from October 12 to October 20, 2026. Two sessions daily.",
                important_dates=json.dumps(["2026-10-12 (Exams Begin)", "2026-10-20 (Exams Conclude)"]),
                deadlines=json.dumps(["Admit card download deadline: 2026-10-09"]),
                eligibility="All enrolled 3rd, 5th, and 7th semester students with >= 75% attendance.",
                venue="Academic Block A & B Exam Halls",
                required_actions=json.dumps([
                    "Download digital hall ticket from ERP",
                    "Verify exam hall seating chart 30 mins before start",
                    "Bring physical student ID card"
                ]),
                is_urgent=True
            ),
            Notice(
                title="Smart India Hackathon (SIH) 2026 - Internal College Screening",
                original_filename="SIH_2026_Screening.pdf",
                summary="Internal selection round for Smart India Hackathon 2026 teams. Top 35 teams will be nominated to represent the college at the national level.",
                important_dates=json.dumps(["2026-10-25 (Internal Pitch Day)", "2026-11-05 (Final Nominations)"]),
                deadlines=json.dumps(["Team Registration Deadline: 2026-10-20 11:59 PM"]),
                eligibility="Teams of 6 students (at least 1 female teammate mandatory as per SIH guidelines).",
                venue="Auditorium & Innovation Incubation Center",
                required_actions=json.dumps([
                    "Form team of 6 members",
                    "Select problem statement from SIH portal",
                    "Submit 3-slide PPT to sih2026@college.edu"
                ]),
                is_urgent=False
            ),
            Notice(
                title="Scholarship Application Window for Academic Year 2026-27",
                original_filename="Scholarship_Notice_2026.pdf",
                summary="Applications are invited for Merit-cum-Means and National Scholarship Portal (NSP) grants for the academic year 2026-27.",
                important_dates=json.dumps(["2026-10-01 (Portal Opens)", "2026-11-15 (Document Verification)"]),
                deadlines=json.dumps(["Online Application Last Date: 2026-11-10"]),
                eligibility="Minimum CGPA 7.50 with annual household income under 3.5 Lakhs.",
                venue="Dean of Student Welfare Office, Block C Room 102",
                required_actions=json.dumps([
                    "Submit online form on Student Portal",
                    "Submit physical copy of income certificate and mark sheets to DSW Office"
                ]),
                is_urgent=False
            )
        ]
        db.add_all(notices_data)
        db.commit()

    # Seed Opportunities
    if db.query(Opportunity).count() == 0:
        opportunities_data = [
            Opportunity(
                title="Google Summer of Code (GSoC) 2026 Mentorship",
                type="internship",
                organizer="Google Open Source",
                deadline="April 2, 2026",
                eligibility="Open to all university students enrolled in post-secondary education.",
                required_skills=json.dumps(["Git", "Python", "C++", "Open Source Contribution"]),
                stipend_or_prize="USD $1,500 - $3,000 stipend depending on project size",
                link="https://summerofcode.withgoogle.com",
                is_active=True
            ),
            Opportunity(
                title="Smart India Hackathon 2026 - Hardware & Software Edition",
                type="hackathon",
                organizer="Ministry of Education & AICTE",
                deadline="October 20, 2026",
                eligibility="Teams of 6 students from recognized technical institutions.",
                required_skills=json.dumps(["Full Stack Web/Mobile", "AI/ML", "IoT / Hardware Prototyping"]),
                stipend_or_prize="INR 1,00,000 cash prize per problem statement",
                link="https://sih.gov.in",
                is_active=True
            ),
            Opportunity(
                title="AWS Cloud Architecture & DevOps Summer Internship 2026",
                type="internship",
                organizer="Amazon Web Services",
                deadline="November 30, 2026",
                eligibility="Pre-final year B.Tech students (Class of 2027) with CGPA >= 7.50.",
                required_skills=json.dumps(["Linux", "Networking", "Python / Java", "Cloud Concepts"]),
                stipend_or_prize="INR 85,000 per month + Relocation assistance",
                link="https://amazon.jobs/students",
                is_active=True
            ),
            Opportunity(
                title="National Merit & Girls in STEM Excellence Scholarship",
                type="scholarship",
                organizer="Department of Science & Technology (DST)",
                deadline="December 15, 2026",
                eligibility="Female undergraduate students pursuing Engineering with CGPA >= 8.0.",
                required_skills=json.dumps(["Academic Excellence", "Leadership"]),
                stipend_or_prize="INR 50,000 per annum till degree completion",
                link="https://scholarships.gov.in",
                is_active=True
            ),
            Opportunity(
                title="IEEE Robotics & Autonomous Systems Workshop",
                type="workshop",
                organizer="IEEE Student Branch",
                deadline="October 28, 2026",
                eligibility="All 1st to 4th year undergraduate engineering students.",
                required_skills=json.dumps(["Basic Electronics", "C/Python Programming"]),
                stipend_or_prize="Certificate of Excellence & Kit for top 3 teams",
                link="https://ieee.org/events",
                is_active=True
            )
        ]
        db.add_all(opportunities_data)
        db.commit()

    # Seed Academic Timetable
    if db.query(AcademicSchedule).count() == 0:
        schedules_data = [
            AcademicSchedule(
                department="Computer Science & Engineering",
                semester=5,
                subject="Data Structures & Algorithms",
                day_of_week="Monday",
                time_slot="09:00 AM - 10:00 AM",
                room="Room A-201",
                faculty_name="Prof. Sunita Iyer",
                type="Lecture"
            ),
            AcademicSchedule(
                department="Computer Science & Engineering",
                semester=5,
                subject="Database Management Systems",
                day_of_week="Monday",
                time_slot="10:15 AM - 11:15 AM",
                room="Room A-201",
                faculty_name="Dr. Rajesh Raman",
                type="Lecture"
            ),
            AcademicSchedule(
                department="Computer Science & Engineering",
                semester=5,
                subject="Operating Systems Lab",
                day_of_week="Monday",
                time_slot="01:30 PM - 03:30 PM",
                room="Turing Lab A-104",
                faculty_name="Dr. Arvind Varma",
                type="Lab"
            ),
            AcademicSchedule(
                department="Computer Science & Engineering",
                semester=5,
                subject="Computer Networks",
                day_of_week="Tuesday",
                time_slot="09:00 AM - 10:00 AM",
                room="Room A-201",
                faculty_name="Prof. Sunita Iyer",
                type="Lecture"
            ),
            AcademicSchedule(
                department="Computer Science & Engineering",
                semester=5,
                subject="Theory of Computation",
                day_of_week="Tuesday",
                time_slot="11:30 AM - 12:30 PM",
                room="Room A-202",
                faculty_name="Dr. Arvind Varma",
                type="Lecture"
            )
        ]
        db.add_all(schedules_data)
        db.commit()

    # Seed Exam Information
    if db.query(ExamInfo).count() == 0:
        exams_data = [
            ExamInfo(
                department="Computer Science & Engineering",
                semester=5,
                subject="Data Structures & Algorithms",
                exam_date="2026-10-12",
                time_slot="09:30 AM - 12:30 PM",
                room="Hall A-301",
                syllabus_topics="Trees, Graphs, Disjoint Sets, Dynamic Programming, Greedy Algorithms"
            ),
            ExamInfo(
                department="Computer Science & Engineering",
                semester=5,
                subject="Database Management Systems",
                exam_date="2026-10-14",
                time_slot="09:30 AM - 12:30 PM",
                room="Hall A-301",
                syllabus_topics="Relational Algebra, SQL, Normalization (1NF to BCNF), Concurrency Control & ACID"
            ),
            ExamInfo(
                department="Computer Science & Engineering",
                semester=5,
                subject="Computer Networks",
                exam_date="2026-10-16",
                time_slot="09:30 AM - 12:30 PM",
                room="Hall A-302",
                syllabus_topics="OSI & TCP/IP models, Flow Control, Routing Algorithms, TCP vs UDP, DNS & HTTP"
            )
        ]
        db.add_all(exams_data)
        db.commit()

    # Seed Assignments
    if db.query(Assignment).count() == 0:
        assignments_data = [
            Assignment(
                department="Computer Science & Engineering",
                semester=5,
                subject="Database Management Systems",
                title="E-Commerce Database Schema Design & Normalization",
                description="Design an ER diagram and convert it to relational tables up to BCNF for an online retail marketplace. Include 10 complex SQL queries with indexing.",
                due_date="2026-10-28",
                max_marks=20
            ),
            Assignment(
                department="Computer Science & Engineering",
                semester=5,
                subject="Operating Systems",
                title="Process Scheduling & Memory Management Simulation",
                description="Implement Round Robin (RR) and Shortest Job First (SJF) scheduling algorithms in C/C++ and benchmark average turnaround and waiting times.",
                due_date="2026-11-04",
                max_marks=25
            )
        ]
        db.add_all(assignments_data)
        db.commit()
