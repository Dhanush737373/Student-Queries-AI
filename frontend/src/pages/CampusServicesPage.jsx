import React, { useState, useEffect } from 'react';
import { campusApi } from '../services/api';
import {
  Building2,
  Users,
  Search,
  Mail,
  MapPin,
  Clock,
  Phone,
  BookOpen,
  FlaskConical,
  Coffee,
  HeartPulse,
  Dumbbell
} from 'lucide-react';

export const CampusServicesPage = () => {
  const [activeTab, setActiveTab] = useState('faculty');
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [search]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [facRes, deptRes, facilitiesRes] = await Promise.all([
        campusApi.getFaculty(null, search || null),
        campusApi.getDepartments(),
        campusApi.getFacilities(null, search || null)
      ]);
      setFaculty(facRes.data);
      setDepartments(deptRes.data);
      setFacilities(facilitiesRes.data);
    } catch (err) {
      console.warn("Error fetching campus services:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFacilityIcon = (cat) => {
    switch (cat) {
      case 'library': return <BookOpen className="w-5 h-5 text-blue-600" />;
      case 'lab': return <FlaskConical className="w-5 h-5 text-purple-600" />;
      case 'canteen': return <Coffee className="w-5 h-5 text-amber-600" />;
      case 'health_center': return <HeartPulse className="w-5 h-5 text-red-600" />;
      case 'sports': return <Dumbbell className="w-5 h-5 text-emerald-600" />;
      default: return <Building2 className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <Building2 className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-navy-950">Campus Directory & Services</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Search verified faculty office hours, academic departments, research labs, libraries, and campus facilities.
        </p>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search faculty name, department, research area, or lab room..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 transition"
          />
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mt-4 pt-4 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('faculty')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'faculty'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Faculty Directory ({faculty.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'departments'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Academic Departments ({departments.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('facilities')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              activeTab === 'facilities'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Facilities & Labs ({facilities.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Faculty Directory */}
      {activeTab === 'faculty' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {faculty.map((f) => (
            <div key={f.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition space-y-3">
              <div>
                <h3 className="text-sm font-bold text-navy-950">{f.name}</h3>
                <p className="text-xs font-semibold text-blue-600">{f.designation}</p>
                <p className="text-[11px] text-slate-500">{f.department_name}</p>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a href={`mailto:${f.email}`} className="text-blue-600 hover:underline">{f.email}</a>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Office: {f.office_room}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Hours: {f.office_hours}</span>
                </div>
              </div>

              {f.research_interests && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Specialization:</span> {f.research_interests}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Departments */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {departments.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-800">
                    {d.code}
                  </span>
                  <h3 className="text-base font-bold text-navy-950 mt-1">{d.name}</h3>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{d.description}</p>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Head of Department</span>
                  <span className="font-semibold text-slate-800">{d.head_of_dept}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Location</span>
                  <span className="text-slate-700">{d.location}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Contact Email</span>
                  <a href={`mailto:${d.contact_email}`} className="text-blue-600 hover:underline">{d.contact_email}</a>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Phone</span>
                  <span className="text-slate-700">{d.phone || '+91 80 2345 6700'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Facilities & Labs */}
      {activeTab === 'facilities' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {facilities.map((fac) => (
            <div key={fac.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-slate-100 shrink-0">
                  {getFacilityIcon(fac.category)}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-navy-950 leading-snug">{fac.name}</h3>
                  <span className="text-[10px] uppercase font-bold text-blue-600">{fac.category}</span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{fac.description}</p>

              <div className="space-y-1 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                <p><span className="font-semibold text-slate-700">Location:</span> {fac.building} {fac.room_number ? `(${fac.room_number})` : ''}</p>
                <p><span className="font-semibold text-slate-700">Operating Hours:</span> {fac.open_hours}</p>
                {fac.contact_person && (
                  <p><span className="font-semibold text-slate-700">Coordinator:</span> {fac.contact_person}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
