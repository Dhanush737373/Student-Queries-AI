import React, { useState, useEffect } from 'react';
import { noticesApi } from '../services/api';
import {
  Bell,
  Upload,
  Calendar,
  Clock,
  MapPin,
  CheckSquare,
  Search,
  AlertTriangle,
  FileText,
  Filter,
  CheckCircle2
} from 'lucide-react';

export const SmartNoticesPage = () => {
  const [notices, setNotices] = useState([]);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [search, setSearch] = useState('');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotices();
  }, [search, urgentOnly]);

  const fetchNotices = async () => {
    try {
      const res = await noticesApi.getAll(search, urgentOnly);
      setNotices(res.data);
      if (res.data.length > 0 && !selectedNotice) {
        setSelectedNotice(res.data[0]);
      }
    } catch (err) {
      console.warn("Error fetching notices:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please upload a PDF file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('auto_publish', 'true');

    setUploading(true);
    setUploadMessage('Extracting PDF text with PyMuPDF & analyzing with AI...');

    try {
      const res = await noticesApi.uploadNoticePdf(formData);
      setUploadMessage('Notice analyzed and published successfully!');
      setNotices([res.data, ...notices]);
      setSelectedNotice(res.data);
      setTimeout(() => setUploadMessage(''), 4000);
    } catch (err) {
      setUploadMessage(err.response?.data?.detail || 'Failed to analyze notice PDF.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Upload Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-navy-950">Smart Notice Analyzer</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Automated PDF parsing with PyMuPDF, identifying key dates, deadlines, eligibility, and action items.
          </p>
        </div>

        <div>
          <label className="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md cursor-pointer transition">
            <Upload className="w-4 h-4 mr-2" />
            {uploading ? 'Analyzing PDF...' : 'Upload Notice PDF'}
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              disabled={uploading}
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {uploadMessage && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 border ${
          uploadMessage.includes('successfully')
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-blue-50 text-blue-800 border-blue-200'
        }`}>
          <CheckCircle2 className="w-4 h-4" />
          <span>{uploadMessage}</span>
        </div>
      )}

      {/* Main Grid: Notice List & Notice Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: List & Filters */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices by keyword..."
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                onClick={() => setUrgentOnly(!urgentOnly)}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center space-x-1 border transition ${
                  urgentOnly
                    ? 'bg-red-50 text-red-700 border-red-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                <span>Urgent Only</span>
              </button>
              <span className="text-[11px] text-slate-400 font-medium">
                {notices.length} notice{notices.length !== 1 ? 's' : ''} found
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
                Loading smart notices...
              </div>
            ) : notices.map((n) => (
              <div
                key={n.id}
                onClick={() => setSelectedNotice(n)}
                className={`p-4 rounded-2xl border cursor-pointer transition ${
                  selectedNotice?.id === n.id
                    ? 'bg-blue-50/70 border-blue-400 shadow-sm ring-1 ring-blue-300'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  {n.is_urgent ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 flex items-center">
                      <AlertTriangle className="w-3 h-3 mr-1" /> URGENT
                    </span>
                  ) : (
                    <span className="text-[10px] uppercase font-bold text-slate-400">OFFICIAL NOTICE</span>
                  )}
                  <span className="text-[10px] text-slate-400">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-navy-950 leading-snug line-clamp-2">{n.title}</h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{n.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Smart Detail Pane */}
        <div className="lg:col-span-7">
          {selectedNotice ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  {selectedNotice.is_urgent && (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-red-100 text-red-700">
                      HIGH PRIORITY
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    Published {new Date(selectedNotice.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-navy-950 leading-tight">
                  {selectedNotice.title}
                </h3>
              </div>

              {/* AI Summary Box */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-blue-900 mb-1">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Executive AI Summary</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedNotice.summary}
                </p>
              </div>

              {/* Structured Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Important Dates */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800 mb-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>Important Dates</span>
                  </div>
                  {selectedNotice.important_dates?.length > 0 ? (
                    <ul className="space-y-1">
                      {selectedNotice.important_dates.map((d, idx) => (
                        <li key={idx} className="text-xs text-slate-700 font-medium">
                          &bull; {d}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">No specific calendar dates detected.</p>
                  )}
                </div>

                {/* Deadlines */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800 mb-2">
                    <Clock className="w-4 h-4 text-red-600" />
                    <span>Critical Deadlines</span>
                  </div>
                  {selectedNotice.deadlines?.length > 0 ? (
                    <ul className="space-y-1">
                      {selectedNotice.deadlines.map((dl, idx) => (
                        <li key={idx} className="text-xs text-red-700 font-semibold">
                          &bull; {dl}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">No explicit deadline specified.</p>
                  )}
                </div>
              </div>

              {/* Venue & Eligibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800 mb-1">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>Venue / Location</span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">
                    {selectedNotice.venue || 'Campus Main Block / Academic Complex'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800 mb-1">
                    <CheckSquare className="w-4 h-4 text-purple-600" />
                    <span>Eligibility Criteria</span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">
                    {selectedNotice.eligibility || 'Open to all registered university students'}
                  </p>
                </div>
              </div>

              {/* Required Actions Checklist */}
              {selectedNotice.required_actions?.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-900 mb-2 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>Required Student Action Checklist</span>
                  </h4>
                  <div className="space-y-2">
                    {selectedNotice.required_actions.map((act, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-xs text-slate-700">
                        <span className="w-4 h-4 rounded bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
              Select a notice to view structured AI breakdown.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
