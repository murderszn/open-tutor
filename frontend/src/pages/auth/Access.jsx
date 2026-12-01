import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useClassroom } from '../../state/Classroom.jsx';
import { PageHeader, Card, Button, Select } from '../../components/AppUI.jsx';
import { Avatar } from '../../components/Avatar.jsx';
import { CloudSyncPanel } from '../../components/CloudSyncPanel.jsx';
import { joinClassroomWithCode, isAuthenticated, setActiveJoinCode } from '../../lib/api.js';
import { inspectSnapshot } from '../../state/persistence.js';
import { validateClassroom, STORAGE_KEY } from '../../state/model.js';

function extractJoinCodeFromUrl() {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash || '';
  if (hash.includes('?')) {
    const params = new URLSearchParams(hash.substring(hash.indexOf('?')));
    const code = params.get('code');
    if (code) return code.trim().toUpperCase();
  }
  const search = window.location.search || '';
  if (search) {
    const params = new URLSearchParams(search);
    const code = params.get('code');
    if (code) return code.trim().toUpperCase();
  }
  return '';
}

export default function Access({ studentMode = false }) {
  const { data, dispatch, loadDemoClassroom } = useClassroom();
  const navigate = useNavigate();
  const location = useLocation();

  // Educator state
  const [name, setName] = useState(data.educator || '');
  const [educatorTab, setEducatorTab] = useState(() =>
    import.meta.env.DEV && !isAuthenticated() && data.students.length ? 'local' : 'cloud');

  // Learner state
  const [selected, setSelected] = useState(data.activeStudentId || data.students[0]?.id || '');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  // Join Code state
  const [showCodeInput, setShowCodeInput] = useState(() => new URLSearchParams(location.search).get('join') === '1');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinMessage, setJoinMessage] = useState('');

  // Auto-join from URL parameter if present
  useEffect(() => {
    if (!studentMode) return;
    if (new URLSearchParams(location.search).get('join') === '1') setShowCodeInput(true);
    const codeFromUrl = extractJoinCodeFromUrl();
    if (codeFromUrl && (!data.students.length || codeFromUrl !== data.settings?.school?.joinCode)) {
      setJoinCodeInput(codeFromUrl);
      handleJoin(codeFromUrl);
    }
  }, [studentMode, location.search]);

  async function handleJoin(codeToJoin) {
    const code = (codeToJoin || joinCodeInput).trim().toUpperCase();
    if (!code) return setError('Please enter a valid school code.');

    setError('');
    setJoinMessage('Connecting to school...');
    setJoinLoading(true);

    try {
      const res = await joinClassroomWithCode(code);
      if (res?.classroom) {
        const inspected = inspectSnapshot(JSON.stringify(res.classroom), validateClassroom);
        if (inspected.status === 'valid') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(inspected.data));
          setActiveJoinCode(res.joinCode || code);
          setJoinMessage(`Connected to ${res.schoolName || 'School'}! Loading...`);
          setTimeout(() => {
            const url = new URL(window.location.href);
            url.searchParams.delete('code');
            url.hash = '/student-login';
            window.history.replaceState(window.history.state, '', url);
            window.location.reload();
          }, 400);
          return;
        }
      }
      throw new Error('Classroom data received from cloud is invalid.');
    } catch (err) {
      setError(err.message || 'Could not connect to that school code. Check the code with your educator.');
      setJoinMessage('');
    } finally {
      setJoinLoading(false);
    }
  }

  function enter(e) {
    e.preventDefault();
    if (studentMode) {
      const profile = data.students.find(s => s.id === selected);
      if (!profile || profile.pin !== pin) {
        return setError('That PIN didn’t match. Ask your educator for help.');
      }
      if (dispatch({ type: 'session', session: { role: 'student', studentId: profile.id } })) {
        navigate('/student/today');
      }
    } else if (name.trim() && dispatch({ type: 'educator', name: name.trim() })) {
      navigate(data.students.length ? '/' : '/onboarding');
    }
  }

  const school = data.settings?.school || {};
  const currentBannerId = school.bannerId || 'academy';
  const schoolEmblem = school.emblem || '🏛️';
  const schoolName = school.name || (data.educator ? `${data.educator} Academy` : 'Homeschool Academy');

  return (
    <div className="setup-page">
      <PageHeader
        eyebrow="Welcome to OpenTutor"
        title={studentMode ? (data.students.length ? `Welcome to ${schoolName}` : 'Your learning space awaits.') : 'Educator Workspace & School Setup'}
        description={studentMode
          ? 'Choose your learner avatar and enter your 4-digit PIN to start learning.'
          : 'Access your homeschool classroom across all laptops and tablets, or set up a new school.'}
      />

      {studentMode ? (
        <div className="page-stack" style={{ maxWidth: '540px', margin: '0 auto', width: '100%' }}>
          {data.students.length > 0 && !showCodeInput ? (
            <Card as="form" className="page-stack" onSubmit={enter}>
              <div className="profile-summary">
                <span style={{ fontSize: '2rem' }}>{schoolEmblem}</span>
                <div>
                  <strong>{schoolName}</strong>
                  <div className="text-xs text-ink/70">
                    {data.students.length} enrolled learner{data.students.length > 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              <div className="profile-summary">
                <Avatar value={data.students.find(s => s.id === selected)?.avatar} />
                <div>
                  <strong>Choose your learner profile</strong>
                  <div className="text-xs text-ink/70">Grade {data.students.find(s => s.id === selected)?.grade || 'K'}</div>
                </div>
              </div>

              <label>
                Learner
                <Select
                  value={selected}
                  onChange={e => {
                    setSelected(e.target.value);
                    setError('');
                  }}
                >
                  {data.students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.nickname} (Grade {s.grade})
                    </option>
                  ))}
                </Select>
              </label>

              <label>
                4-digit PIN
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]{4}"
                  maxLength="4"
                  required
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  autoComplete="off"
                  placeholder="••••"
                />
              </label>

              {error && <p className="notice" role="alert">{error}</p>}
              <Button variant="primary">Open my learning plan →</Button>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', fontSize: '0.875rem' }}>
                <button
                  type="button"
                  onClick={() => setShowCodeInput(true)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent, #4f46e5)', cursor: 'pointer', padding: 0 }}
                >
                  Join another school with code
                </button>
                <Link className="back-link" to="/auth/login">
                  I’m an educator →
                </Link>
              </div>
            </Card>
          ) : (
            <Card as="form" className="page-stack" onSubmit={e => { e.preventDefault(); handleJoin(); }}>
              <div className="profile-summary">
                <span style={{ fontSize: '2rem' }}>🏫</span>
                <div>
                  <h3 style={{ margin: 0 }}>Join Your School</h3>
                  <p className="text-xs text-ink/70" style={{ margin: 0 }}>
                    Enter the School Code given by your educator (e.g. <code>OT-1001</code>).
                  </p>
                </div>
              </div>

              <label>
                School Join Code
                <input
                  type="text"
                  required
                  maxLength={35}
                  placeholder="e.g. OT-1001"
                  value={joinCodeInput}
                  onChange={e => setJoinCodeInput(e.target.value.toUpperCase())}
                  style={{ textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 'bold', fontSize: '1.25rem', textAlign: 'center' }}
                  autoComplete="off"
                />
              </label>

              {joinMessage && <p className="notice" style={{ background: '#f0fdf4', color: '#166534', borderColor: '#bbf7d0' }}>{joinMessage}</p>}
              {error && <p className="notice" role="alert">{error}</p>}

              <Button variant="primary" disabled={joinLoading}>
                {joinLoading ? 'Connecting...' : 'Connect to School →'}
              </Button>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                {data.students.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCodeInput(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--accent, #4f46e5)', cursor: 'pointer', padding: 0 }}
                  >
                    ← Back to learner login
                  </button>
                )}
                <Link className="back-link" to="/auth/login" style={{ marginLeft: 'auto' }}>
                  I’m an educator →
                </Link>
              </div>
            </Card>
          )}
        </div>
      ) : (
        <div className="page-stack" style={{ maxWidth: '640px', margin: '0 auto', width: '100%' }}>
          {/* Educator Mode Switcher */}
          <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--line, #e2e8f0)', paddingBottom: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setEducatorTab('cloud')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                border: 'none',
                fontWeight: 600,
                cursor: 'pointer',
                background: educatorTab === 'cloud' ? 'var(--accent, #4f46e5)' : 'transparent',
                color: educatorTab === 'cloud' ? '#ffffff' : 'inherit',
              }}
            >
              ☁️ Cloud Account (Sync Multi-Device)
            </button>
            <button
              type="button"
              onClick={() => setEducatorTab('local')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                border: 'none',
                fontWeight: 600,
                cursor: 'pointer',
                background: educatorTab === 'local' ? 'var(--accent, #4f46e5)' : 'transparent',
                color: educatorTab === 'local' ? '#ffffff' : 'inherit',
              }}
            >
              💻 Local Workspace Only
            </button>
          </div>

          {educatorTab === 'cloud' ? (
            <CloudSyncPanel id="access-cloud-sync" openSchedule />
          ) : (
            <Card as="form" className="page-stack" onSubmit={enter}>
              <div className="profile-summary">
                <span style={{ fontSize: '2rem' }}>💻</span>
                <div>
                  <h3 style={{ margin: 0 }}>Local Offline Workspace</h3>
                  <p className="text-xs text-ink/70" style={{ margin: 0 }}>
                    Work is saved only inside this browser on this computer.
                  </p>
                </div>
              </div>

              <label>
                What should we call you?
                <input
                  required
                  maxLength={30}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your first name or nickname"
                  autoComplete="nickname"
                />
              </label>

              {error && <p className="notice" role="alert">{error}</p>}
              <Button variant="primary">Open local workspace →</Button>
            </Card>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button
              type="button"
              className="ui-button btn-outline"
              onClick={() => {
                if (loadDemoClassroom()) navigate('/primer');
              }}
            >
              Try Interactive Demo (No signup required) →
            </button>
            <Link className="back-link" to="/student-login">
              I’m a learner →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
