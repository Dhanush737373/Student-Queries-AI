import React, { useState, useEffect } from 'react';
import { grievanceApi } from '../services/api';
import {
  AlertTriangle,
  Send,
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  MessageSquare
} from 'lucide-react';

export const GrievancesPage = () => {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    category: 'academic',
    title: '',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [trackIdInput, setTrackIdInput] = useState('');
  const [trackedRecord, setTrackedRecord] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    fetchMyGrievances();
  }, []);

  const fetchMyGrievances = async () => {
    try {
      const res = await grievanceApi.getMy();
      setGrievances(res.data);
    } catch (err) {
      console.warn("Failed to load grievances:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return;
    setSubmitting(true);
    setSubmitSuccess(null);
    try {
      const res = await grievanceApi.submit(formData);
      setSubmitSuccess(res.data);
      setGrievances([res.data, ...grievances]);
      setFormData({ category: 'academic', title: '', description: '' });
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to submit grievance');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackLookup = async (e) => {
    e.preventDefault();
    if (!trackIdInput.trim()) return;
    setTrackError('');
    setTrackedRecord(null);
    try {
      const res = await grievanceApi.trackById(trackIdInput.trim());
      setTrackedRecord(res.data);
    } catch (err) {
      setTrackError(err.response?.data?.detail || 'Tracking ID not found.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'In Review':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Escalated':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h2 className="text-xl font-bold text-navy-950">Campus Grievance & Resolution Portal</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Confidential student grievance submission with automated tracking ID generation and administrative resolution monitoring.
        </p>

        {/* Track by ID quick search */}
        <form onSubmit={handleTrackLookup} className="mt-4 pt-4 border-t border-slate-100 flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={trackIdInput}
              onChange={(e) => setTrackIdInput(e.target.value)}
              placeholder="Track Grievance (e.g. GRV-2026-XXXXX)..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 uppercase"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition"
          >
            Track Status
          </button>
        </form>

        {trackError && (
          <p className="text-xs text-red-600 mt-2 font-medium flex items-center">
            <AlertCircle className="w-3.5 h-3.5 mr-1" /> {trackError}
          </p>
        )}

        {trackedRecord && (
          <div className="mt-4 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-navy-950">Tracking: {trackedRecord.tracking_id}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusBadge(trackedRecord.status)}`}>
                {trackedRecord.status}
              </span>
            </div>
            <p className="font-semibold text-slate-800">{trackedRecord.title}</p>
            <p className="text-slate-600">{trackedRecord.description}</p>
            {trackedRecord.admin_response && (
              <div className="mt-2 p-2.5 rounded bg-white border border-blue-100">
                <span className="font-bold text-blue-900 block text-[11px]">Administrator Response:</span>
                <span className="text-slate-700">{trackedRecord.admin_response}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Submit Grievance Form */}
        <div className="lg:col-span-5">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-navy-950">Submit Official Grievance</h3>

            {submitSuccess && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Grievance Filed Successfully!</span>
                </div>
                <p className="text-emerald-700">
                  Your tracking ID is <span className="font-extrabold">{submitSuccess.tracking_id}</span>. Save this ID to track administrative progress.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Complaint Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="academic">Academic / Evaluation / Faculty</option>
                  <option value="infrastructure">Campus Infrastructure & Labs</option>
                  <option value="hostel">Hostel & Residential Life</option>
                  <option value="fees_admin">Tuition Fees & Administrative Office</option>
                  <option value="harassment">Internal Complaints / Harassment Cell</option>
                  <option value="other">Other Campus Services</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject / Complaint Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Brief summary of the issue..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description & Evidence</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide date, time, location, course name, and specific grievance details..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <span>{submitting ? 'Submitting...' : 'Submit Grievance with Tracking ID'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right: Grievance History */}
        <div className="lg:col-span-7">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-navy-950">Your Grievance History</h3>
              <span className="text-xs text-slate-400 font-medium">{grievances.length} filed</span>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400 py-8 text-center">Loading grievance history...</p>
            ) : grievances.length > 0 ? (
              <div className="space-y-3.5">
                {grievances.map((g) => (
                  <div key={g.id} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition space-y-2.5 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-blue-900 bg-blue-100 px-2.5 py-0.5 rounded font-mono">
                          {g.tracking_id}
                        </span>
                        <span className="text-[11px] uppercase font-bold text-slate-400">{g.category}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusBadge(g.status)}`}>
                        {g.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-navy-950">{g.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{g.description}</p>

                    {g.admin_response ? (
                      <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs">
                        <span className="font-bold text-emerald-900 block text-[11px] mb-0.5">
                          Dean / Admin Resolution:
                        </span>
                        <span className="text-emerald-800">{g.admin_response}</span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic flex items-center">
                        <Clock className="w-3 h-3 mr-1" /> Awaiting administrative committee review
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-8 text-center">
                No active complaints filed. Any grievance you submit will be tracked here.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
