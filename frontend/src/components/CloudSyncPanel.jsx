import { useState, useEffect } from 'react';
import { useClassroom } from '../state/Classroom.jsx';
import { login, register, logout, getCurrentUser, isAuthenticated, syncRemoteClassroom } from '../lib/api.js';
import { Card, Button } from './AppUI.jsx';
import { inspectSnapshot } from '../state/persistence.js';
import { validateClassroom, STORAGE_KEY } from '../state/model.js';

export function CloudSyncPanel({ id = 'cloud-sync', openSchedule = false }) {
  const { data, remoteSyncStatus, triggerRemoteSync, forcePullFromCloud, forcePushToCloud } = useClassroom();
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

      // Perform bidirectional sync immediately
      const syncResult = await syncRemoteClassroom(data, data?.updatedAt);
      if (openSchedule && syncResult?.classroom) {
        const classroom = { ...syncResult.classroom, version: 1, session: { role: 'educator' } };
        const inspected = inspectSnapshot(JSON.stringify(classroom), validateClassroom);
        if (inspected.status !== 'valid') throw new Error(inspected.error);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(inspected.data));
        window.location.hash = inspected.data.students.length ? '#/parent/schedule' : '#/onboarding';
        window.location.reload();
        return;
      }
      if (syncResult?.status === 'pulled' && syncResult?.classroom) {
        const normalized = { ...syncResult.classroom, version: 1 };
        const inspected = inspectSnapshot(JSON.stringify(normalized), validateClassroom);
        if (inspected.status === 'valid') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(inspected.data));
          window.location.reload(); // Reload to refresh all state cleanly
          return;
        }
      } else if (syncResult?.status === 'pushed') {
        setMessage('Local classroom successfully uploaded to cloud! Available on all your devices.');
      } else {
        setMessage('Connected! Classroom is fully synchronized across devices.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleManualSync() {
    setError('');
    setMessage('Syncing with Cloudflare D1...');
    setLoading(true);
    try {
      const syncResult = await syncRemoteClassroom(data, data?.updatedAt);
      if (syncResult?.status === 'pulled' && syncResult?.classroom) {
        const normalized = { ...syncResult.classroom, version: 1 };
        const inspected = inspectSnapshot(JSON.stringify(normalized), validateClassroom);
        if (inspected.status === 'valid') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(inspected.data));
          window.location.reload();
          return;
        }
      }
      setMessage('Classroom is synchronized with Cloudflare!');
    } catch (err) {
      setError(err.message || 'Sync failed. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForcePull() {
    setError('');
    setMessage('Pulling latest classroom from Cloudflare D1...');
    setLoading(true);
    try {
      const res = await forcePullFromCloud();
      setMessage(`Successfully pulled ${res.count} learner${res.count === 1 ? '' : 's'} from cloud! Reloading...`);
      setTimeout(() => window.location.reload(), 600);
    } catch (err) {
      setError(err.message || 'Failed to pull from cloud.');
      setLoading(false);
    }
  }

  async function handleForcePush() {
    setError('');
    setMessage('Uploading local classroom to Cloudflare D1...');
    setLoading(true);
    try {
      const res = await forcePushToCloud();
      setMessage(`Successfully uploaded ${res.count} learner${res.count === 1 ? '' : 's'} to Cloudflare D1!`);
    } catch (err) {
      setError(err.message || 'Failed to push to cloud.');
    } finally {
      setLoading(false);
    }
  }

  function handleSignOut() {
    logout();
    setMessage('Signed out of cloud account. Your data is still saved locally.');
  }

  return (
    <Card as="section" className="page-stack settings-section" id={id}>
      <div className="panel-heading">
        <div>
          <h2>Cloud & Cross-Device Sync</h2>
          <p className="muted">
            {authed
              ? 'Automatically synchronizes learners, tasks, and progress across all your laptops and tablets via Cloudflare D1.'
              : 'Sign in to access your classroom on multiple devices. Works offline and syncs when connected.'}
          </p>
        </div>
        <span className={`settings-tag ${authed ? 'tag-active' : ''}`}>
          {authed ? 'Cloud Connected' : 'Local Only'}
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
              {remoteSyncStatus === 'syncing' ? 'Syncing…' : remoteSyncStatus === 'offline' ? 'Offline' : '✓ Synced'}
            </span>
          </div>

          <div className="button-row">
            <Button type="button" disabled={loading} onClick={handleManualSync}>
              {loading ? 'Syncing…' : 'Sync now ⟳'}
            </Button>
            <Button type="button" variant="secondary" disabled={loading} onClick={handleForcePull}>
              ⬇️ Pull from Cloud
            </Button>
            <Button type="button" variant="secondary" disabled={loading} onClick={handleForcePush}>
              ⬆️ Push to Cloud
            </Button>
            <Button type="button" variant="ghost" onClick={handleSignOut}>
              Disconnect cloud account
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
              ? 'Create your free educator cloud account. Your existing local learners and progress will be securely uploaded to Cloudflare D1.'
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
                ? 'Create account & upload classroom'
                : 'Sign in & sync classroom'}
            </Button>
          </div>
        </form>
      )}

      {message && <p className="notice success" role="status">{message}</p>}
      {error && <p className="notice" role="alert">{error}</p>}
    </Card>
  );
}
