import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import { aiClient } from '../../services/ai';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  ShieldCheck,
  AlertTriangle,
  FileQuestion,
  TrendingUp,
  Search,
  FileText,
  BarChart3,
  Database,
  CheckCircle2,
} from 'lucide-react';

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'chat' | 'nl_search' | 'insights' | 'quiz_gen' | 'summarize' | 'usage';

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, currentRole, academicYear, setActiveView } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('chat');

  // Chat State
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    {
      role: 'assistant',
      content: `Hello ${currentUser.name}! I am your Central ERP AI Assistant. How can I assist you today?`,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  // Insights State
  const [insightsTargetStudent, setInsightsTargetStudent] = useState('stu-001');
  const [insightsResult, setInsightsResult] = useState<any>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  // Question Gen State
  const [qSubject, setQSubject] = useState('Applied Physics');
  const [qTopic, setQTopic] = useState('Newtonian Mechanics & Momentum');
  const [qType, setQType] = useState<'MCQ' | 'Short' | 'Long'>('MCQ');
  const [qDifficulty, setQDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [qLoading, setQLoading] = useState(false);

  // Summarize State
  const [docTitle, setDocTitle] = useState('Mid-Term Examination & Grading Directives');
  const [docContent, setDocContent] = useState(
    'All faculty members must complete score entry for Term 1 within 5 business days of exam completion. Verified attendance thresholds of 75% are prerequisite for issuing hall tickets. Disciplinary infractions must be documented via the audit portal.'
  );
  const [summaryResult, setSummaryResult] = useState<any>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  // Usage Stats State
  const [usageStats, setUsageStats] = useState<any>(null);
  const [dbStatus, setDbStatus] = useState<any>(null);

  const userContext = {
    userId: currentUser?.id || 'usr-anonymous',
    userName: currentUser?.name || 'Campus User',
    role: currentRole || 'student',
    schoolId: 'SCH-CENTRAL',
    permissions: (currentUser as any)?.permissions || ['*'],
    linkedStudentIds: currentRole === 'student' ? ['stu-001'] : currentRole === 'parent' ? ['stu-001'] : undefined,
  };

  useEffect(() => {
    if (isOpen) {
      aiClient.getDatabaseStatus().then(setDbStatus).catch(() => null);
      if (activeTab === 'usage') {
        aiClient.getUsageStats().then(setUsageStats).catch(() => null);
      }
    }
  }, [isOpen, activeTab]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput.trim();
    const newMessages = [...messages, { role: 'user' as const, content: userText }];
    setMessages(newMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await aiClient.chat(newMessages, userContext);
      setMessages([...newMessages, { role: 'assistant', content: res.message }]);
    } catch (err) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: `Security Notice: ${(err as Error).message}` },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleNlSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchLoading) return;
    setSearchLoading(true);
    try {
      const res = await aiClient.search(searchQuery, userContext);
      setSearchResult(res);
    } catch (err) {
      setSearchResult({ explanation: `Search failed: ${(err as Error).message}` });
    } finally {
      setSearchLoading(false);
    }
  };

  const handleFetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const res = await aiClient.getStudentInsights(insightsTargetStudent, userContext);
      setInsightsResult(res);
    } catch (err) {
      setInsightsResult({ error: (err as Error).message });
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    setQLoading(true);
    try {
      const res = await aiClient.generateQuestions({
        subject: qSubject,
        gradeLevel: 'Class 10',
        topic: qTopic,
        difficulty: qDifficulty,
        questionType: qType,
        count: 2,
        marksPerQuestion: qType === 'MCQ' ? 1 : 5,
        userContext,
      });
      setGeneratedQuestions(res);
    } catch (err) {
      console.error(err);
    } finally {
      setQLoading(false);
    }
  };

  const handleSummarize = async () => {
    setSummaryLoading(true);
    try {
      const res = await aiClient.summarizeDocument(docTitle, docContent, userContext);
      setSummaryResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setSummaryLoading(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl h-[88vh] max-h-[720px] min-h-[420px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">ERP AI</h2>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                  Role: {currentRole}
                </span>
                <span className="hidden sm:inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Google Gemini (gemini-3.8-flash)
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grounded institutional AI engine with active Google Gemini API integration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {dbStatus && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-2xs"
                title={dbStatus.message}
              >
                <Database className="w-3.5 h-3.5 text-blue-500" />
                <span>MySQL (Prisma)</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    dbStatus.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                  }`}
                />
              </div>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto text-xs font-medium bg-slate-50/50 dark:bg-slate-800/20">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            Assistant Chat
          </button>
          <button
            onClick={() => setActiveTab('nl_search')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'nl_search'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Natural Search
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'insights'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Student Insights
          </button>
          <button
            onClick={() => setActiveTab('quiz_gen')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'quiz_gen'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileQuestion className="w-3.5 h-3.5" />
            Question Generator
          </button>
          <button
            onClick={() => setActiveTab('summarize')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'summarize'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Summarizer
          </button>
          <button
            onClick={() => setActiveTab('usage')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'usage'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Governance & Quotas
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          {/* 1. CHAT TAB */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-full min-h-0">
              <div className="flex-1 min-h-0 overflow-y-auto space-y-3.5 pr-2">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 ${
                      m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        m.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs whitespace-pre-line ${
                        m.role === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-xs border border-slate-200/60 dark:border-slate-700/60'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 italic pl-11">
                    <Sparkles className="w-3.5 h-3.5 animate-spin text-blue-500" />
                    Querying secure ERP schema and reasoning...
                  </div>
                )}
              </div>

              {/* Sample Prompts */}
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5 text-xs">
                <span className="text-slate-400 self-center mr-1">Try:</span>
                <button
                  onClick={() => setChatInput('How many students are absent today?')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors"
                >
                  "How many students absent today?"
                </button>
                <button
                  onClick={() => setChatInput('What is the total fee collection this month?')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors"
                >
                  "Total fee collection this month?"
                </button>
                <button
                  onClick={() => setChatInput('Which students are flagged at-risk?')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors"
                >
                  "Which students are at-risk?"
                </button>
              </div>

              {/* Input form */}
              <form onSubmit={handleSendMessage} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Ask ERP AI as ${currentRole}...`}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-hidden"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="flex items-center justify-center px-4 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* 2. NATURAL LANGUAGE SEARCH TAB */}
          {activeTab === 'nl_search' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Natural Language ERP Search</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Type any query in plain English. The AI parses intent, checks your role permissions, and navigates directly to the relevant records.
                </p>
              </div>

              <form onSubmit={handleNlSearch} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. 'Show overdue fees', 'Find physics books', 'Students absent in 10-A'..."
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={searchLoading || !searchQuery.trim()}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-medium text-xs transition-colors flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  Parse Query
                </button>
              </form>

              {searchResult && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Target Module: <strong className="text-blue-600">{searchResult.category}</strong>
                    </span>
                    {searchResult.suggestedView && searchResult.category !== 'access_denied' && (
                      <button
                        onClick={() => {
                          setActiveView(searchResult.suggestedView);
                          onClose();
                        }}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 underline"
                      >
                        Jump to {searchResult.suggestedView} view →
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200">{searchResult.explanation}</p>
                  {searchResult.filters && Object.keys(searchResult.filters).length > 0 && (
                    <div className="text-xs bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-slate-600 dark:text-slate-300">
                      Applied Filters: {JSON.stringify(searchResult.filters)}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. STUDENT INSIGHTS TAB */}
          {activeTab === 'insights' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Student Performance & Risk Analysis</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Generates holistic pedagogical observations from multi-term grades and attendance.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={insightsTargetStudent}
                    onChange={(e) => setInsightsTargetStudent(e.target.value)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="stu-001">Rahul Sharma (Class 10-A)</option>
                    <option value="stu-004">Rohan Kulkarni (At-Risk)</option>
                    <option value="stu-003">Ananya Gupta (Class 10-A)</option>
                  </select>
                  <button
                    onClick={handleFetchInsights}
                    disabled={insightsLoading}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-medium transition-colors"
                  >
                    {insightsLoading ? 'Analyzing...' : 'Generate Insights'}
                  </button>
                </div>
              </div>

              {insightsResult && !insightsResult.error && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-base">
                        {insightsResult.studentName} ({insightsResult.admissionId})
                      </h4>
                      <p className="text-xs text-slate-500">
                        Attendance: <strong>{insightsResult.attendanceSummary?.rate}%</strong> ({insightsResult.attendanceSummary?.trend})
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                      Overall Score: {insightsResult.academicSummary?.averageScore}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <h5 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2">Strong Subject Areas</h5>
                      <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                        {insightsResult.academicSummary?.strongSubjects?.map((s: string, i: number) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <h5 className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-2">Areas for Growth</h5>
                      <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                        {insightsResult.areasForImprovement?.map((a: string, i: number) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <h5 className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-2">Faculty Action Items</h5>
                    <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                      {insightsResult.actionableRecommendations?.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[11px] text-slate-400 italic">{insightsResult.disclaimer}</p>
                </div>
              )}

              {insightsResult?.error && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/20 p-4 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{insightsResult.error}</span>
                </div>
              )}
            </div>
          )}

          {/* 4. QUIZ & QUESTION GENERATOR TAB */}
          {activeTab === 'quiz_gen' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">AI Question & Assessment Creator</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Draft standards-aligned questions with automatic answer keys and rationales.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs text-slate-500 font-medium">Subject</label>
                  <input
                    type="text"
                    value={qSubject}
                    onChange={(e) => setQSubject(e.target.value)}
                    className="w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Topic / Unit</label>
                  <input
                    type="text"
                    value={qTopic}
                    onChange={(e) => setQTopic(e.target.value)}
                    className="w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Format</label>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as any)}
                    className="w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="MCQ">Multiple Choice (MCQ)</option>
                    <option value="Short">Short Answer</option>
                    <option value="Long">Essay / Numerical</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-medium">Difficulty</label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value as any)}
                    className="w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="easy">Easy (Knowledge)</option>
                    <option value="medium">Medium (Application)</option>
                    <option value="hard">Hard (Analysis)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleGenerateQuestions}
                  disabled={qLoading}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-medium transition-colors"
                >
                  {qLoading ? 'Generating Questions...' : 'Generate Questions'}
                </button>
              </div>

              {generatedQuestions.length > 0 && (
                <div className="space-y-3 pt-2">
                  {generatedQuestions.map((q, i) => (
                    <div
                      key={q.id || i}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                        <span>Q{i + 1}. {q.question}</span>
                        <span className="text-blue-600">[{q.marks} Marks]</span>
                      </div>
                      {q.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                          {q.options.map((opt: string, optIdx: number) => (
                            <div
                              key={optIdx}
                              className={`p-2 rounded-lg border ${
                                opt === q.correctAnswer
                                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span className="font-semibold mr-1.5">{String.fromCharCode(65 + optIdx)}.</span>
                              {opt}
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-slate-500 pt-1 border-t border-slate-200 dark:border-slate-700">
                        <strong>Rationale:</strong> {q.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. DOCUMENT SUMMARIZER TAB */}
          {activeTab === 'summarize' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Document & Policy Summarizer</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Condenses circulars, meeting minutes, and notices into concise executive bullets.
                </p>
              </div>

              <div>
                <label className="text-xs text-slate-500 font-medium">Document Title</label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500 font-medium">Source Content</label>
                <textarea
                  rows={4}
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSummarize}
                  disabled={summaryLoading || !docContent.trim()}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-medium transition-colors"
                >
                  {summaryLoading ? 'Processing...' : 'Summarize Text'}
                </button>
              </div>

              {summaryResult && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{summaryResult.title}</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{summaryResult.executiveSummary}</p>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">Key Takeaways:</h5>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                      {summaryResult.keyPoints?.map((p: string, i: number) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. GOVERNANCE & USAGE TAB */}
          {activeTab === 'usage' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">AI Usage, Audits & Token Quotas</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Institutional oversight tracking API consumption, costs, and RBAC compliance.
                </p>
              </div>

              {usageStats ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[11px] text-slate-500 font-medium">Total AI Calls</span>
                      <p className="text-lg font-bold text-slate-900 dark:text-white">{usageStats.totalRequests}</p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[11px] text-slate-500 font-medium">Total Tokens</span>
                      <p className="text-lg font-bold text-blue-600">{usageStats.totalTokens}</p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[11px] text-slate-500 font-medium">Estimated Cost</span>
                      <p className="text-lg font-bold text-emerald-600">${usageStats.estimatedCost}</p>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[11px] text-slate-500 font-medium">Safety Rate</span>
                      <p className="text-lg font-bold text-indigo-600">100%</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">Recent AI Audit Trail:</h4>
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                      <table className="w-full text-left">
                        <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          <tr>
                            <th className="p-2.5">User</th>
                            <th className="p-2.5">Role</th>
                            <th className="p-2.5">Feature</th>
                            <th className="p-2.5">Tokens</th>
                            <th className="p-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {usageStats.recentLogs?.map((log: any) => (
                            <tr key={log.id}>
                              <td className="p-2.5 font-medium">{log.userName}</td>
                              <td className="p-2.5 text-slate-500">{log.userRole}</td>
                              <td className="p-2.5 font-mono">{log.feature}</td>
                              <td className="p-2.5">{log.totalTokens}</td>
                              <td className="p-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                    log.status === 'success'
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                  }`}
                                >
                                  {log.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Loading usage statistics...</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
