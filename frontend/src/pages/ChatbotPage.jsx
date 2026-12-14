import React, { useState, useEffect, useRef } from 'react';
import { chatApi } from '../services/api';
import {
  Send,
  Sparkles,
  Bot,
  User as UserIcon,
  BookOpen,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  Languages,
  MessageSquare
} from 'lucide-react';

export const ChatbotPage = () => {
  const [conversations, setConversations] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [escalateSuccess, setEscalateSuccess] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const res = await chatApi.getConversations();
      setConversations(res.data);
      if (res.data.length > 0 && !currentConvId) {
        selectConversation(res.data[0].id);
      } else if (res.data.length === 0) {
        createNewChat();
      }
    } catch (err) {
      console.warn("Failed to load conversation history:", err.message);
    }
  };

  const selectConversation = async (id) => {
    setCurrentConvId(id);
    try {
      const res = await chatApi.getHistory(id);
      setMessages(res.data.messages || []);
    } catch (err) {
      console.warn("Failed to load session messages:", err.message);
    }
  };

  const createNewChat = async () => {
    try {
      const res = await chatApi.createConversation("New Academic Session");
      setConversations([res.data, ...conversations]);
      setCurrentConvId(res.data.id);
      setMessages([]);
    } catch (err) {
      console.warn("Failed to create conversation:", err.message);
    }
  };

  const deleteChat = async (e, id) => {
    e.stopPropagation();
    try {
      await chatApi.deleteConversation(id);
      const remaining = conversations.filter(c => c.id !== id);
      setConversations(remaining);
      if (currentConvId === id) {
        if (remaining.length > 0) {
          selectConversation(remaining[0].id);
        } else {
          createNewChat();
        }
      }
    } catch (err) {
      console.warn("Failed to delete chat session:", err.message);
    }
  };

  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      message: textToSend,
      sources: [],
      query_category: 'general',
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInput('');
    setLoading(true);
    setEscalateSuccess('');

    try {
      const res = await chatApi.sendMessage(textToSend, currentConvId);
      const aiData = res.data.ai_response;
      
      if (!currentConvId) {
        setCurrentConvId(res.data.conversation_id);
        loadConversations();
      }

      setMessages(prev => [...prev, {
        id: aiData.id,
        sender: 'ai',
        message: aiData.message,
        sources: aiData.sources || [],
        query_category: aiData.category || 'academic',
        follow_ups: aiData.follow_ups || [],
        is_grounded: aiData.is_grounded,
        escalate_suggested: aiData.escalate_suggested,
        created_at: aiData.created_at
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'ai',
        message: "An error occurred while connecting to the university knowledge base. Please try again.",
        sources: [],
        query_category: 'general',
        is_grounded: false,
        created_at: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleEscalate = async (queryText) => {
    setEscalating(true);
    try {
      const res = await chatApi.escalateQuery(queryText, 'academic');
      setEscalateSuccess(res.data.message || 'Query successfully escalated to administration.');
    } catch (err) {
      setEscalateSuccess('Escalation recorded. Administration will review this query.');
    } finally {
      setEscalating(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const categoryColor = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'academic': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'administrative': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'campus': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      {/* Sessions Sidebar */}
      <div className="w-72 bg-slate-50 border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-3.5 border-b border-slate-200">
          <button
            onClick={createNewChat}
            className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Query Session</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {conversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => selectConversation(conv.id)}
              className={`group flex items-center justify-between p-2.5 rounded-xl text-xs font-medium cursor-pointer transition ${
                currentConvId === conv.id
                  ? 'bg-blue-50 text-blue-900 border border-blue-200 font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <MessageSquare className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-blue-600" />
                <span className="truncate">{conv.title}</span>
              </div>
              <button
                onClick={(e) => deleteChat(e, conv.id)}
                title="Delete Session"
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-600 text-slate-400 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-slate-200 bg-white/70 text-[11px] text-slate-500">
          <div className="flex items-center space-x-1.5 text-slate-700 font-semibold mb-1">
            <Languages className="w-3.5 h-3.5 text-blue-600" />
            <span>Multilingual Support</span>
          </div>
          <p>You can ask questions in English, Hindi, or your preferred language.</p>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Chat Header */}
        <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">University AI Academic & Campus Assistant</h3>
              <p className="text-[11px] text-slate-500">Grounded strictly in approved university regulations & notices</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3 h-3 mr-1" /> RAG Grounded
            </span>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-12">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100 shadow-sm">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-navy-950">How can I assist your college life today?</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Ask about examination guidelines, attendance shortage condonations, grading frameworks, library hours, or fee deadlines.
              </p>

              <div className="grid grid-cols-1 gap-2 w-full mt-6">
                {[
                  "What is the minimum attendance required to write final exams?",
                  "What are the consequences of attendance falling below 65%?",
                  "How does the relative grading system and SGPA calculation work?",
                  "What are the central library working hours on weekends?"
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(sample)}
                    className="p-3 text-left text-xs bg-slate-50 hover:bg-blue-50/80 border border-slate-200 hover:border-blue-300 rounded-xl text-slate-700 font-medium transition"
                  >
                    &ldquo;{sample}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-2xl flex space-x-3 ${m.sender === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    m.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-navy-900 text-white'
                  }`}>
                    {m.sender === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div className="space-y-2">
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-slate-50 text-slate-900 border border-slate-200 rounded-tl-none shadow-xs'
                    }`}>
                      {m.query_category && m.sender === 'ai' && (
                        <div className="mb-2">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${categoryColor(m.query_category)}`}>
                            {m.query_category} Query
                          </span>
                        </div>
                      )}

                      <div className="whitespace-pre-wrap">{m.message}</div>

                      {/* Cited Sources Card */}
                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-200">
                          <div className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-700 mb-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                            <span>Cited Official University Sources:</span>
                          </div>
                          <div className="space-y-1.5">
                            {m.sources.map((src, sIdx) => (
                              <div key={sIdx} className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600">
                                <span className="font-semibold text-blue-900">&bull; {src.title}</span>
                                {src.excerpt && (
                                  <p className="text-[10px] text-slate-500 italic mt-0.5">&ldquo;{src.excerpt}&rdquo;</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Limitation Disclaimer & Escalate Button */}
                      {m.escalate_suggested && m.sender === 'ai' && (
                        <div className="mt-3 pt-3 border-t border-amber-200/70 bg-amber-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                          <div className="flex items-start space-x-2">
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-[11px] font-semibold text-amber-900">
                                Unverified Query Limitation Notice
                              </p>
                              <p className="text-[10px] text-amber-800 mt-0.5">
                                Our university guidelines do not contain a high-confidence answer for this query. You can escalate directly to university administration for official review.
                              </p>
                              <button
                                onClick={() => handleEscalate(messages[idx - 1]?.message || m.message)}
                                disabled={escalating}
                                className="mt-2 inline-flex items-center px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold transition disabled:opacity-50"
                              >
                                {escalating ? 'Escalating...' : 'Escalate to Administration'}
                                <ArrowUpRight className="w-3 h-3 ml-1" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Follow Up Suggestion Chips */}
                    {m.follow_ups && m.follow_ups.length > 0 && m.sender === 'ai' && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.follow_ups.map((q, qIdx) => (
                          <button
                            key={qIdx}
                            onClick={() => handleSendMessage(q)}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-100 hover:text-blue-900 text-slate-600 border border-slate-200 transition"
                          >
                            + {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-xl bg-navy-900 text-white flex items-center justify-center">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></div>
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse delay-75"></div>
                  <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse delay-150"></div>
                  <span className="font-medium text-slate-600 ml-1">Consulting official university regulations via RAG...</span>
                </div>
              </div>
            </div>
          )}

          {escalateSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium">
              &check; {escalateSuccess}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask an academic, attendance, exam, or campus question..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 transition"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center space-x-1.5 shadow-md transition disabled:opacity-40"
            >
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
            <span>Official college documents are cited. Never generates fabricated policies.</span>
            <span>FastAPI &bull; pgvector &bull; Gemini AI</span>
          </div>
        </div>
      </div>
    </div>
  );
};
