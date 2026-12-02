/**
 * OpenTutor API Client & Synchronization Engine
 * Handles communication with the Cloudflare Pages API,
 * maintaining full offline-first resilience.
 */

const TOKEN_KEY = 'opentutor.auth_token';
const API_URL_KEY = 'opentutor.api_url';
const USER_KEY = 'opentutor.current_user';

export function getApiBaseUrl() {
  if (typeof window === 'undefined') return '';
  if (window.location.hostname === 'open-tutor.pages.dev') return '';
  const stored = window.localStorage.getItem(API_URL_KEY);
  if (stored) return stored.replace(/\/+$/, '');
  return (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
}

export function setApiBaseUrl(url) {
  if (typeof window === 'undefined') return;
  if (!url) {
    window.localStorage.removeItem(API_URL_KEY);
  } else {
    window.localStorage.setItem(API_URL_KEY, url.trim().replace(/\/+$/, ''));
  }
}

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (typeof window === 'undefined') return;
  if (!token) {
    window.localStorage.removeItem(TOKEN_KEY);
  } else {
    window.localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getCurrentUser() {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(USER_KEY);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  if (typeof window === 'undefined') return;
  if (!user) {
    window.localStorage.removeItem(USER_KEY);
  } else {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function isConfigured() {
  const baseUrl = getApiBaseUrl();
  return Boolean(baseUrl || import.meta.env.PROD || import.meta.env.DEV);
}

export function isAuthenticated() {
  return Boolean(getAuthToken());
}

async function request(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const token = getAuthToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (res.status === 401 && token && getAuthToken() === token) {
      // Token invalid or expired
      setAuthToken(null);
      setCurrentUser(null);
      window.dispatchEvent(new CustomEvent('opentutor:auth_expired'));
    }

    const contentType = res.headers.get('content-type') || '';
    let data;
    if (contentType.includes('application/json')) {
      data = await res.json();
    } else {
      data = await res.text();
    }

    if (!res.ok) {
      const errorMsg = (typeof data === 'object' && data?.error) ? data.error : `HTTP ${res.status}: ${res.statusText}`;
      const err = new Error(errorMsg);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (error) {
    // Network error or server unreachable
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      error.isOffline = true;
    }
    throw error;
  }
}

/* ================== Auth Endpoints ================== */

export async function register({ email, password, displayName }) {
  const result = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, displayName }),
  });
  if (result.token) setAuthToken(result.token);
  if (result.user) setCurrentUser(result.user);
  return result;
}

export async function login({ email, password }) {
  const result = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (result.token) setAuthToken(result.token);
  if (result.user) setCurrentUser(result.user);
  return result;
}

export function logout() {
  setAuthToken(null);
  setCurrentUser(null);
  window.dispatchEvent(new CustomEvent('opentutor:logout'));
}

export async function checkSession() {
  if (!isAuthenticated()) return null;
  try {
    const result = await request('/api/auth/me');
    if (result.user) setCurrentUser(result.user);
    return result.user;
  } catch (err) {
    if (err.status === 401) {
      logout();
    }
    return null;
  }
}

const JOIN_CODE_KEY = 'opentutor.joined_code';

export function getActiveJoinCode() {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(JOIN_CODE_KEY) || '';
}

export function setActiveJoinCode(code) {
  if (typeof window === 'undefined') return;
  if (!code) {
    window.localStorage.removeItem(JOIN_CODE_KEY);
  } else {
    window.localStorage.setItem(JOIN_CODE_KEY, code.trim().toUpperCase());
  }
}

export function getCloudScope() {
  if (isAuthenticated() && getCurrentUser()?.id) return 'account/' + getCurrentUser().id;
  const code = getActiveJoinCode();
  return code ? 'school/' + code : '';
}

export function isSyncCapable(classroom) {
  return Boolean(getCloudScope()) && classroom?.settings?.school?.joinCode !== 'DEMO-2026';
}

/* ================== Classroom Endpoints ================== */

export async function fetchRemoteClassroom() {
  if (!isAuthenticated()) return null;
  return request('/api/classroom', { method: 'GET' });
}

export async function saveRemoteClassroom(classroom, lastKnownUpdatedAt, force = false) {
  if (!isAuthenticated()) return null;
  const query = force ? '?force=true' : '';
  return request(`/api/classroom${query}`, {
    method: 'PUT',
    body: JSON.stringify({ classroom, lastKnownUpdatedAt }),
  });
}

export async function joinClassroomWithCode(code) {
  const trimmed = (code || '').trim().toUpperCase();
  if (!trimmed) throw new Error('Enter a valid school join code.');
  return request('/api/classroom/join', {
    method: 'POST',
    body: JSON.stringify({ code: trimmed }),
  });
}

export async function fetchClassroomMaterial(path, classroomCode, signal) {
  const joinCode = classroomCode || getActiveJoinCode();
  return request(`/api/classroom/materials?${new URLSearchParams({ path })}`, {
    method: 'GET',
    headers: joinCode ? { 'X-Classroom-Code': joinCode } : {},
    signal,
  });
}

export async function syncRemoteClassroom(classroom, mutationId) {
  const scope = getCloudScope();
  if (!scope) throw new Error('Sign in or join your school to save.');
  const headers = scope.startsWith('school/') ? { 'X-Classroom-Code': getActiveJoinCode() } : {};
  const { cloudSave, ...document } = classroom;
  if (cloudSave?.writer?.role === 'student') {
    document.session = cloudSave.writer;
    document.activeStudentId = cloudSave.writer.studentId;
  }
  return request('/api/classroom/sync', {
    method: 'POST',
    headers,
    body: JSON.stringify({ classroom: document, baseUpdatedAt: document.updatedAt, mutationId }),
  });
}

/* ================== File endpoints ================== */

export async function uploadRemoteFile(fileBlob, metadata) {
  if (!getCloudScope()) throw new Error('Join your classroom to upload files.');
  const formData = new FormData();
  formData.append('file', fileBlob, metadata.name);
  if (metadata.id) formData.append('id', metadata.id);

  return request('/api/files/upload', {
    headers: isAuthenticated() ? {} : { 'X-Classroom-Code': getActiveJoinCode() },
    method: 'POST',
    body: formData,
  });
}

export function getRemoteFileUrl(fileIdOrGridFsId) {
  const baseUrl = getApiBaseUrl();
  return `${baseUrl}/api/files/${encodeURIComponent(fileIdOrGridFsId)}`;
}

export async function fetchRemoteFileBlob(fileIdOrGridFsId) {
  const baseUrl = getApiBaseUrl();
  const token = getAuthToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  else headers['X-Classroom-Code'] = getActiveJoinCode();

  const res = await fetch(`${baseUrl}/api/files/${encodeURIComponent(fileIdOrGridFsId)}`, {
    headers,
  });

  if (!res.ok) {
    throw new Error(`Failed to download remote file: HTTP ${res.status}`);
  }

  return res.blob();
}

/* ================== School AI Tutor Endpoints ================== */

export async function getSchoolAiConfig(joinCode) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;
  return request('/api/classroom/ai-config', {
    method: 'GET',
    headers,
  });
}

export async function setSchoolAiConfig({ apiKey, model }) {
  return request('/api/classroom/ai-config', {
    method: 'POST',
    body: JSON.stringify({ apiKey, model }),
  });
}

export async function clearSchoolAiConfig() {
  return request('/api/classroom/ai-config', {
    method: 'DELETE',
  });
}

export async function askSchoolTutor({ prompt, history, pageContext, model, joinCode, agentId, signal }) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;

  return request('/api/tutor', {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({ prompt, history, pageContext, model, joinCode: code, agentId }),
  });
}

export async function requestSchoolTts({ text, voice, style, joinCode }) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;

  return request('/api/tts', {
    method: 'POST',
    headers,
    body: JSON.stringify({ text, voice, style, joinCode: code }),
  });
}

export async function orchestrateAgents({
  mode = 'auto',
  agentId,
  workflowId,
  prompt,
  grade,
  subject,
  learnerContext,
  taskTitle,
  rubric,
  submissionText,
  model,
  joinCode,
}) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;

  return request('/api/agents/orchestrate', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      mode,
      agentId,
      workflowId,
      prompt,
      grade,
      subject,
      learnerContext,
      taskTitle,
      rubric,
      submissionText,
      model,
      joinCode: code,
    }),
  });
}

/* ================== Curriculum Proposals & Suggested PRs ================== */

export async function submitCurriculumProposal({
  assignmentId,
  assignmentPath,
  title,
  proposedContent,
  originalContent,
  summary,
  proposedBy,
  joinCode,
}) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;

  return request('/api/curriculum/proposals', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      assignmentId,
      assignmentPath,
      title,
      proposedContent,
      originalContent,
      summary,
      proposedBy,
      joinCode: code,
    }),
  });
}

export async function getCurriculumProposals(joinCode) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;

  return request(`/api/curriculum/proposals?joinCode=${encodeURIComponent(code || '')}`, {
    method: 'GET',
    headers,
  });
}

export async function updateCurriculumProposalStatus(id, status, joinCode) {
  const code = joinCode || getActiveJoinCode();
  const headers = {};
  if (code) headers['X-Classroom-Code'] = code;

  return request('/api/curriculum/proposals', {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ id, status, joinCode: code }),
  });
}

export async function deleteCurriculumProposal(id) {
  return request(`/api/curriculum/proposals?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}


