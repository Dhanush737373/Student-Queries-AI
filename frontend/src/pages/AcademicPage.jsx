import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { academicApi } from '../services/api';
import {
  GraduationCap,
  Calendar,
  FileCheck,
  Calculator,
  Clock,
  MapPin,
  CheckCircle,
  AlertTriangle,
  BookOpen
} from 'lucide-react';

export const AcademicPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  
  // Attendance Calculator State
  const [attended, setAttended] = useState(34);
  const [total, setTotal] = useState(42);
  const [target, setTarget] = useState(75.0);
  const [calcResult, setCalcResult] = useState(null);

  // Timetable State
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [timetable, setTimetable] = useState([]);

  // Exams State
  const [exams, setExams] = useState([]);

  // Assignments State
  const [assignments, setAssignments] = useState([]);

  const semester = user?.profile?.semester || 5;
  const department = user?.profile?.department || 'Computer Science & Engineering';

  // Run initial calculations
  useEffect(() => {
    runAttendanceCalc(attended, total, target);
  }, []);

  const runAttendanceCalc = async (att, tot, tgt) => {
    try {
      const res = await academicApi.calculateAttendance(att, tot, tgt);
      setCalcResult(res.data);
    } catch (err) {
      console.warn("Calculation error:", err.message);
    }
  };

  useEffect(() => {
    if (activeTab === 'timetable') {
      academicApi.getTimetable(semester, department, selectedDay).then(res => setTimetable(res.data)).catch(console.warn);
    } else if (activeTab === 'exams') {
      academicApi.getExams(semester, department).then(res => setExams(res.data)).catch(console.warn);
    } else if (activeTab === 'assignments') {
      academicApi.getAssignments(semester, department).then(res => setAssignments(res.data)).catch(console.warn);
    }
  }, [activeTab, selectedDay]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <GraduationCap className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-navy-950">Academic Assistant & Tools</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Plan your semester: interactive attendance shortage calculator, weekly schedule, exam timetables, and assignments.
        </p>

        {/* Tab selection */}
        <div className="flex flex-wrap gap-2 mt-5">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'attendance'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Attendance Calculator</span>
          </button>
          <button
            onClick={() => setActiveTab('timetable')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'timetable'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Weekly Timetable</span>
          </button>
          <button
            onClick={() => setActiveTab('exams')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'exams'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Examination Schedule</span>
          </button>
          <button
            onClick={() => setActiveTab('assignments')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'assignments'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>Assignment Deadlines</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Attendance Calculator */}
      {activeTab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-navy-950">Enter Class Attendance Records</h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Classes Attended</span>
                  <span className="text-blue-600 font-bold">{attended} lectures</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max={total}
                  value={attended}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setAttended(val);
                    runAttendanceCalc(val, total, target);
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Total Classes Held</span>
                  <span className="text-slate-800 font-bold">{total} lectures</span>
                </div>
                <input
                  type="number"
                  min="1"
                  value={total}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    setTotal(val);
                    runAttendanceCalc(attended, val, target);
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Target Minimum Requirement</span>
                  <span className="text-purple-600 font-bold">{target}%</span>
                </div>
                <div className="flex gap-2">
                  {[75.0, 80.0, 85.0].map((tgt) => (
                    <button
                      key={tgt}
                      type="button"
                      onClick={() => {
                        setTarget(tgt);
                        runAttendanceCalc(attended, total, tgt);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                        target === tgt
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {tgt}% Target
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {calcResult ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between h-full">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Analysis Result</span>
                  <div className="flex items-baseline space-x-3 mt-2">
                    <span className="text-4xl font-extrabold text-navy-950">
                      {calcResult.current_percentage}%
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      calcResult.status === 'On Track'
                        ? 'bg-emerald-100 text-emerald-800'
                        : calcResult.status === 'Shortage Warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {calcResult.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 leading-relaxed">
                    {calcResult.message}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                  <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-center">
                    <span className="text-[10px] uppercase font-bold text-blue-600 block">Bunks Available</span>
                    <span className="text-xl font-extrabold text-blue-950 mt-1 block">
                      {calcResult.bunks_available}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-100 text-center">
                    <span className="text-[10px] uppercase font-bold text-purple-600 block">Classes Needed</span>
                    <span className="text-xl font-extrabold text-purple-950 mt-1 block">
                      {calcResult.classes_needed}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Tab 2: Weekly Timetable */}
      {activeTab === 'timetable' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  selectedDay === day
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            {timetable.length > 0 ? (
              timetable.map((slot) => (
                <div key={slot.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
                        {slot.type}
                      </span>
                      <h4 className="text-xs font-bold text-navy-950">{slot.subject}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 flex items-center space-x-3">
                      <span>Faculty: {slot.faculty_name}</span>
                      <span>&bull;</span>
                      <span>Room: {slot.room}</span>
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                    {slot.time_slot}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No classes scheduled for {selectedDay}.</p>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Exams */}
      {activeTab === 'exams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((exam) => (
            <div key={exam.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-purple-100 text-purple-800">
                  {exam.exam_date}
                </span>
                <span className="text-xs text-slate-500 font-semibold">{exam.time_slot}</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-navy-950">{exam.subject}</h4>
                <p className="text-xs text-slate-500 flex items-center mt-0.5">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Examination Hall: {exam.room}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <span className="font-bold text-slate-700 block text-[11px] mb-0.5">Syllabus Coverage:</span>
                <span className="text-slate-600">{exam.syllabus_topics}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Assignments */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {assignments.map((asgn) => (
            <div key={asgn.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-600">{asgn.subject}</span>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                  Due: {asgn.due_date}
                </span>
              </div>
              <h4 className="text-sm font-bold text-navy-950">{asgn.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{asgn.description}</p>
              <div className="pt-2 flex justify-between items-center text-[11px] text-slate-400">
                <span>Maximum Marks: {asgn.max_marks} pts</span>
                <span className="text-emerald-600 font-semibold">Active Assignment</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
