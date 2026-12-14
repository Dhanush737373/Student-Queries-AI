import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  User,
  GraduationCap,
  Mail,
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock
} from 'lucide-react';

export const ProfilePage = () => {
  const { user } = useAuth();
  const profile = user?.profile || {
    roll_number: '21CS042',
    department: 'Computer Science & Engineering',
    semester: 5,
    cgpa: 8.84,
    attendance_records: {
      "Data Structures & Algorithms": { attended: 38, total: 42 },
      "Database Management Systems": { attended: 32, total: 35 },
      "Computer Networks": { attended: 28, total: 40 },
      "Operating Systems": { attended: 35, total: 40 },
      "Theory of Computation": { attended: 22, total: 32 }
    },
    enrolled_courses: [
      "Data Structures & Algorithms",
      "Database Management Systems",
      "Computer Networks",
      "Operating Systems",
      "Theory of Computation"
    ]
  };

  const attendanceRecords = typeof profile.attendance_records === 'string'
    ? JSON.parse(profile.attendance_records || '{}')
    : profile.attendance_records || {};

  const enrolledCourses = Array.isArray(profile.enrolled_courses)
    ? profile.enrolled_courses
    : typeof profile.enrolled_courses === 'string'
    ? JSON.parse(profile.enrolled_courses || '[]')
    : [];

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-900 text-white flex items-center justify-center font-extrabold text-xl shadow-md shrink-0">
          {user?.full_name?.charAt(0) || 'S'}
        </div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-navy-950">{user?.full_name || 'Dhanush Kumar'}</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              Verified Student
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center space-x-2">
            <Mail className="w-3.5 h-3.5 mr-1" />
            <span>{user?.email || 'student@college.edu'}</span>
            <span>&bull;</span>
            <span>Roll ID: <strong className="text-slate-700">{profile.roll_number}</strong></span>
          </p>
        </div>
      </div>

      {/* Academic Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Department</span>
          <span className="text-sm font-bold text-navy-950 mt-1 block">{profile.department}</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Academic Standing</span>
          <span className="text-sm font-bold text-navy-950 mt-1 block">Semester {profile.semester}</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Cumulative GPA</span>
          <span className="text-xl font-extrabold text-emerald-600 mt-1 block">{profile.cgpa.toFixed(2)}</span>
        </div>
      </div>

      {/* Enrolled Courses & Subject-wise Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-navy-950">Enrolled Semester Subjects</h3>
          </div>
          <div className="space-y-2">
            {enrolledCourses.map((subject, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{subject}</span>
                <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  4 Credits
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-navy-950">Subject-wise Attendance Breakdown</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(attendanceRecords).map(([sub, rec]) => {
              const pct = Math.round((rec.attended / rec.total) * 100);
              return (
                <div key={sub} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-800 truncate">{sub}</span>
                    <span className={pct >= 75 ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
                      {pct}% ({rec.attended}/{rec.total})
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pct >= 75 ? 'bg-emerald-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
