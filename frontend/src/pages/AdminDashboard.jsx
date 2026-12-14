import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import {
  ShieldAlert,
  Users,
  FileText,
  AlertTriangle,
  HelpCircle,
  Upload,
  CheckCircle2,
  RefreshCw,
  FolderOpen,
  MessageSquare
} from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [students, setStudents] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [unanswered, setUnanswered] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upload Doc State
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('academic');
  const [docFile, setDocFile] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  // Grievance resolution state
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [statusVal, setStatusVal] = useState('Resolved');
  const [adminResponseText, setAdminResponseText] = useState('');

  // Unanswered query resolution state
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [queryAnswer, setQueryAnswer] = useState('');

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await adminApi.getStats();
      setStats(statsRes.data);

      if (activeTab === 'students') {
        const res = await adminApi.getStudents();
        setStudents(res.data);
      } else if (activeTab === 'documents') {
        const res = await adminApi.getDocuments();
        setDocuments(res.data);
      } else if (activeTab === 'grievances') {
        const res = await adminApi.getGrievances();
        setGrievances(res.data);
      } else if (activeTab === 'unanswered') {
        const res = await adminApi.getUnansweredQueries();
        setUnanswered(res.data);
      }
    } catch (err) {
      console.warn("Admin data fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!docFile || !docTitle) return;
    const formData = new FormData();
    formData.append('title', docTitle);
    formData.append('category', docCategory);
    formData.append('file', docFile);

    setUploadingDoc(true);
    setUploadMsg('Extracting text & generating RAG embeddings...');
    try {
      await adminApi.uploadDocument(formData);
      setUploadMsg('Document ingested successfully into RAG knowledge base!');
      setDocTitle('');
      setDocFile(null);
      loadAdminData();
    } catch (err) {
      setUploadMsg(err.response?.data?.detail || 'Document ingestion failed.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleUpdateGrievance = async (e) => {
    e.preventDefault();
    if (!selectedGrievance) return;
    try {
      await adminApi.updateStatus(selectedGrievance.id, statusVal, adminResponseText);
      alert('Grievance status updated successfully!');
      setSelectedGrievance(null);
      setAdminResponseText('');
      loadAdminData();
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const handleResolveQuery = async (e) => {
    e.preventDefault();
    if (!selectedQuery) return;
    try {
      await adminApi.resolveUnansweredQuery(selectedQuery.id, queryAnswer);
      alert('Query resolved with official response.');
      setSelectedQuery(null);
      setQueryAnswer('');
      loadAdminData();
    } catch (err) {
      alert('Failed to resolve query.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-purple-700" />
            <h2 className="text-xl font-bold text-navy-950">University Administration Center</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Supervise students, ingest approved college documents into pgvector RAG, review complaints, and monitor queries.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Students</span>
            <span className="text-xl font-extrabold text-navy-950 mt-1 block">{stats.total_students}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">RAG Documents</span>
            <span className="text-xl font-extrabold text-blue-700 mt-1 block">{stats.total_documents}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Active Notices</span>
            <span className="text-xl font-extrabold text-navy-950 mt-1 block">{stats.total_notices}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Opportunities</span>
            <span className="text-xl font-extrabold text-navy-950 mt-1 block">{stats.total_opportunities}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-amber-600 block">Pending Grievances</span>
            <span className="text-xl font-extrabold text-amber-600 mt-1 block">{stats.pending_grievances}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-purple-600 block">Unanswered Queries</span>
            <span className="text-xl font-extrabold text-purple-700 mt-1 block">{stats.unanswered_queries}</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Overview & Document Upload' },
          { id: 'students', label: 'Student Management' },
          { id: 'documents', label: 'RAG Knowledge Repository' },
          { id: 'grievances', label: 'Grievance Resolution' },
          { id: 'unanswered', label: 'Unanswered Student Queries' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview & Document Ingestion */}
      {activeTab === 'overview' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-w-xl">
          <div className="flex items-center space-x-2">
            <Upload className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-navy-950">Ingest Official College Regulations (RAG PDF)</h3>
          </div>
          <p className="text-xs text-slate-500">
            Uploaded PDFs are partitioned into text chunks and embedded into the vector store so the AI Chatbot can ground its answers with official citations.
          </p>

          {uploadMsg && (
            <div className="p-3 bg-blue-50 border border-blue-200 text-xs text-blue-800 rounded-xl">
              {uploadMsg}
            </div>
          )}

          <form onSubmit={handleDocumentUpload} className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Document Title</label>
              <input
                type="text"
                required
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. Academic Examination Regulations 2026-27"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-600 focus:outline-none"
              >
                <option value="academic">Academic Regulations</option>
                <option value="examination">Examination Guidelines</option>
                <option value="attendance">Attendance Policy</option>
                <option value="fees">Fee & Scholarship Norms</option>
                <option value="hostel">Hostel Code of Conduct</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select PDF File</label>
              <input
                type="file"
                required
                accept=".pdf"
                onChange={(e) => setDocFile(e.target.files[0])}
                className="w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
            </div>

            <button
              type="submit"
              disabled={uploadingDoc}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 shadow-md transition disabled:opacity-50"
            >
              {uploadingDoc ? 'Ingesting Document...' : 'Ingest Document into RAG Knowledge Base'}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Students */}
      {activeTab === 'students' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-navy-950">Registered Students Roster</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Roll Number</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Semester</th>
                  <th className="p-3">CGPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-navy-950">{s.full_name}</td>
                    <td className="p-3 font-mono text-slate-600">{s.roll_number}</td>
                    <td className="p-3 text-slate-600">{s.email}</td>
                    <td className="p-3 text-slate-600">{s.department}</td>
                    <td className="p-3 text-slate-600">Sem {s.semester}</td>
                    <td className="p-3 font-bold text-emerald-600">{s.cgpa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Documents */}
      {activeTab === 'documents' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-navy-950">Active RAG Document Chunks</h3>
          <div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                  <h4 className="text-xs font-bold text-navy-950">{doc.title}</h4>
                  <p className="text-[11px] text-slate-500">File: {doc.filename} &bull; Category: {doc.category}</p>
                </div>
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
                  {doc.chunks_count} Vector Chunks
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Grievances */}
      {activeTab === 'grievances' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-navy-950">Student Grievances Management</h3>
          <div className="space-y-3">
            {grievances.map((g) => (
              <div key={g.id} className="p-4 rounded-xl border border-slate-200 space-y-2 bg-slate-50">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-900 bg-blue-100 px-2 py-0.5 rounded">
                    {g.tracking_id}
                  </span>
                  <span className="text-xs font-bold uppercase text-slate-500">{g.status}</span>
                </div>
                <h4 className="text-xs font-bold text-navy-950">{g.title} ({g.user_name})</h4>
                <p className="text-xs text-slate-600">{g.description}</p>
                {g.admin_response && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-200">
                    Response: {g.admin_response}
                  </p>
                )}
                <button
                  onClick={() => setSelectedGrievance(g)}
                  className="px-3 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-semibold transition"
                >
                  Update Status & Reply
                </button>
              </div>
            ))}
          </div>

          {selectedGrievance && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-3 shadow-xl">
                <h4 className="text-sm font-bold text-navy-950">Resolve Grievance: {selectedGrievance.tracking_id}</h4>
                <form onSubmit={handleUpdateGrievance} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">Status</label>
                    <select
                      value={statusVal}
                      onChange={(e) => setStatusVal(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg"
                    >
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Escalated">Escalated</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Official Response Note</label>
                    <textarea
                      rows={3}
                      required
                      value={adminResponseText}
                      onChange={(e) => setAdminResponseText(e.target.value)}
                      placeholder="Detail administrative action taken..."
                      className="w-full p-2 border border-slate-300 rounded-lg"
                    ></textarea>
                  </div>
                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedGrievance(null)}
                      className="px-3 py-1.5 border rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-purple-700 text-white font-bold rounded-lg"
                    >
                      Save Status
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Unanswered Queries */}
      {activeTab === 'unanswered' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-navy-950">Unanswered & Escalated Queries</h3>
          <div className="space-y-3">
            {unanswered.map((q) => (
              <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded">Category: {q.category}</span>
                  <span className="font-semibold text-slate-500">{q.status}</span>
                </div>
                <p className="text-xs font-semibold text-navy-950">&ldquo;{q.query_text}&rdquo;</p>
                {q.resolved_answer && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded">
                    Official Answer: {q.resolved_answer}
                  </p>
                )}
                {q.status !== 'Answered' && (
                  <button
                    onClick={() => setSelectedQuery(q)}
                    className="px-3 py-1 bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold rounded-lg"
                  >
                    Provide Official Answer
                  </button>
                )}
              </div>
            ))}
          </div>

          {selectedQuery && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-3 shadow-xl">
                <h4 className="text-sm font-bold text-navy-950">Answer Query</h4>
                <p className="text-xs text-slate-600">&ldquo;{selectedQuery.query_text}&rdquo;</p>
                <form onSubmit={handleResolveQuery} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">Official Response</label>
                    <textarea
                      rows={3}
                      required
                      value={queryAnswer}
                      onChange={(e) => setQueryAnswer(e.target.value)}
                      placeholder="Type official answer to be added to notices and answered records..."
                      className="w-full p-2 border border-slate-300 rounded-lg"
                    ></textarea>
                  </div>
                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedQuery(null)}
                      className="px-3 py-1.5 border rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-purple-700 text-white font-bold rounded-lg"
                    >
                      Submit Answer
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
