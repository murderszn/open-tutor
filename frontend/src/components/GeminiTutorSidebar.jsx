import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useClassroom } from '../state/Classroom.jsx';
import { catalog } from '../data/content.js';
import {
  askSchoolTutor,
  getSchoolAiConfig,
  setSchoolAiConfig,
  getActiveJoinCode,
  submitCurriculumProposal,
} from '../lib/api.js';
import { GEMINI_MODELS, geminiAnswer, geminiGenerationConfig, normalizeGeminiModel } from '../lib/geminiModels.js';
import {
  getSavedReaderSpeed,
  getSavedReaderVoice,
  pickBestBrowserVoice,
  stripMarkdownForSpeech,
  synthesizeGeminiSpeech,
} from '../lib/naturalTts.js';
import {
  AI_TUTOR_MODES,
  createEmptyThread,
  deriveThreadTitle,
  getDefaultAiMode,
  getLocalGeminiKey,
  getSharePageContext,
  loadAiThreads,
  saveAiThreads,
  setLocalGeminiKey,
  setSharePageContext,
} from '../lib/aiSettings.js';

const STARTER_PROMPTS = [
  {
    id: 'explain',
    title: 'Explain this page',
    hint: 'Core idea in simple terms',
    prompt: 'Can you explain what is on this page and what the core learning goal is?',
  },
  {
    id: 'hint',
    title: 'Give me a hint',
    hint: 'Nudge me on the next step',
    prompt: 'Can you give me a gentle hint for this assignment without giving away the direct answer?',
  },
  {
    id: 'steps',
    title: 'Break into 3 steps',
    hint: 'Turn big work into small actions',
    prompt: 'Can you break down what I need to do into 3 simple, achievable steps?',
  },
  {
    id: 'quiz',
    title: 'Quick check quiz',
    hint: 'Practice to test understanding',
    prompt: 'Quiz me on this concept with 3 quick questions, one at a time, to test my understanding!',
  },
];

function extractPageContext(data, location, includePageSnippet = true) {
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
        instructions: includePageSnippet ? (task.instructions || task.description || '') : '',
        draft: includePageSnippet ? (data?.drafts?.[taskId] || data?.submissions?.[taskId]?.text || '') : '',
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

  if (includePageSnippet) {
    try {
      const mainEl = document.getElementById('app-main');
      if (mainEl) {
        context.pageSnippet = mainEl.innerText.replace(/\s+/g, ' ').slice(0, 1200);
      }
    } catch {
      // DOM snippet fallback
    }
  }

  return context;
}

function activeContextLabel(pageContext) {
  if (pageContext.assignment?.title) return pageContext.assignment.title;
  if (pageContext.task?.title) return pageContext.task.title;
  const path = pageContext.path || '/';
  if (path.startsWith('/primer') || path.startsWith('/student/primer')) return 'The Primer · Reading Studio';
  if (path.startsWith('/settings')) return 'Workspace Settings';
  if (path.startsWith('/library') || path.startsWith('/student/library')) return 'Resource Library';
  if (path.startsWith('/student/today')) return 'Today’s Plan';
  return `${pageContext.learnerName} · ${pageContext.learnerGrade === 'K' ? 'Kindergarten' : `Grade ${pageContext.learnerGrade}`}`;
}

export function GeminiTutorSidebar({ isOpen: propIsOpen, onToggle, onClose }) {
  const { data, dispatch } = useClassroom();
  const location = useLocation();
  const studentView = data.session?.role === 'student';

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

  const activeStudent = data?.students?.find(s => s.id === data.activeStudentId) || data?.students?.[0];
  const ownerKey = activeStudent?.id || 'educator';

  const [schoolConfig, setSchoolConfig] = useState(null);
  const [modelChoice, setModelChoice] = useState(null);
  const [panelView, setPanelView] = useState('chat'); // 'chat' | 'history' | 'settings'
  const [showPrompts, setShowPrompts] = useState(false);
  const [schoolKeyInput, setSchoolKeyInput] = useState('');
  const [localKeyInput, setLocalKeyInput] = useState(() => getLocalGeminiKey());
  const [hasLocalKey, setHasLocalKey] = useState(() => Boolean(getLocalGeminiKey()));
  const [savingKey, setSavingKey] = useState(false);
  const [submittingPropId, setSubmittingPropId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [activeAgentId, setActiveAgentId] = useState(() => getDefaultAiMode());
  const [shareContext, setShareContext] = useState(() => getSharePageContext());

  const [threads, setThreads] = useState(() => loadAiThreads(ownerKey));
  const [activeThreadId, setActiveThreadId] = useState(() => {
    const existing = loadAiThreads(ownerKey);
    return existing[0]?.id || createEmptyThread(getDefaultAiMode()).id;
  });
  const [messages, setMessages] = useState(() => {
    const existing = loadAiThreads(ownerKey);
    return existing[0]?.messages || [];
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Audio playback for assistant responses
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [loadingSpeechMsgId, setLoadingSpeechMsgId] = useState(null);
  const speechAudioRef = useRef(null);
  const speechTokenRef = useRef(0);

  // Voice dictation in composer
  const speechSupported = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const [dictating, setDictating] = useState(false);
  const recognitionRef = useRef(null);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);

  const joinCode = data?.settings?.school?.joinCode || getActiveJoinCode();
  const selectedModel = modelChoice?.joinCode === joinCode ? modelChoice?.model : undefined;
  const model = normalizeGeminiModel(selectedModel || schoolConfig?.model);
  const pageContext = extractPageContext(data, location, shareContext);

  // Sync threads when switching learners
  useEffect(() => {
    const saved = loadAiThreads(ownerKey);
    setThreads(saved);
    if (saved.length > 0) {
      setActiveThreadId(saved[0].id);
      setMessages(saved[0].messages || []);
      setActiveAgentId(saved[0].mode || getDefaultAiMode());
    } else {
      const fresh = createEmptyThread(getDefaultAiMode());
      setActiveThreadId(fresh.id);
      setMessages([]);
    }
    setError('');
    setPanelView('chat');
  }, [ownerKey]);

  // Persist non-empty conversation threads cleanly
  useEffect(() => {
    if (!activeThreadId || messages.length === 0) return;
    setThreads(prev => {
      const idx = prev.findIndex(t => t.id === activeThreadId);
      const nextThread = {
        id: activeThreadId,
        title: deriveThreadTitle(messages),
        mode: activeAgentId,
        updatedAt: Date.now(),
        messages,
      };
      const updated = idx >= 0
        ? prev.map((t, i) => (i === idx ? nextThread : t))
        : [nextThread, ...prev];
      const sorted = [...updated].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 12);
      saveAiThreads(ownerKey, sorted);
      return sorted;
    });
  }, [messages, activeThreadId, activeAgentId, ownerKey]);

  // Auto-resize composer textarea smoothly (1 to ~5 lines)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [inputPrompt, isOpen]);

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
    if (isOpen && panelView === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, panelView]);

  useEffect(() => {
    try {
      localStorage.setItem('opentutor.ai_tutor_open', isOpen ? 'true' : 'false');
    } catch {
      // storage unavailable
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        if (showPrompts) setShowPrompts(false);
        else if (panelView !== 'chat') setPanelView('chat');
        else handleClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showPrompts, panelView]);

  useEffect(() => () => {
    stopSpeechPlayback();
    stopDictation();
    abortControllerRef.current?.abort();
  }, []);

  function stopSpeechPlayback() {
    speechTokenRef.current += 1;
    if (speechAudioRef.current) {
      try {
        speechAudioRef.current.pause();
        speechAudioRef.current.src = '';
      } catch {
        // ignore audio teardown errors
      }
      speechAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
    setLoadingSpeechMsgId(null);
  }

  async function toggleSpeakMessage(msg) {
    if (speakingMsgId === msg.id || loadingSpeechMsgId === msg.id) {
      stopSpeechPlayback();
      return;
    }
    const cleanText = stripMarkdownForSpeech(msg.text, 1800);
    if (!cleanText) return;

    stopSpeechPlayback();
    const token = speechTokenRef.current;
    const rate = getSavedReaderSpeed();
    const voice = getSavedReaderVoice();
    setLoadingSpeechMsgId(msg.id);

    const synth = await synthesizeGeminiSpeech({
      text: cleanText,
      voice,
      style: 'lesson',
      joinCode,
    });
    if (speechTokenRef.current !== token) return;
    setLoadingSpeechMsgId(null);

    if (synth?.url) {
      const audio = new Audio(synth.url);
      audio.playbackRate = rate;
      speechAudioRef.current = audio;
      setSpeakingMsgId(msg.id);
      audio.addEventListener('ended', () => {
        if (speechTokenRef.current === token) setSpeakingMsgId(null);
      });
      audio.addEventListener('error', () => {
        if (speechTokenRef.current === token) setSpeakingMsgId(null);
      });
      audio.play().catch(() => {
        if (speechTokenRef.current === token) setSpeakingMsgId(null);
      });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(cleanText);
      const best = pickBestBrowserVoice(window.speechSynthesis.getVoices());
      if (best) utter.voice = best;
      utter.rate = rate;
      utter.pitch = 1.02;
      utter.onend = () => { if (speechTokenRef.current === token) setSpeakingMsgId(null); };
      utter.onerror = () => { if (speechTokenRef.current === token) setSpeakingMsgId(null); };
      setSpeakingMsgId(msg.id);
      window.speechSynthesis.speak(utter);
    }
  }

  function stopDictation() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setDictating(false);
  }

  function toggleDictation() {
    if (!speechSupported) return;
    if (dictating) {
      stopDictation();
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';
    recognitionRef.current = rec;
    setDictating(true);

    rec.onresult = event => {
      let chunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          chunk += `${event.results[i][0].transcript} `;
        }
      }
      if (chunk.trim()) {
        setInputPrompt(prev => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${chunk.trim()}`);
      }
    };
    rec.onend = () => setDictating(false);
    rec.onerror = () => setDictating(false);
    try {
      rec.start();
    } catch {
      setDictating(false);
    }
  }

  const handleApplyLiveOverride = (path, content) => {
    if (!path || !content) return;
    dispatch({ type: 'assignment-override', path, content });
    setFeedback('Applied live overwrite. The assignment is now updated on your screen.');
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
        proposedBy: activeStudent?.nickname || (studentView ? 'Learner' : 'Educator'),
        summary: 'AI Tutor generated complete assignment with questions and answers',
        joinCode: schoolConfig?.joinCode || joinCode,
      });
      setFeedback('Proposal submitted to Cloudflare for educator review.');
      setTimeout(() => setFeedback(''), 6000);
    } catch (err) {
      setError(err.message || 'Failed to submit proposal to Cloudflare.');
    } finally {
      setSubmittingPropId(null);
    }
  };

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
      setPanelView('chat');
      setFeedback('School AI key saved to Cloudflare.');
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      setLocalGeminiKey(trimmed);
      setLocalKeyInput(trimmed);
      setHasLocalKey(true);
      setSchoolKeyInput('');
      setPanelView('chat');
      setFeedback('Saved Gemini key locally in this browser.');
      setTimeout(() => setFeedback(''), 4000);
      if (err?.message) setError('');
    } finally {
      setSavingKey(false);
    }
  }

  function handleSaveLocalKeyOnly() {
    const saved = setLocalGeminiKey(localKeyInput);
    setHasLocalKey(Boolean(saved));
    setFeedback(saved ? 'Local browser Gemini key saved.' : 'Local browser Gemini key removed.');
    setTimeout(() => setFeedback(''), 4000);
  }

  function startNewChat() {
    if (loading) abortControllerRef.current?.abort();
    stopSpeechPlayback();
    const fresh = createEmptyThread(activeAgentId);
    setActiveThreadId(fresh.id);
    setMessages([]);
    setError('');
    setShowPrompts(false);
    setPanelView('chat');
    setTimeout(() => textareaRef.current?.focus(), 20);
  }

  function openThread(thread) {
    if (!thread) return;
    if (loading) abortControllerRef.current?.abort();
    stopSpeechPlayback();
    setActiveThreadId(thread.id);
    setMessages(thread.messages || []);
    setActiveAgentId(thread.mode || getDefaultAiMode());
    setError('');
    setPanelView('chat');
  }

  function deleteThread(threadId, e) {
    e?.stopPropagation();
    const next = threads.filter(t => t.id !== threadId);
    setThreads(next);
    saveAiThreads(ownerKey, next);
    if (threadId === activeThreadId) {
      if (next.length > 0) {
        setActiveThreadId(next[0].id);
        setMessages(next[0].messages || []);
      } else {
        const fresh = createEmptyThread(activeAgentId);
        setActiveThreadId(fresh.id);
        setMessages([]);
      }
    }
  }

  async function callDirectGemini(key, modelId, history, ctx, signal) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(key)}`;
    const modeObj = AI_TUTOR_MODES.find(m => m.id === activeAgentId) || AI_TUTOR_MODES[0];
    const contextNote = shareContext && ctx.pageSnippet
      ? `\n\nActive workspace (${ctx.path}): ${ctx.pageSnippet.slice(0, 900)}`
      : '';
    const systemPrompt = `You are OpenTutor AI (${modeObj.label}), an encouraging pedagogical guide. Target Learner: ${ctx.learnerName} (Grade ${ctx.learnerGrade}). Guide clearly using questions, hints, and age-appropriate steps without doing the student's work for them.${contextNote}`;
    const contents = history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

    const res = await fetch(endpoint, {
      method: 'POST',
      signal,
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

  async function sendTurn(userText, baseHistory = messages) {
    const cleanText = (userText || '').trim();
    if (!cleanText || loading) return;

    stopSpeechPlayback();
    setPanelView('chat');
    setShowPrompts(false);
    setError('');

    const userMsg = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: cleanText,
      timestamp: Date.now(),
    };

    const nextHistory = [...baseHistory, userMsg];
    setMessages(nextHistory);
    setInputPrompt('');
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const latestCtx = extractPageContext(data, location, shareContext);

    try {
      const res = await askSchoolTutor({
        prompt: cleanText,
        history: nextHistory,
        pageContext: latestCtx,
        model: selectedModel,
        joinCode,
        agentId: activeAgentId,
        signal: controller.signal,
      });

      if (res?.response) {
        setMessages(prev => [...prev, {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          mode: activeAgentId,
          text: res.response,
          timestamp: Date.now(),
        }]);
        return;
      }
      throw new Error('No answer received from Cloudflare AI Tutor.');
    } catch (cloudflareErr) {
      if (cloudflareErr?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }

      const localKey = getLocalGeminiKey();
      if (localKey) {
        try {
          const directRes = await callDirectGemini(localKey, model, nextHistory, latestCtx, controller.signal);
          setMessages(prev => [...prev, {
            id: `asst-${Date.now()}`,
            role: 'assistant',
            mode: activeAgentId,
            text: directRes,
            timestamp: Date.now(),
          }]);
          return;
        } catch (directErr) {
          if (directErr?.name === 'AbortError' || controller.signal.aborted) return;
          setError(directErr.message || 'Direct Gemini API call failed.');
        }
      } else {
        setError(cloudflareErr.message || 'Connect a School or Local Gemini key in Tutor settings.');
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setLoading(false);
    }
  }

  function handleRegenerate() {
    if (loading || messages.length === 0) return;
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) return;
    const promptToRetry = messages[lastUserIdx].text;
    const prefixHistory = messages.slice(0, lastUserIdx);
    sendTurn(promptToRetry, prefixHistory);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendTurn(inputPrompt);
    }
  }

  async function copyMessage(id, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // clipboard fallback
    }
  }

  function toggleShareContext() {
    const next = !shareContext;
    setShareContext(setSharePageContext(next));
  }

  const assignmentPrompt = pageContext.assignment
    ? `Please generate a complete, rigorous assignment to replace the framework for "${pageContext.assignment.title}". Include: 1) Core Concept & Background, 2) Curated Reference Reading Links, 3) 5-8 Progressive Questions/Exercises with clear instructions, 4) Complete Self-Check Model Answer Key with grading criteria, 5) Deliverable requirements. Output the complete assignment formatted in clean Markdown so it can replace the starter file directly.`
    : null;

  const modelLabel = GEMINI_MODELS.find(option => option.id === model)?.label || model;
  const isConnected = Boolean(schoolConfig?.configured || hasLocalKey);
  const lastAssistantId = [...messages].reverse().find(m => m.role === 'assistant')?.id;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={handleToggle}
          className="tutor-floating-tab"
          aria-label="Open Gemini AI Tutor"
          title="Open OpenTutor AI"
        >
          <span className="text-sm" aria-hidden="true">✦</span>
          <span className="tab-label">AI Tutor</span>
          {activeStudent && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#b2f522]" title={`Ready for ${activeStudent.nickname}`} />
          )}
        </button>
      )}

      {isOpen && (
        <div
          className="tutor-backdrop"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="gemini-tutor-drawer"
        aria-label="OpenTutor AI Sidebar"
        aria-hidden={!isOpen}
        className={`app-tutor-sidebar ${isOpen ? 'is-open' : 'is-closed'}`}
      >
        {/* Minimal Gemini/Claude/ChatGPT-style header */}
        <div className="tutor-drawer-header">
          <div className="tutor-brand-pill">
            <span className="tutor-brand-spark" aria-hidden="true">✦</span>
            <h3>OpenTutor AI</h3>
            <span
              className={`tutor-conn-dot ${isConnected ? 'is-ready' : 'is-idle'}`}
              title={isConnected ? 'Gemini connected' : 'API key setup needed'}
            />
          </div>

          <div className="tutor-drawer-actions">
            <button
              type="button"
              onClick={startNewChat}
              className="tutor-tool-btn"
              title="New chat"
              aria-label="Start new chat"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setPanelView(v => (v === 'history' ? 'chat' : 'history'))}
              className={`tutor-tool-btn${panelView === 'history' ? ' is-active' : ''}`}
              title="Chat history"
              aria-label="Chat history"
              aria-expanded={panelView === 'history'}
              aria-controls="tutor-history"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 7v5l3 2" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setPanelView(v => (v === 'settings' ? 'chat' : 'settings'))}
              className={`tutor-tool-btn${panelView === 'settings' ? ' is-active' : ''}`}
              title="Tutor settings"
              aria-label="Tutor settings"
              aria-expanded={panelView === 'settings'}
              aria-controls="tutor-settings"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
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

        {/* Active context bar */}
        <div className="tutor-context-bar">
          <span className="tutor-context-label" title={activeContextLabel(pageContext)}>
            <span className="tutor-context-prefix">{shareContext ? 'Viewing:' : 'General chat ·'}</span>{' '}
            {shareContext ? activeContextLabel(pageContext) : `${pageContext.learnerName}`}
          </span>
          <button
            type="button"
            onClick={toggleShareContext}
            className={`tutor-context-toggle${shareContext ? ' is-on' : ''}`}
            aria-pressed={shareContext}
            title={shareContext ? 'Pause automatic page context' : 'Include active lesson context'}
          >
            <span className="tutor-context-dot" aria-hidden="true" />
            <span>{shareContext ? 'Context on' : 'Paused'}</span>
          </button>
        </div>

        {/* History Drawer */}
        {panelView === 'history' && (
          <div id="tutor-history" className="tutor-subpanel tutor-history-panel">
            <div className="tutor-subpanel-head">
              <h4>Recent chats</h4>
              <button type="button" className="tutor-text-link" onClick={startNewChat}>+ New chat</button>
            </div>
            {threads.length === 0 ? (
              <p className="tutor-subpanel-empty">
                Conversations you start for {activeStudent?.nickname || 'this workspace'} will appear here.
              </p>
            ) : (
              <ul className="tutor-history-list">
                {threads.map(thread => (
                  <li key={thread.id} className={`tutor-history-item${thread.id === activeThreadId && messages.length > 0 ? ' is-current' : ''}`}>
                    <button
                      type="button"
                      className="tutor-history-open"
                      onClick={() => openThread(thread)}
                    >
                      <span className="tutor-history-title">{thread.title}</span>
                      <span className="tutor-history-meta">{thread.messages?.length || 0} msgs</span>
                    </button>
                    <button
                      type="button"
                      className="tutor-history-del"
                      aria-label={`Delete chat ${thread.title}`}
                      onClick={e => deleteThread(thread.id, e)}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Settings Drawer */}
        {panelView === 'settings' && (
          <div id="tutor-settings" className="tutor-subpanel tutor-settings-panel">
            <div className="tutor-subpanel-head">
              <h4>Tutor connection</h4>
              <Link
                to={studentView ? '/student/settings' : '/settings'}
                onClick={handleClose}
                className="tutor-text-link"
              >
                Full settings →
              </Link>
            </div>

            {schoolConfig?.configured && !schoolConfig.isLocal ? (
              <div className="tutor-status-banner is-ok">
                <strong>✓ School Key active on Cloudflare</strong>
                <span>Key: <code>{schoolConfig.maskedKey || '••••••••'}</code></span>
              </div>
            ) : hasLocalKey ? (
              <div className="tutor-status-banner is-ok">
                <strong>✓ Local Browser Key active</strong>
                <span>Stored in this browser for direct Gemini calls.</span>
              </div>
            ) : (
              <p className="tutor-subpanel-copy">
                Connect your School Gemini Key (Cloudflare D1) or add a local browser key for instant replies and voice TTS.
              </p>
            )}

            <form onSubmit={handleSaveSchoolKey} className="tutor-settings-form">
              <label htmlFor="tutor-school-key">School Gemini API Key</label>
              <div className="tutor-key-row">
                <input
                  id="tutor-school-key"
                  type="password"
                  placeholder={schoolConfig?.configured ? 'Replace school key…' : 'AIzaSy...'}
                  value={schoolKeyInput}
                  onChange={e => setSchoolKeyInput(e.target.value)}
                />
                <button type="submit" disabled={savingKey || !schoolKeyInput.trim()} className="tutor-key-save">
                  {savingKey ? 'Saving…' : 'Save'}
                </button>
              </div>

              <label htmlFor="tutor-local-key">Local Browser Key (offline/dev fallback)</label>
              <div className="tutor-key-row">
                <input
                  id="tutor-local-key"
                  type="password"
                  placeholder="AIzaSy..."
                  value={localKeyInput}
                  onChange={e => setLocalKeyInput(e.target.value)}
                />
                <button type="button" onClick={handleSaveLocalKeyOnly} className="tutor-key-save is-secondary">
                  {localKeyInput.trim() ? 'Use local' : 'Clear'}
                </button>
              </div>

              <label htmlFor="tutor-model">Model</label>
              <select
                id="tutor-model"
                value={model}
                onChange={e => setModelChoice({ joinCode, model: e.target.value })}
                className="tutor-control tutor-select-full font-mono"
              >
                {!GEMINI_MODELS.some(option => option.id === model) && <option value={model}>{modelLabel}</option>}
                {GEMINI_MODELS.map(m => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </form>
          </div>
        )}

        {/* Main Chat Scroll Area */}
        {panelView === 'chat' && (
          <div className="tutor-message-list">
            {messages.length === 0 ? (
              <div className="tutor-welcome">
                <div className="tutor-welcome-badge" aria-hidden="true">✦</div>
                <h4>How can I help {activeStudent?.nickname || 'you'} today?</h4>
                <p>
                  Ask about this lesson, get a step-by-step hint, or practice out loud together.
                </p>

                <div className="tutor-starter-grid">
                  {STARTER_PROMPTS.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={loading}
                      onClick={() => sendTurn(item.prompt)}
                      className="tutor-starter-card"
                    >
                      <strong>{item.title}</strong>
                      <span>{item.hint}</span>
                    </button>
                  ))}
                  {assignmentPrompt && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => sendTurn(assignmentPrompt)}
                      className="tutor-starter-card tutor-starter-accent"
                    >
                      <strong>Generate assignment with answer key</strong>
                      <span>Draft a complete markdown lesson for this topic</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              messages.map(msg => {
                const isUser = msg.role === 'user';
                const modeObj = AI_TUTOR_MODES.find(m => m.id === (msg.mode || activeAgentId));
                const isLastAssistant = !isUser && msg.id === lastAssistantId;
                const isSpeaking = speakingMsgId === msg.id;
                const isLoadingSpeech = loadingSpeechMsgId === msg.id;
                const looksLikeDraft = !isUser && pageContext.assignment && (msg.text.includes('# ') || msg.text.includes('## ') || msg.text.includes('Question'));

                return (
                  <div
                    key={msg.id}
                    className={isUser ? 'tutor-msg-user-wrap' : 'tutor-msg-assistant'}
                  >
                    {isUser ? (
                      <div className="tutor-msg-user">{msg.text}</div>
                    ) : (
                      <>
                        <div className="tutor-msg-byline">
                          <span className="tutor-msg-spark" aria-hidden="true">✦</span>
                          <span>OpenTutor</span>
                          {modeObj && <span className="tutor-msg-mode-tag">· {modeObj.shortLabel}</span>}
                        </div>
                        <div className="tutor-prose prose prose-sm max-w-none break-words">
                          <Markdown remarkPlugins={[remarkGfm]}>
                            {msg.text}
                          </Markdown>
                        </div>

                        <div className="tutor-msg-actions">
                          <button
                            type="button"
                            onClick={() => copyMessage(msg.id, msg.text)}
                            className="tutor-msg-action-btn"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? '✓ Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSpeakMessage(msg)}
                            className={`tutor-msg-action-btn${isSpeaking ? ' is-speaking' : ''}`}
                            title={isSpeaking ? 'Stop reading aloud' : 'Read response aloud'}
                          >
                            {isLoadingSpeech ? 'Loading…' : isSpeaking ? '■ Stop' : '🔊 Listen'}
                          </button>
                          {isLastAssistant && (
                            <button
                              type="button"
                              onClick={handleRegenerate}
                              disabled={loading}
                              className="tutor-msg-action-btn"
                              title="Regenerate response"
                            >
                              ↻ Regenerate
                            </button>
                          )}
                        </div>

                        {looksLikeDraft && (
                          <div className="tutor-revision-card">
                            <div className="tutor-revision-head">
                              <span>Curriculum In-Place Revision</span>
                              <code>{pageContext.assignment.path.split('/').pop()}</code>
                            </div>
                            <p>Apply this draft live on your screen or submit it to Cloudflare as a suggested PR.</p>
                            <div className="tutor-revision-actions">
                              <button
                                type="button"
                                onClick={() => handleApplyLiveOverride(pageContext.assignment.path, msg.text)}
                                className="tutor-action-btn tutor-action-primary"
                              >
                                ⚡ Apply live overwrite
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSubmitProposal(pageContext.assignment, msg.text, msg.id)}
                                disabled={submittingPropId === msg.id}
                                className="tutor-action-btn tutor-action-dark"
                              >
                                {submittingPropId === msg.id ? 'Submitting…' : '☁️ Submit suggested PR'}
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })
            )}

            {loading && (
              <div className="tutor-thinking" role="status">
                <span className="tutor-thinking-dots" aria-hidden="true">
                  <i /><i /><i />
                </span>
                <span>OpenTutor is thinking…</span>
              </div>
            )}

            {feedback && (
              <div className="tutor-feedback-banner" role="status">
                <span>{feedback}</span>
                <button type="button" onClick={() => setFeedback('')} aria-label="Dismiss notice">✕</button>
              </div>
            )}

            {error && (
              <div className="notice storage-error text-xs" role="alert">
                <strong>Notice:</strong> {error}{' '}
                {!isConnected && (
                  <button
                    type="button"
                    onClick={() => setPanelView('settings')}
                    className="underline font-semibold ml-1"
                  >
                    Connect API key
                  </button>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Modern Gemini/Claude/ChatGPT floating pill composer */}
        <div className="tutor-input-area">
          {showPrompts && (
            <div id="tutor-prompts" className="tutor-prompts-popover" role="menu">
              {STARTER_PROMPTS.map(item => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  disabled={loading}
                  onClick={() => sendTurn(item.prompt)}
                  className="tutor-popover-item"
                >
                  <strong>{item.title}</strong>
                  <span>{item.hint}</span>
                </button>
              ))}
              {assignmentPrompt && (
                <button
                  type="button"
                  role="menuitem"
                  disabled={loading}
                  onClick={() => sendTurn(assignmentPrompt)}
                  className="tutor-popover-item is-accent"
                >
                  <strong>Generate assignment + key</strong>
                  <span>Create markdown assignment</span>
                </button>
              )}
            </div>
          )}

          <form
            onSubmit={e => {
              e.preventDefault();
              sendTurn(inputPrompt);
            }}
            className="tutor-composer-shell"
          >
            <textarea
              ref={textareaRef}
              rows="1"
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Message OpenTutor AI"
              placeholder={activeAgentId === 'primer-coach' ? 'Ask about a tricky word or sound…' : 'Ask OpenTutor AI…'}
              readOnly={loading}
              className="tutor-textarea"
            />
            <div className="tutor-composer-bar">
              <div className="tutor-composer-tools">
                <select
                  aria-label="Tutor mode"
                  className="tutor-mode-pill"
                  value={activeAgentId}
                  onChange={event => setActiveAgentId(event.target.value)}
                >
                  {AI_TUTOR_MODES.map(m => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowPrompts(prev => !prev)}
                  className={`tutor-icon-pill${showPrompts ? ' is-active' : ''}`}
                  aria-expanded={showPrompts}
                  aria-controls="tutor-prompts"
                  title="Quick prompts"
                  aria-label="Quick prompts"
                >
                  ✦
                </button>

                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleDictation}
                    className={`tutor-icon-pill${dictating ? ' is-recording' : ''}`}
                    title={dictating ? 'Stop voice input' : 'Dictate question'}
                    aria-label={dictating ? 'Stop voice input' : 'Dictate question'}
                    aria-pressed={dictating}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" x2="12" y1="19" y2="22" />
                    </svg>
                  </button>
                )}
              </div>

              {loading ? (
                <button
                  type="button"
                  onClick={() => abortControllerRef.current?.abort()}
                  className="tutor-send-circle is-stop"
                  aria-label="Stop generating"
                  title="Stop generating"
                >
                  ■
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!inputPrompt.trim()}
                  className="tutor-send-circle"
                  aria-label="Send message"
                  title="Send message"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5" />
                    <path d="m5 12 7-7 7 7" />
                  </svg>
                </button>
              )}
            </div>
          </form>
        </div>
      </aside>
    </>
  );
}
