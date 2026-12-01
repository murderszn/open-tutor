export const AI_TUTOR_MODES = [
  { id: 'teachers-aide', label: 'Socratic aide', shortLabel: 'Socratic', description: 'Guides with hints and step-by-step questions' },
  { id: 'subject-tutor', label: 'Subject tutor', shortLabel: 'Tutor', description: 'Clear explanations with concrete examples' },
  { id: 'primer-coach', label: 'Primer coach', shortLabel: 'Reading', description: 'Phonics, decoding, and gentle reading help' },
];

export const DEFAULT_AI_MODE = 'teachers-aide';
const AI_MODE_STORAGE_KEY = 'opentutor.ai_default_mode';
const SHARE_CONTEXT_STORAGE_KEY = 'opentutor.ai_share_context';
const LOCAL_GEMINI_KEY_STORAGE = 'gemini_api_key';
const THREADS_STORAGE_KEY = 'opentutor.ai_threads_v1';

const MAX_THREADS_PER_OWNER = 12;
const MAX_MESSAGES_PER_THREAD = 40;

export function normalizeAiMode(value) {
  if (typeof value !== 'string') return DEFAULT_AI_MODE;
  const trimmed = value.trim().toLowerCase();
  const found = AI_TUTOR_MODES.find(mode => mode.id === trimmed);
  return found ? found.id : DEFAULT_AI_MODE;
}

export function getDefaultAiMode() {
  try {
    return normalizeAiMode(window.localStorage.getItem(AI_MODE_STORAGE_KEY));
  } catch {
    return DEFAULT_AI_MODE;
  }
}

export function setDefaultAiMode(modeId) {
  const normalized = normalizeAiMode(modeId);
  try {
    window.localStorage.setItem(AI_MODE_STORAGE_KEY, normalized);
  } catch {
    // storage unavailable
  }
  return normalized;
}

export function getSharePageContext() {
  try {
    const raw = window.localStorage.getItem(SHARE_CONTEXT_STORAGE_KEY);
    if (raw === 'false' || raw === '0') return false;
    return true;
  } catch {
    return true;
  }
}

export function setSharePageContext(enabled) {
  const value = Boolean(enabled);
  try {
    window.localStorage.setItem(SHARE_CONTEXT_STORAGE_KEY, value ? 'true' : 'false');
  } catch {
    // storage unavailable
  }
  return value;
}

export function getLocalGeminiKey() {
  try {
    return (window.localStorage.getItem(LOCAL_GEMINI_KEY_STORAGE) || import.meta.env?.VITE_GEMINI_API_KEY || '').trim();
  } catch {
    return '';
  }
}

export function setLocalGeminiKey(key) {
  const cleaned = typeof key === 'string' ? key.trim() : '';
  try {
    if (cleaned) {
      window.localStorage.setItem(LOCAL_GEMINI_KEY_STORAGE, cleaned);
    } else {
      window.localStorage.removeItem(LOCAL_GEMINI_KEY_STORAGE);
    }
  } catch {
    // storage unavailable
  }
  return cleaned;
}

export function createEmptyThread(mode = getDefaultAiMode()) {
  return {
    id: `thread-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New chat',
    mode: normalizeAiMode(mode),
    updatedAt: Date.now(),
    messages: [],
  };
}

export function deriveThreadTitle(messages = []) {
  if (!Array.isArray(messages)) return 'New chat';
  const firstUser = messages.find(m => m?.role === 'user' && typeof m.text === 'string' && m.text.trim());
  if (!firstUser) return 'New chat';
  const clean = firstUser.text.replace(/\s+/g, ' ').trim();
  return clean.length > 42 ? `${clean.slice(0, 41)}…` : clean;
}

function readAllThreadMaps() {
  try {
    const raw = window.localStorage.getItem(THREADS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
    .slice(-MAX_MESSAGES_PER_THREAD)
    .map(m => ({
      id: String(m.id || `msg-${Date.now()}`),
      role: m.role,
      text: m.text,
      mode: m.mode ? normalizeAiMode(m.mode) : undefined,
      timestamp: Number(m.timestamp) || Date.now(),
    }));
}

export function loadAiThreads(ownerKey = 'default') {
  const key = String(ownerKey || 'default');
  const all = readAllThreadMaps();
  const list = Array.isArray(all[key]) ? all[key] : [];
  return list
    .filter(item => item && typeof item === 'object' && item.id)
    .map(item => {
      const messages = sanitizeMessages(item.messages);
      return {
        id: String(item.id),
        title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : deriveThreadTitle(messages),
        mode: normalizeAiMode(item.mode),
        updatedAt: Number(item.updatedAt) || Date.now(),
        messages,
      };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_THREADS_PER_OWNER);
}

export function saveAiThreads(ownerKey = 'default', threads = []) {
  const key = String(ownerKey || 'default');
  const sanitized = (Array.isArray(threads) ? threads : [])
    .filter(item => item && typeof item === 'object' && item.id)
    .map(item => {
      const messages = sanitizeMessages(item.messages);
      return {
        id: String(item.id),
        title: deriveThreadTitle(messages) !== 'New chat'
          ? deriveThreadTitle(messages)
          : (typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'New chat'),
        mode: normalizeAiMode(item.mode),
        updatedAt: Number(item.updatedAt) || Date.now(),
        messages,
      };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_THREADS_PER_OWNER);

  try {
    const all = readAllThreadMaps();
    all[key] = sanitized;
    window.localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // storage unavailable
  }
  return sanitized;
}
