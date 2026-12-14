import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { noticesApi, academicApi, opportunitiesApi } from '../services/api';
import {
  Sparkles,
  GraduationCap,
  BellRing,
  Calendar,
  Compass,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [noticesRes, timetableRes, examsRes] = await Promise.all([
          noticesApi.getAll(null, false),
          academicApi.getTimetable(user?.profile?.semester || 5, user?.profile?.department || 'Computer Science & Engineering', 'Monday'),
          academicApi.getExams(user?.profile?.semester || 5, user?.profile?.department || 'Computer Science & Engineering')
        ]);
        setNotices(noticesRes.data.slice(0, 3));
        setTimetable(timetableRes.data);
        setExams(examsRes.data.slice(0, 2));
      } catch (err) {
        console.warn('Dashboard data fetch note:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  const profile = user?.profile || {
    roll_number: '21CS042',
    department: 'Computer Science & Engineering',
    semester: 5,
    cgpa: 8.84,
  };

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-blue-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-3 border border-blue-400/20">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>Academic Session 2026-27</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Student'}! 👋
          </h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            Your centralized AI assistant is ready to help with academic regulations, attendance calculations, examination schedules, and official notices.
          </p>

          <div className="flex flex-wrap gap-3 mt-5">
            <Link
              to="/chat"
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-md transition"
            >
              Ask AI Assistant
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
            <Link
              to="/academic"
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition backdrop-blur-sm"
            >
              Attendance Calculator
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Cumulative GPA</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-navy-950 mt-2">{profile.cgpa.toFixed(2)}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">First Class with Distinction</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Semester & Branch</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-extrabold text-navy-950 mt-2">Sem {profile.semester}</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1 truncate">{profile.department}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Attendance Health</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-navy-950 mt-2">82.4%</p>
          <p className="text-[11px] text-blue-600 font-medium mt-1">Above 75% Mandatory Cutoff</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Roll Number</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-extrabold text-navy-950 mt-2">{profile.roll_number || '21CS042'}</p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">Verified Student ID</p>
        </div>
      </div>

      {/* Main Grid: Schedule & Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Today's Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-navy-950">Monday Class Schedule</h3>
              </div>
              <Link to="/academic" className="text-xs font-semibold text-blue-600 hover:underline">
                View Full Timetable &rarr;
              </Link>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading schedule...</div>
            ) : timetable.length > 0 ? (
              <div className="space-y-3">
                {timetable.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{slot.subject}</h4>
                        <p className="text-[11px] text-slate-500">{slot.faculty_name} &bull; {slot.room}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-100 text-blue-800">
                        {slot.time_slot}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-4">No scheduled lectures recorded for today.</p>
            )}
          </div>

          {/* Upcoming Examinations Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-bold text-navy-950">Upcoming Exam Schedule</h3>
              </div>
              <Link to="/academic" className="text-xs font-semibold text-purple-600 hover:underline">
                All Exams &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {exams.map((exam) => (
                <div key={exam.id} className="p-4 rounded-xl bg-purple-50/50 border border-purple-100">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                      {exam.exam_date}
                    </span>
                    <span className="text-xs text-slate-500">{exam.room}</span>
                  </div>
                  <h4 className="text-xs font-bold text-navy-950 mt-2">{exam.subject}</h4>
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-1">{exam.syllabus_topics}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Official Notices */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <BellRing className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-navy-950">Campus Notices</h3>
              </div>
              <Link to="/notices" className="text-xs font-semibold text-blue-600 hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3.5">
              {notices.map((n) => (
                <div key={n.id} className="p-3.5 rounded-xl border border-slate-100 hover:border-blue-200 transition bg-slate-50/50">
                  <div className="flex items-center justify-between mb-1.5">
                    {n.is_urgent ? (
                      <span className="inline-flex items-center text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded">
                        <AlertTriangle className="w-3 h-3 mr-1" /> URGENT
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-semibold">OFFICIAL NOTICE</span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">{n.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{n.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Support / Grievance Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 p-5 rounded-2xl">
            <h4 className="text-xs font-bold text-blue-950 uppercase tracking-wider">Campus Assistance</h4>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Have an unresolved academic, fee, hostel, or infrastructure issue? Submit a formal grievance with instant tracking ID.
            </p>
            <Link
              to="/grievances"
              className="mt-3.5 inline-flex items-center text-xs font-bold text-blue-700 hover:text-blue-800"
            >
              Open Grievance Portal &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
