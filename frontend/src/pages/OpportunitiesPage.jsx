import React, { useState, useEffect } from 'react';
import { opportunitiesApi } from '../services/api';
import {
  Compass,
  Search,
  Calendar,
  Award,
  ExternalLink,
  Code,
  Tag,
  Briefcase,
  GraduationCap,
  Sparkles,
  Trophy
} from 'lucide-react';

export const OpportunitiesPage = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOpportunities();
  }, [activeTab, selectedSkill, search]);

  const fetchOpportunities = async () => {
    try {
      const res = await opportunitiesApi.getAll(
        activeTab === 'all' ? null : activeTab,
        selectedSkill || null,
        search || null
      );
      setOpportunities(res.data);
    } catch (err) {
      console.warn("Error fetching opportunities:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'All Opportunities', icon: Compass },
    { id: 'hackathon', label: 'Hackathons', icon: Code },
    { id: 'internship', label: 'Internships', icon: Briefcase },
    { id: 'scholarship', label: 'Scholarships', icon: GraduationCap },
    { id: 'workshop', label: 'Workshops', icon: Sparkles },
    { id: 'competition', label: 'Competitions', icon: Trophy },
  ];

  const popularSkills = ['Python', 'AI/ML', 'Full Stack', 'Cloud', 'Git', 'Leadership'];

  const getTypeBadge = (type) => {
    switch (type) {
      case 'hackathon': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'internship': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'scholarship': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'workshop': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <Compass className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-navy-950">Opportunity Finder</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Explore curated hackathons, industry internships, scholarships, and skill workshops. Verified listings only.
        </p>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mt-5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, organizer, or keywords..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Quick Skill Tags */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs text-slate-400 font-medium shrink-0 flex items-center mr-1">
            <Tag className="w-3 h-3 mr-1" /> Skills:
          </span>
          <button
            onClick={() => setSelectedSkill('')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition ${
              selectedSkill === '' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All
          </button>
          {popularSkills.map((sk) => (
            <button
              key={sk}
              onClick={() => setSelectedSkill(sk === selectedSkill ? '' : sk)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition ${
                selectedSkill === sk ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sk}
            </button>
          ))}
        </div>
      </div>

      {/* Opportunities Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full bg-white p-12 text-center text-xs text-slate-400 rounded-2xl border border-slate-200">
            Finding verified opportunities...
          </div>
        ) : opportunities.length > 0 ? (
          opportunities.map((opp) => (
            <div key={opp.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getTypeBadge(opp.type)}`}>
                    {opp.type}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 flex items-center">
                    <Calendar className="w-3 h-3 mr-1 text-slate-400" />
                    Due {opp.deadline}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-navy-950 leading-snug">{opp.title}</h3>
                  <p className="text-xs text-blue-600 font-semibold mt-0.5">{opp.organizer}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">Eligibility:</span> {opp.eligibility}
                  </p>
                  {opp.stipend_or_prize && (
                    <p className="text-emerald-700 font-semibold flex items-center">
                      <Award className="w-3.5 h-3.5 mr-1" />
                      {opp.stipend_or_prize}
                    </p>
                  )}
                </div>

                {opp.required_skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {opp.required_skills.map((skill, sIdx) => (
                      <span key={sIdx} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <a
                  href={opp.link || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center py-2 px-3 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition"
                >
                  <span>Apply on Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white p-12 text-center text-xs text-slate-400 rounded-2xl border border-slate-200">
            No opportunities match your current skill or category filter.
          </div>
        )}
      </div>
    </div>
  );
};
