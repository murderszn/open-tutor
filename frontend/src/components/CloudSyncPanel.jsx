import { useState, useEffect } from 'react';
import { useClassroom } from '../state/Classroom.jsx';
import { login, register, logout, getCurrentUser, isAuthenticated, fetchRemoteClassroom, getCloudScope, setActiveJoinCode } from '../lib/api.js';
import { Card, Button } from './AppUI.jsx';
import { STORAGE_KEY } from '../state/model.js';
import { switchCloudClassroom } from '../state/cloudCache.js';


export function CloudSyncPanel({ id = 'cloud-sync', openSchedule = false }) {
  const { data, remoteSyncStatus, performRemoteSync } = useClassroom();
  const [currentUser, setCurrentUserState] = useState(getCurrentUser);
  const [authed, setAuthed] = useState(isAuthenticated);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(data.educator || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    function onAuthExpired() {
      setAuthed(false);
      setCurrentUserState(null);
      setError('Your cloud session expired. Please sign in again.');
    }
    function onLogout() {
      setAuthed(false);
      setCurrentUserState(null);
      setMessage('Disconnected from cloud sync. Your local classroom remains safe.');
    }
    window.addEventListener('opentutor:auth_expired', onAuthExpired);
    window.addEventListener('opentutor:logout', onLogout);
    return () => {
      window.removeEventListener('opentutor:auth_expired', onAuthExpired);
      window.removeEventListener('opentutor:logout', onLogout);
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      let res;
      if (isRegisterMode) {
        res = await register({ email, password, displayName });
        setMessage('Cloud account created! Syncing classroom...');
      } else {
        res = await login({ email, password });
        setMessage('Signed in! Syncing classroom...');
      }

      setAuthed(true);
      setCurrentUserState(res.user);

      await openClassroom();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function openClassroom() {
    const scope = getCloudScope();
    const remote = await fetchRemoteClassroom();
    if (!remote || scope !== getCloudScope()) throw new Error('Sign in again to open your classroom.');
    const classroom = switchCloudClassroom(localStorage, remote, scope, { role: 'educator' });
    setActiveJoinCode('');
    if (openSchedule) window.location.hash = classroom.students.length ? '#/parent/schedule' : '#/onboarding';
    window.location.reload();
  }

  function handleSignOut() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && data.cloudSave?.scope === getCloudScope()) {
        localStorage.setItem(STORAGE_KEY + '.cache.' + data.cloudSave.scope, raw);
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch { setError('Could not preserve this classroom on this device. Check browser storage before signing out.'); return; }
    setActiveJoinCode('');
    logout();
    window.location.hash = '#/auth/login';
    window.location.reload();
  }

  return (
    <Card as="section" className="page-stack settings-section" id={id}>
      <div className="panel-heading">
        <div>
          <h2>{authed ? 'Your classroom account' : 'Educator sign-in'}</h2>
          <p className="muted">
            {authed
              ? 'Automatically synchronizes learners, tasks, and progress across all your laptops and tablets via Cloudflare D1.'
              : 'Sign in to access your classroom on multiple devices. Works offline and syncs when connected.'}
          </p>
        </div>
        <span className={`settings-tag ${authed ? 'tag-active' : ''}`}>
          {authed ? 'Cloud Connected' : 'Signed out'}
        </span>
      </div>

      {authed ? (
        <div className="page-stack">
          <div className="profile-summary">
            <span style={{ fontSize: '1.5rem' }}>☁️</span>
            <div>
              <strong>{currentUser?.displayName || 'Educator'}</strong>
              <div className="text-xs text-ink/70">{currentUser?.email}</div>
            </div>
            <span
              style={{
                marginLeft: 'auto',
                fontSize: '0.85rem',
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
                background: remoteSyncStatus === 'offline' ? '#fef3c7' : '#dcfce7',
                color: remoteSyncStatus === 'offline' ? '#92400e' : '#166534',
                fontWeight: 600,
              }}
            >
              {{ syncing: 'Syncing…', offline: 'Offline', conflict: 'Cloud changes need review', error: 'Save pending', synced: '✓ Synced', idle: 'Waiting to sync', local: 'Sign in to sync' }[remoteSyncStatus] || 'Waiting to sync'}
            </span>
          </div>

          <div className="button-row">
            {openSchedule
              ? <Button type="button" onClick={() => openClassroom().catch(err => setError(err.message))}>Open classroom</Button>
              : <Button type="button" onClick={performRemoteSync}>Check save status</Button>}
            <Button type="button" variant="ghost" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="page-stack">
          <div className="button-row" style={{ marginBottom: '0.5rem' }}>
            <Button
              type="button"
              variant={!isRegisterMode ? 'primary' : 'ghost'}
              onClick={() => { setIsRegisterMode(false); setError(''); setMessage(''); }}
            >
              Sign In
            </Button>
            <Button
              type="button"
              variant={isRegisterMode ? 'primary' : 'ghost'}
              onClick={() => { setIsRegisterMode(true); setError(''); setMessage(''); }}
            >
              Create Account
            </Button>
          </div>

          <p className="text-sm text-ink/80">
            {isRegisterMode
              ? 'Create your educator account to start a classroom with automatic saves.'
              : 'Sign in with your educator email to load your learners and progress on this device.'}
          </p>

          {isRegisterMode && (
            <label>
              Educator name
              <input
                type="text"
                required
                maxLength="40"
                placeholder="e.g. Teacher Jane"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="educator@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              minLength="6"
              autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
              placeholder="At least 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>

          <div>
            <Button type="submit" disabled={loading} variant="primary">
              {loading
                ? 'Connecting…'
                : isRegisterMode
                ? 'Create classroom'
                : 'Open my classroom'}
            </Button>
          </div>
        </form>
      )}

      {message && <p className="notice success" role="status">{message}</p>}
      {error && <p className="notice" role="alert">{error}</p>}
    </Card>
  );
}
