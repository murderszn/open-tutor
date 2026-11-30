import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useClassroom } from '../state/Classroom.jsx';
import { catalog } from '../data/content.js';
import {
  askSchoolTutor,
  getSchoolAiConfig,
  setSchoolAiConfig,
  getActiveJoinCode,
  isAuthenticated,
  submitCurriculumProposal
} from '../lib/api.js';

import { GEMINI_MODELS, geminiAnswer, geminiGenerationConfig, normalizeGeminiModel } from '../lib/geminiModels.js';

function getStoredLocalKey() {
  try {
    return localStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || '';
  } catch {
    return '';
  }
}

function extractPageContext(data, location) {
  const activeStudent = data?.students?.find(s => s.id === data.activeStudentId) || data?.students?.[0];
  const readingProfile = activeStudent ? data?.readingProfiles?.[activeStudent.id] || null : null;
  const context = {
    learnerName: activeStudent?.nickname || 'Learner',
    learnerGrade: activeStudent?.grade || 'K-12',
    learnerPacing: activeStudent?.pacing || 'Standard',
    readingProfile: readingProfile ? {
      level: readingProfile.level,
      bandLabel: readingProfile.bandLabel,
      focusSkills: readingProfile.focusSkills || [],
    } : null,
    path: location.pathname,
    pageTitle: typeof document !== 'undefined' ? document.title : '',
    task: null,
    assignment: null,
    scheduleInfo: null,
    pageSnippet: '',
  };

  let foundAssignment = null;
  const taskMatch = location.pathname.match(/\/(?:student\/assignments|parent\/tasks)\/([^/]+)/);
  if (taskMatch && data?.tasks) {
    const taskId = taskMatch[1];
    const task = data.tasks.find(t => t.id === taskId);
    if (task) {
      context.task = {
        title: task.title,
        subject: task.subject,
        grade: task.grade,
        week: task.week,
        instructions: task.instructions || task.description || '',
        draft: data?.drafts?.[taskId] || data?.submissions?.[taskId]?.text || '',
        status: task.status,
      };
      if (task.assignmentId) {
        foundAssignment = catalog.find(c => c.id === task.assignmentId);
      }
    }
  } else if (location.pathname.startsWith('/assignments/')) {
    const aId = location.pathname.replace('/assignments/', '');
    foundAssignment = catalog.find(c => c.id === aId);
  } else if (location.pathname === '/document') {
    const docPath = new URLSearchParams(location.search).get('path');
    if (docPath) {
      foundAssignment = catalog.find(c => c.path === docPath) || { id: docPath, path: docPath, title: 'Document Reading' };
    }
  }

  if (foundAssignment) {
    context.assignment = {
      id: foundAssignment.id,
      path: foundAssignment.path,
      title: foundAssignment.title,
      isOverridden: Boolean(data?.assignmentOverrides?.[foundAssignment.path]),
    };
  } else if (location.pathname.includes('/schedule') && data?.tasks) {
    const studentTasks = data.tasks.filter(t => t.studentId === data?.activeStudentId);
    context.scheduleInfo = `${studentTasks.length} tasks scheduled (${studentTasks.filter(t => t.status === 'Completed').length} completed).`;
  }

  try {
    const mainEl = document.getElementById('app-main');
    if (mainEl) {
      context.pageSnippet = mainEl.innerText.replace(/\s+/g, ' ').slice(0, 1200);
    }
  } catch {
    // DOM snippet fallback
  }

  return context;
}

export function GeminiTutorSidebar({ isOpen: propIsOpen, onToggle, onClose }) {
  const { data, dispatch } = useClassroom();
  const location = useLocation();

  const [internalOpen, setInternalOpen] = useState(() => {
    try {
      return localStorage.getItem('opentutor.ai_tutor_open') === 'true';
    } catch {
      return false;
    }
  });

  const isControlled = propIsOpen !== undefined;
  const isOpen = isControlled ? propIsOpen : internalOpen;

  const handleToggle = () => {
    if (onToggle) onToggle();
    else {
      setInternalOpen(prev => {
        const next = !prev;
        try { localStorage.setItem('opentutor.ai_tutor_open', next ? 'true' : 'false'); } catch {}
        return next;
      });
    }
  };

  const handleClose = () => {
    if (onClose) onClose();
    else {
      setInternalOpen(false);
      try { localStorage.setItem('opentutor.ai_tutor_open', 'false'); } catch {}
    }
  };

  const [schoolConfig, setSchoolConfig] = useState(null);
  const [modelChoice, setModelChoice] = useState(null);
  const [showConfig, setShowConfig] = useState(false);
  const [schoolKeyInput, setSchoolKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [submittingPropId, setSubmittingPropId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [activeAgentId, setActiveAgentId] = useState('teachers-aide');

  const [messages, setMessages] = useState(() => {
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Hello! I am your **OpenTutor AI Tutor**. Ask me anything about today’s lesson, request a hint, or have me break down a tricky concept into easy steps.',
        timestamp: Date.now(),
      },
    ];
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activeStudent = data?.students?.find(s => s.id === data.activeStudentId) || data?.students?.[0];
  const joinCode = data?.settings?.school?.joinCode || getActiveJoinCode();
  const selectedModel = modelChoice?.joinCode === joinCode ? modelChoice?.model : undefined;
  const model = normalizeGeminiModel(selectedModel || schoolConfig?.model);
  const pageContext = extractPageContext(data, location);

  const handleApplyLiveOverride = (path, content) => {
    if (!path || !content) return;
    dispatch({ type: 'assignment-override', path, content });
    setFeedback('⚡ Applied live overwrite! The assignment is now updated on your screen.');
    setTimeout(() => setFeedback(''), 5000);
  };

  const handleSubmitProposal = async (assignment, content, msgId) => {
    if (!assignment?.path || !content) return;
    setSubmittingPropId(msgId);
    setError('');
    try {
      await submitCurriculumProposal({
        assignmentId: assignment.id,
        assignmentPath: assignment.path,
        title: assignment.title,
        proposedContent: content,
        proposedBy: activeStudent?.nickname || (data.session?.role === 'student' ? 'Learner' : 'Educator'),
        summary: 'AI Tutor generated complete assignment with questions and answers',
        joinCode: schoolConfig?.joinCode || joinCode,
      });
      setFeedback('☁️ Proposal submitted to Cloudflare! Your educator can review it in the School Portal or pull it down via Git PR.');
      setTimeout(() => setFeedback(''), 6000);
    } catch (err) {
      setError(err.message || 'Failed to submit proposal to Cloudflare.');
    } finally {
      setSubmittingPropId(null);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('opentutor.ai_tutor_open', isOpen ? 'true' : 'false');
    } catch {
      // storage unavailable
    }
  }, [isOpen]);

  // Load school AI status from Cloudflare
  useEffect(() => {
    let active = true;
    async function checkSchoolConfig() {
      try {
        const res = await getSchoolAiConfig(joinCode);
        if (active && res) {
          setSchoolConfig(res);
        }
      } catch {
        // Offline or unconfigured
      }
    }
    checkSchoolConfig();
    return () => { active = false; };
  }, [joinCode, isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  async function handleSaveSchoolKey(e) {
    e?.preventDefault();
    const trimmed = schoolKeyInput.trim();
    if (!trimmed) return;
    setSavingKey(true);
    setError('');
    try {
      const res = await setSchoolAiConfig({ apiKey: trimmed, model });
      setSchoolConfig(res);
      setSchoolKeyInput('');
      setShowConfig(false);
    } catch (err) {
      // If unauthorized, offer local storage fallback
      try {
        localStorage.setItem('gemini_api_key', trimmed);
        setSchoolConfig({ configured: true, model, isLocal: true });
        setShowConfig(false);
      } catch {}
      setError(err?.message || 'Could not save to Cloudflare. Stored locally.');
    } finally {
      setSavingKey(false);
    }
  }

  async function handleSend(promptText = inputPrompt) {
    const userText = (promptText || '').trim();
    if (!userText || loading) return;

    setError('');
    const userMsg = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: Date.now(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputPrompt('');
    setLoading(true);

    const pageContext = extractPageContext(data, location);

    try {
      // Primary: Route securely through Cloudflare school proxy
      const res = await askSchoolTutor({
        prompt: userText,
        history: newHistory,
        pageContext,
        model: selectedModel,
        joinCode,
        agentId: activeAgentId,
      });

      if (res?.response) {
        const assistantMsg = {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          text: res.response,
          timestamp: Date.now(),
        };
        setMessages(prev => [...prev, assistantMsg]);
        return;
      }
      throw new Error('No answer received from Cloudflare AI Tutor.');
    } catch (cloudflareErr) {
      console.warn('Cloudflare tutor proxy notice:', cloudflareErr);

      // Fall back to a previously configured local key.
      const localKey = getStoredLocalKey();
      if (localKey) {
        try {
          const directRes = await callDirectGemini(localKey, model, newHistory, userText, pageContext);
          setMessages(prev => [...prev, {
            id: `asst-${Date.now()}`,
            role: 'assistant',
            text: directRes,
            timestamp: Date.now(),
          }]);
          return;
        } catch (directErr) {
          setError(directErr.message || 'Direct Gemini API call failed.');
        }
      } else {
        setError(cloudflareErr.message || 'Unable to connect to School AI Tutor.');
        setShowConfig(true);
      }
    } finally {
      setLoading(false);
    }
  }

  async function callDirectGemini(key, modelId, history, prompt, pageContext) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(key)}`;
    const systemPrompt = `You are OpenTutor AI Tutor, an inspiring pedagogical guide. Target Learner: ${pageContext.learnerName} (Grade ${pageContext.learnerGrade}). Socratic teaching only: ask questions and give hints without giving away answers.`;
    const contents = history.filter(m => m.id !== 'welcome').map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: geminiGenerationConfig(modelId),
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message || 'Google API error');
    const answer = geminiAnswer(json);
    if (!answer) throw new Error('No answer generated from Gemini. Please try again.');
    return answer;
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function copyMessage(id, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard fallback
    }
  }

  function clearChat() {
    if (window.confirm('Clear current tutor conversation?')) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          text: `Chat cleared. How can I help ${activeStudent?.nickname || 'you'} right now?`,
          timestamp: Date.now(),
        },
      ]);
      setError('');
    }
  }

  const isConfigured = Boolean(schoolConfig?.configured || getStoredLocalKey());

  return (
    <>
      {/* Floating Sister Tab (visible when sidebar is closed) */}
      {!isOpen && (
        <button
          type="button"
          onClick={handleToggle}
          className="tutor-floating-tab"
          aria-label="Open Gemini AI Tutor"
          title="Open Gemini AI Tutor (Cloudflare Secured)"
        >
          <span className="text-sm" aria-hidden="true">✨</span>
          <span className="tab-label">AI Tutor</span>
          {activeStudent && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#b2f522] animate-pulse" title={`Ready for ${activeStudent.nickname}`} />
          )}
        </button>
      )}

      {/* Backdrop for mobile / tablet screens */}
      {isOpen && (
        <div
          className="tutor-backdrop"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* Popout Right Drawer (Sister component to left app-sidebar) */}
      <aside
        id="gemini-tutor-drawer"
        aria-label="Gemini AI Tutor"
        aria-hidden={!isOpen}
        className={`app-tutor-sidebar ${isOpen ? 'is-open' : 'is-closed'}`}
      >
        {/* Drawer Header (Sister masthead) */}
        <div className="tutor-drawer-header">
          <div className="tutor-drawer-title-group">
            <div className="tutor-drawer-title-row">
              <span className="text-base text-[#2146e0]" aria-hidden="true">✨</span>
              <h3>OpenTutor AI</h3>
              <span className={`tutor-model-badge ${schoolConfig?.configured ? 'is-cloud' : ''}`}>
                {schoolConfig?.configured ? '☁️ ' : ''}{GEMINI_MODELS.find(option => option.id === model)?.label || model}
              </span>
            </div>
            <p className="tutor-drawer-sub">
              {activeStudent ? `Guiding ${activeStudent.nickname} (Gr ${activeStudent.grade})` : 'School-level learning tutor'}
            </p>
          </div>

          <div className="tutor-drawer-actions">
            <button
              type="button"
              onClick={() => setShowConfig(prev => !prev)}
              className="tutor-tool-btn"
              title="School AI Key Settings"
              aria-label="School AI Key Settings"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={clearChat}
              className="tutor-tool-btn"
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="tutor-tool-btn"
              title="Close sidebar"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>
        </div>

        {/* School AI Setup Panel (collapsible or when unconfigured) */}
        {(showConfig || !isConfigured) && (
          <div className="p-3.5 bg-[#f8fafc] border-b border-[#d6dce5] text-xs font-sans">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-[#090d18]">
                {schoolConfig?.configured ? '☁️ Cloudflare School AI Active' : 'Configure School AI (Cloudflare)'}
              </span>
              {isConfigured && (
                <button
                  type="button"
                  onClick={() => setShowConfig(false)}
                  className="text-stone-500 hover:text-stone-800"
                >
                  ✕ Close
                </button>
              )}
            </div>

            {schoolConfig?.configured ? (
              <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded mb-2">
                <p className="font-medium">✓ Stored securely on Cloudflare</p>
                <p className="text-[11px] text-emerald-700">
                  Key: <code>{schoolConfig.maskedKey || '••••••••'}</code> · Model: <strong>{schoolConfig.model || model}</strong>
                </p>
              </div>
            ) : (
              <p className="text-stone-600 mb-2 leading-relaxed">
                Enter your school’s Gemini API key. Stored securely on Cloudflare so student devices never receive or expose the key.
              </p>
            )}

            <form onSubmit={handleSaveSchoolKey} className="space-y-2">
              <div>
                <label className="block text-stone-600 mb-1">
                  {schoolConfig?.configured ? 'Update School Gemini API Key:' : 'School Gemini API Key:'}
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="password"
                    placeholder={schoolConfig?.configured ? 'Enter new key to replace…' : 'AIzaSy...'}
                    value={schoolKeyInput}
                    onChange={e => setSchoolKeyInput(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs border border-[#cbd2dc] rounded bg-white font-mono focus:outline-none focus:border-[#2146e0]"
                  />
                  <button
                    type="submit"
                    disabled={savingKey || !schoolKeyInput.trim()}
                    className="px-3 py-1.5 bg-[#090d18] text-[#b2f522] font-semibold rounded hover:bg-[#2146e0] hover:text-white disabled:opacity-40 transition-colors"
                  >
                    {savingKey ? 'Saving…' : 'Save to Cloudflare'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-stone-600 mb-1">
                  Model:
                </label>
                <select
                  value={model}
                  onChange={e => setModelChoice({ joinCode, model: e.target.value })}
                  className="w-full px-2 py-1.5 text-xs border border-[#cbd2dc] rounded bg-white font-mono focus:outline-none focus:border-[#2146e0]"
                >
                  {!GEMINI_MODELS.some(option => option.id === model) && <option value={model}>{model}</option>}
                  {GEMINI_MODELS.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-[11px] text-stone-500 pt-1 leading-normal">
                School key is managed in Cloudflare D1. Free keys available at{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-[#2146e0] font-medium"
                >
                  Google AI Studio ↗
                </a>
              </p>
            </form>
          </div>
        )}

        {/* Quick Suggestion Chips (Sister filter chips) */}
        <div className="tutor-chip-bar">
          {[
            { id: 'teachers-aide', label: 'Aide (Socratic)' },
            { id: 'subject-tutor', label: 'Subject Tutor' },
            { id: 'primer-coach', label: 'Primer Coach' },
          ].map(persona => (
            <button
              key={persona.id}
              type="button"
              onClick={() => setActiveAgentId(persona.id)}
              className={`filter-chip${activeAgentId === persona.id ? ' active' : ''}`}
              aria-pressed={activeAgentId === persona.id}
            >
              {persona.label}
            </button>
          ))}
          {pageContext.assignment && (
            <button
              type="button"
              onClick={() => handleSend(`Please generate a complete, rigorous assignment to replace the framework for "${pageContext.assignment.title}". Include: 1) Core Concept & Background, 2) Curated Reference Reading Links, 3) 5-8 Progressive Questions/Exercises with clear instructions, 4) Complete Self-Check Model Answer Key with grading criteria, 5) Deliverable requirements. Output the complete assignment formatted in clean Markdown so it can replace the starter file directly.`)}
              disabled={loading}
              className="filter-chip"
              style={{ background: '#f5f9ee', borderColor: '#84cc16', color: '#365314', fontWeight: 650 }}
              title="Generate a complete assignment with real questions and answer key"
            >
              ✨ Generate Full Assignment + Q&A
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSend('Can you explain what is on this page and what the core learning goal is?')}
            disabled={loading}
            className="filter-chip"
          >
            💡 Explain page
          </button>
          <button
            type="button"
            onClick={() => handleSend('Can you give me a gentle hint for this assignment without giving away the direct answer?')}
            disabled={loading}
            className="filter-chip"
          >
            🧩 Give hint
          </button>
          <button
            type="button"
            onClick={() => handleSend('Can you break down what I need to do into 3 simple, achievable steps?')}
            disabled={loading}
            className="filter-chip"
          >
            📝 3 steps
          </button>
          <button
            type="button"
            onClick={() => handleSend('Quiz me on this concept with one fun question to test my understanding!')}
            disabled={loading}
            className="filter-chip"
          >
            ❓ Quick quiz
          </button>
        </div>

        {/* Message Thread (Sister content list) */}
        <div className="tutor-message-list">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`tutor-bubble ${msg.role === 'user' ? 'tutor-bubble-user' : 'tutor-bubble-assistant'}`}
            >
              <div className="prose prose-xs max-w-none break-words">
                <Markdown remarkPlugins={[remarkGfm]}>
                  {msg.text}
                </Markdown>
              </div>

              {msg.role === 'assistant' && (
                <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyMessage(msg.id, msg.text)}
                      className="text-[10px] text-slate-500 hover:text-ink font-mono transition-colors"
                    >
                      {copiedId === msg.id ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>

                  {pageContext.assignment && (msg.text.includes('# ') || msg.text.includes('## ') || msg.text.includes('Question')) && (
                    <div className="p-2.5 bg-white border border-[#cbd5e1] rounded text-xs flex flex-col gap-2 shadow-xs mt-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-ink">
                        <span>Curriculum In-Place Revision</span>
                        <span className="text-[10px] text-muted font-mono">{pageContext.assignment.path.split('/').pop()}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-tight">
                        This AI response contains an assignment draft. You can overwrite this assignment live on the website or submit it to Cloudflare as a suggested PR for your educator.
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApplyLiveOverride(pageContext.assignment.path, msg.text)}
                          className="px-2.5 py-1.5 bg-[#b2f522] text-[#090d18] font-bold rounded hover:bg-[#a3e618] transition-colors text-[11px] flex items-center gap-1 cursor-pointer"
                          title="Replace content directly on the website for this assignment"
                        >
                          <span>⚡ Apply Live Overwrite</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSubmitProposal(pageContext.assignment, msg.text, msg.id)}
                          disabled={submittingPropId === msg.id}
                          className="px-2.5 py-1.5 bg-[#090d18] text-white font-semibold rounded hover:bg-[#2146e0] transition-colors text-[11px] flex items-center gap-1 cursor-pointer"
                          title="Send to Cloudflare as a suggested PR for educator review"
                        >
                          <span>{submittingPropId === msg.id ? 'Submitting…' : '☁️ Submit Suggested PR'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="tutor-bubble tutor-bubble-assistant flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2146e0] animate-ping" />
              <span className="text-xs text-muted">Tutor is thinking…</span>
            </div>
          )}

          {feedback && (
            <div className="p-3 bg-[#f7fee7] border border-[#d9f99d] text-[#365314] text-xs rounded font-medium flex items-center justify-between">
              <span>{feedback}</span>
              <button type="button" onClick={() => setFeedback('')} className="text-[#4d7c0f] font-bold hover:text-black">✕</button>
            </div>
          )}

          {error && (
            <div className="notice storage-error text-xs" role="alert">
              <strong>Notice:</strong> {error}
              {!schoolConfig?.configured && (
                <button
                  type="button"
                  onClick={() => setShowConfig(true)}
                  className="block mt-1 underline font-semibold"
                >
                  Configure School AI on Cloudflare
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="tutor-input-area">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            className="tutor-input-form"
          >
            <textarea
              ref={textareaRef}
              rows="2"
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                activeStudent
                  ? `Ask a question for ${activeStudent.nickname}… (Enter to send)`
                  : 'Ask the tutor anything… (Enter to send)'
              }
              disabled={loading}
              className="tutor-textarea"
            />
            <button
              type="submit"
              disabled={loading || !inputPrompt.trim()}
              className="ui-button btn-dark shrink-0"
              style={{ minHeight: '44px', height: '48px', paddingInline: '14px' }}
              aria-label="Send question to tutor"
            >
              <span>Send ↗</span>
            </button>
          </form>
          <div className="tutor-meta-row">
            <span>Pedagogical Socratic guardrails</span>
            <span>{schoolConfig?.configured ? '🔒 Secured on Cloudflare' : 'Local / Setup'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
