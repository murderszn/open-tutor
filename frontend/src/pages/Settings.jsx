import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { STORAGE_KEY } from '../state/model.js';
import { useClassroom } from '../state/Classroom.jsx';
import { createClassroomBackup, parseClassroomBackup, restoreBackupFiles } from '../lib/classroomBackup.js';
import { MAX_BACKUP_BYTES } from '../lib/attachmentMetadata.js';
import { getClassroomSettings, K12_GRADES, PACING_OPTIONS } from '../state/preferences.js';
import { PreferencesPanel, SettingsConflict, useSettingsDraft } from '../components/settings/PreferencesPanel.jsx';
import { VoiceSettingsCard } from '../components/settings/VoiceSettingsCard.jsx';
import { downloadFile, EmptyState, PageHeader, Card, Button, Select } from '../components/AppUI.jsx';
import StudentSettings from './student/Settings.jsx';
import { Avatar, AvatarPicker } from '../components/Avatar.jsx';
import { localClassroom, localImportReport } from '../data/content.js';
import { CloudSyncPanel } from '../components/CloudSyncPanel.jsx';
import { MatriculationModal } from '../components/MatriculationModal.jsx';
import { GeminiSettingsCard } from '../components/GeminiSettingsCard.jsx';
import '../styles/settings.css';

const SETTINGS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'ai-voice', label: 'AI & Voice' },
  { id: 'profile', label: 'Profile & Defaults' },
  { id: 'learners', label: 'Learners' },
  { id: 'reading', label: 'Reading & Focus' },
  { id: 'cloud-backups', label: 'Cloud & Backups' },
];

const HASH_TO_TAB = {
  '#ai-tutor-settings': 'ai-voice',
  '#voice-reader-settings': 'ai-voice',
  '#educator-profile': 'profile',
  '#classroom-defaults': 'profile',
  '#learner-settings': 'learners',
  '#reading-preferences': 'reading',
  '#cloud-sync': 'cloud-backups',
  '#classroom-backups': 'cloud-backups',
};

function Feedback({ message, error }) {
  return <>{message && <p className="notice success" role="status">{message}</p>}{error && <p className="notice" role="alert">{error}</p>}</>;
}

function ClassroomProfile() {
  const { data, dispatch } = useClassroom();
  const educator = useSettingsDraft({ name: data.educator });
  const classroom = useSettingsDraft(getClassroomSettings(data));
  const [profileStatus, setProfileStatus] = useState({});
  const [classroomStatus, setClassroomStatus] = useState({});
  function saveEducator(event) {
    event.preventDefault();
    if (dispatch({ type: 'educator', name: educator.draft.name.trim() })) { educator.setDraft({ name: educator.draft.name.trim() }); educator.saved(); setProfileStatus({ message: 'Educator profile saved.' }); }
    else setProfileStatus({ error: 'Could not save your profile. Your nickname is still here; check the storage message and retry.' });
  }
  function saveClassroom(event) {
    event.preventDefault();
    if (dispatch({ type: 'classroom-settings', patch: { ...classroom.draft, name: classroom.draft.name.trim() } })) { classroom.setDraft({ ...classroom.draft, name: classroom.draft.name.trim() }); classroom.saved(); setClassroomStatus({ message: 'Classroom defaults saved. Existing learners and tasks keep their settings.' }); }
    else setClassroomStatus({ error: 'Could not save the classroom defaults. Check the values and storage message, then retry.' });
  }
  return <>
    <Card as="form" onSubmit={saveEducator} className="page-stack settings-section" id="educator-profile"><div className="panel-heading"><div><h2>Educator profile</h2><p className="muted">A first name or nickname for your classroom welcome.</p></div><span className="settings-tag">Teacher</span></div><label>Educator nickname<input required maxLength="30" autoComplete="nickname" value={educator.draft.name} onChange={e => educator.setDraft({ name: e.target.value })} /></label><SettingsConflict form={educator} /><div><Button type="submit">Save educator profile</Button></div><Feedback {...profileStatus} /></Card>
    <Card as="form" onSubmit={saveClassroom} className="page-stack settings-section" id="classroom-defaults"><div className="panel-heading"><div><h2>Classroom defaults</h2><p className="muted">Start new profiles and lessons with a plan that fits your classroom.</p></div><span className="settings-tag">New work only</span></div><label>Classroom name (optional)<input maxLength="60" value={classroom.draft.name} onChange={e => classroom.setDraft({ ...classroom.draft, name: e.target.value })} placeholder="e.g. Our learning studio" /></label><div className="form-grid"><label>Default grade for new learners<Select value={classroom.draft.defaultGrade} onChange={e => classroom.setDraft({ ...classroom.draft, defaultGrade: e.target.value })}>{K12_GRADES.map(grade => <option key={grade} value={grade}>{grade === 'K' ? 'Kindergarten' : `Grade ${grade}`}</option>)}</Select></label><label>Default pace for new learners<Select value={classroom.draft.defaultPacing} onChange={e => classroom.setDraft({ ...classroom.draft, defaultPacing: e.target.value })}>{PACING_OPTIONS.map(pace => <option key={pace}>{pace}</option>)}</Select></label><label>Default lesson length (minutes)<input required type="number" min="1" max="480" step="1" value={classroom.draft.defaultTaskMinutes} onChange={e => classroom.setDraft({ ...classroom.draft, defaultTaskMinutes: e.target.value === '' ? '' : Number(e.target.value) })} /></label></div><p className="muted">Lesson length applies to new tasks, curriculum assignments, and imported CSV tasks. You can change it on each task. Pace is a profile preference; it does not automatically assign extra work.</p><SettingsConflict form={classroom} /><div><Button type="submit">Save classroom defaults</Button></div><Feedback {...classroomStatus} /></Card>
  </>;
}

export default function Settings({ recoveryOnly = false } = {}) {
  const { data } = useClassroom();
  return data.session?.role === 'student' ? <StudentSettings recoveryOnly={recoveryOnly} /> : <ClassroomSettings recoveryOnly={recoveryOnly} />;
}

function ClassroomSettings({ recoveryOnly }) {
  const { data, dispatch, dispatchWithPendingGuard, restore, importLocalClassroom, recoveryRaw, blocked, canExportCurrentBackup } = useClassroom();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() => HASH_TO_TAB[location.hash] || 'all');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [backup, setBackup] = useState(null);
  const [readingBackup, setReadingBackup] = useState(false);
  const [exportingBackup, setExportingBackup] = useState(false);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [backupError, setBackupError] = useState('');
  const [editingStudentId, setEditingStudentId] = useState('');
  const [removingStudentId, setRemovingStudentId] = useState('');
  const [matriculatingStudent, setMatriculatingStudent] = useState(null);
  const [badgeId, setBadgeId] = useState('');
  const input = useRef(null);
  const editingStudent = data.students.find(student => student.id === editingStudentId);
  const profileDraft = useSettingsDraft(editingStudent || {});
  const badge = data.students.find(student => student.id === badgeId);

  useEffect(() => {
    if (location.hash && HASH_TO_TAB[location.hash]) {
      setActiveTab(HASH_TO_TAB[location.hash]);
      requestAnimationFrame(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }
  }, [location.hash]);

  const showSection = tabId => activeTab === 'all' || activeTab === tabId;

  async function readBackup(file) {
    if (!file) return;
    setReadingBackup(true); setBackup(null); setBackupMessage(''); setBackupError('');
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Choose a backup smaller than 150 MB.');
      const next = await parseClassroomBackup(await file.text());
      setBackup({ ...next, filename: file.name });
    } catch (e) { setBackupError(e instanceof SyntaxError ? 'This file is not readable JSON. Choose an OpenTutor classroom backup.' : e.message); }
    finally { setReadingBackup(false); if (input.current) input.current.value = ''; }
  }
  async function exportBackup() {
    setExportingBackup(true); setBackupMessage(''); setBackupError('');
    try {
      const next = await createClassroomBackup(data);
      downloadFile(`opentutor-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(next, null, 2), 'application/json');
      setBackupMessage('Classroom backup download started, including assignment files.');
    } catch (e) { setBackupError(e.message); }
    finally { setExportingBackup(false); }
  }
  async function exportEarlierClassroom() {
    try {
      const legacy = JSON.parse(localStorage.getItem(STORAGE_KEY + '.cache.legacy'));
      const backup = await createClassroomBackup(legacy);
      downloadFile('opentutor-earlier-classroom.json', JSON.stringify(backup), 'application/json');
    } catch (err) { setBackupError(err.message); }
  }
  async function restoreBackup() {
    setRestoringBackup(true); setBackupError('');
    try {
      await restoreBackupFiles(backup.files);
      if (!restore({ ...backup.data, session: null })) throw new Error('Could not restore the backup. The current classroom has not been replaced; check storage and retry.');
      setBackup(null); setEditingStudentId(''); setRemovingStudentId(''); setBadgeId(''); setBackupMessage('Classroom and assignment files restored.');
    } catch (e) { setBackupError(e.message); }
    finally { setRestoringBackup(false); }
  }
  function beginEdit(student) {
    setEditingStudentId(student.id); profileDraft.setDraft({ ...student }); setRemovingStudentId(''); setError(''); setMessage('');
  }
  function saveProfile(event) {
    event.preventDefault();
    const latest = data.students.find(student => student.id === editingStudentId);
    if (!latest) { setError('This learner was removed in another tab. Reload the learner list before editing.'); return; }
    const profile = { ...latest, ...profileDraft.draft, nickname: profileDraft.draft.nickname.trim() };
    if (dispatch({ type: 'profile', profile })) {
      setEditingStudentId(''); setError(''); setMessage(`${profile.nickname}’s profile was saved. Their work stays with them.`);
    } else { setMessage(''); setError('Could not save this profile. Use a unique nickname, a valid PIN, and check classroom storage.'); }
  }
  function showBadge(id) {
    setBadgeId(id);
    requestAnimationFrame(() => { const el = document.getElementById('student-signon-badge'); el?.scrollIntoView({ block: 'start' }); el?.focus({ preventScroll: true }); });
  }
  function confirmRemove(student) {
    if (dispatch({ type: 'delete-student', id: student.id })) {
      setRemovingStudentId(''); setEditingStudentId(''); setBadgeId(''); setError(''); setMessage(`${student.nickname} and their saved learner work were removed.`);
    } else { setMessage(''); setError('The learner could not be removed. Check the classroom storage message and retry.'); }
  }
  const removingStudent = data.students.find(student => student.id === removingStudentId);
  const removalTasks = removingStudent ? data.tasks.filter(task => task.studentId === removingStudent.id) : [];
  const removalSubmissionCount = removalTasks.filter(task => data.submissions[task.id]).length;
  const restoreWarning = blocked
    ? [canExportCurrentBackup && 'Download the retained classroom first if you want to keep it.', recoveryRaw !== null && 'Export the preserved raw snapshot to keep unreadable saved data.', !canExportCurrentBackup && recoveryRaw === null && 'No readable classroom or preserved snapshot is available to export.'].filter(Boolean).join(' ')
    : 'Download your current classroom backup first if you want to keep it.';

  return <div className="page-stack settings-page">
    <PageHeader eyebrow={recoveryOnly ? 'Classroom / Recovery' : 'Classroom / Settings'} title={recoveryOnly ? 'Recover this classroom.' : 'A classroom that fits.'} description={recoveryOnly ? 'Preserve a copy of saved work or restore a valid classroom backup.' : 'Manage AI tutoring, natural narrator voices, educator defaults, learner access, and backups.'} />
    {recoveryOnly && localStorage.getItem(STORAGE_KEY + '.cache.legacy') && <Card>
      <h2>Earlier classroom on this device</h2>
      <p>Download the classroom you used before signing in. You can restore it using the backup tools below.</p>
      <Button onClick={exportEarlierClassroom}>Download earlier classroom</Button>
    </Card>}
    {!recoveryOnly && localClassroom && <Card as="section" className="page-stack"><h2>Local learning-center import</h2><p>{localClassroom.students.map(s => `${s.nickname} · ${s.grade === 'K' ? 'Kindergarten' : `Grade ${s.grade}`}`).join(' / ')}</p><p>{localClassroom.tasks.length} schedule entries · {localImportReport.masterRows} original master entries · {localImportReport.enrichment.length} optional extensions.</p><p className="muted">Add missing profiles and tasks while keeping existing work, PINs, and feedback. Repeating the import skips entries already present.</p><div><Button onClick={() => { if (importLocalClassroom()) { setMessage('Learning-center plans imported. Existing work was kept.'); setError(''); } }}>Add missing learning-center content</Button></div><Feedback message={message} error={error} /></Card>}
    {!recoveryOnly && <>
      <div className="settings-tabs" role="tablist" aria-label="Settings categories">
        {SETTINGS_TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`settings-tab${activeTab === tab.id ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="settings-summary">
        <div><strong>{data.students.length}</strong><span>Learners</span></div>
        <div><strong>{data.tasks.length}</strong><span>Assigned tasks</span></div>
        <div><strong>{Object.keys(data.submissions).length}</strong><span>Saved submissions</span></div>
        <div><strong>{blocked ? 'Needs attention' : 'Ready'}</strong><span>Classroom storage</span></div>
      </div>

      {showSection('cloud-backups') && <CloudSyncPanel />}
      {showSection('ai-voice') && <>
        <GeminiSettingsCard />
        <VoiceSettingsCard />
      </>}
      {showSection('profile') && <ClassroomProfile />}
      {showSection('learners') && (
        <Card className="page-stack settings-section" id="learner-settings"><div className="panel-heading"><div><h2>Learner profiles &amp; access</h2><p className="muted">Manage grade tracks, PINs, avatars, and each learner’s reading preferences.</p></div><Button variant="secondary" to="/onboarding">＋ Add learner</Button></div>
          {!data.students.length ? <EmptyState title="Your first learner belongs here" description="Set up a nickname and grade track to begin planning." to="/onboarding" action="Add a learner" /> : <div className="profile-list">{data.students.map(student => editingStudentId === student.id ? <Card as="form" className="page-stack learner-edit-form" key={student.id} onSubmit={saveProfile}>
            <div className="panel-heading"><h3>Edit {student.nickname}’s profile</h3><Button type="button" variant="ghost" onClick={() => { setEditingStudentId(''); }}>Cancel</Button></div>
            <label>Learner nickname<input required maxLength="30" value={profileDraft.draft.nickname} onChange={e => profileDraft.setDraft({ ...profileDraft.draft, nickname: e.target.value })} /></label><div className="form-grid"><label>Grade track<Select value={profileDraft.draft.grade} onChange={e => profileDraft.setDraft({ ...profileDraft.draft, grade: e.target.value })}>{!K12_GRADES.includes(profileDraft.draft.grade) && <option value={profileDraft.draft.grade}>Legacy grade {profileDraft.draft.grade}</option>}{K12_GRADES.map(grade => <option key={grade} value={grade}>{grade === 'K' ? 'Kindergarten' : `Grade ${grade}`}</option>)}</Select></label><label>Preferred pace<Select value={profileDraft.draft.pacing} onChange={e => profileDraft.setDraft({ ...profileDraft.draft, pacing: e.target.value })}>{!PACING_OPTIONS.includes(profileDraft.draft.pacing) && <option>{profileDraft.draft.pacing}</option>}{PACING_OPTIONS.map(pace => <option key={pace}>{pace}</option>)}</Select></label><label>4-digit learner PIN<input required inputMode="numeric" pattern="[0-9]{4}" maxLength="4" type="password" autoComplete="off" value={profileDraft.draft.pin} onChange={e => profileDraft.setDraft({ ...profileDraft.draft, pin: e.target.value.replace(/\D/g, '') })} /></label></div><fieldset><legend>Avatar</legend><AvatarPicker value={profileDraft.draft.avatar} onChange={avatar => profileDraft.setDraft({ ...profileDraft.draft, avatar })} /></fieldset><p className="muted">Changing the grade keeps existing assignments in their original tracks. The updated grade applies to new curriculum choices.</p><SettingsConflict form={profileDraft} /><div><Button type="submit">{profileDraft.conflict ? 'Save my learner changes' : 'Save learner profile'}</Button></div>
          </Card> : <div className="profile-row settings-learner-row" key={student.id}><span className="profile-avatar"><Avatar value={student.avatar} /></span><div className="settings-learner-details"><h3>{student.nickname}</h3><p>{student.grade === 'K' ? 'Kindergarten' : `Grade ${student.grade}`} · {student.pacing}</p><details><summary>Show learner PIN</summary><strong className="font-mono">{student.pin}</strong></details></div><div className="button-row"><Button type="button" variant="secondary" disabled={student.id === data.activeStudentId} onClick={() => dispatchWithPendingGuard({ type: 'select', id: student.id }, 'Some work could not be saved. Switch learners and discard its preserved text?')}>{student.id === data.activeStudentId ? 'Selected' : 'Select learner'}</Button><Button type="button" variant="ghost" onClick={() => setMatriculatingStudent(student)}>Change grade 🎓</Button><Button type="button" variant="secondary" onClick={() => beginEdit(student)}>Edit &amp; preferences</Button><Button type="button" variant="ghost" onClick={() => showBadge(student.id)}>PIN badge</Button><Button type="button" variant="danger" onClick={() => { setRemovingStudentId(student.id); setEditingStudentId(''); }}>Remove</Button></div></div>)}</div>}
          {editingStudent && <PreferencesPanel key={editingStudent.id} ownerId={editingStudent.id} title={`${editingStudent.nickname}’s reading & focus`} />}
          {removingStudent && <div className="notice settings-removal" role="alert"><h3>Remove {removingStudent.nickname}?</h3><p>This removes the profile, {removalTasks.length} assigned tasks, {removalSubmissionCount} submissions, saved drafts, notes, and personal preferences.</p>{removalTasks.length > 0 && <details><summary>See the work included</summary><ul className="list-disc pl-5">{removalTasks.map(task => <li key={task.id}>{task.title}{data.submissions[task.id] ? ' · submitted work' : ''}</li>)}</ul></details>}<p>Download a classroom backup below before removing work you want to keep.</p><div className="button-row mt-3"><Button type="button" variant="danger" onClick={() => confirmRemove(removingStudent)}>Remove learner and listed work</Button><Button type="button" variant="secondary" onClick={() => setRemovingStudentId('')}>Keep learner</Button></div></div>}
          <Feedback message={message} error={error} />
        </Card>
      )}
      {showSection('reading') && <section id="reading-preferences"><PreferencesPanel ownerId="educator" title="My reading & focus" /></section>}
    </>}
    {(recoveryOnly || showSection('cloud-backups')) && (
      <Card className="page-stack settings-section" id="classroom-backups"><div className="panel-heading"><div><h2>{recoveryOnly ? 'Export or restore saved work' : 'Classroom backups'}</h2><p className="muted">Profiles, PINs, schedules, submissions, assignment files, feedback, notes, bookmarks, and preferences in one file.</p></div><span className="settings-tag">Teacher managed</span></div><p className="muted">Work saves locally in this browser first. Download a backup to keep an offline copy elsewhere. Backups include learner PINs, so keep them private.</p><div className="button-row">{canExportCurrentBackup && <Button type="button" disabled={exportingBackup || restoringBackup} onClick={exportBackup}>{exportingBackup ? 'Preparing backup…' : 'Download classroom backup ↓'}</Button>}{recoveryRaw !== null && <Button type="button" variant="secondary" onClick={() => downloadFile(`opentutor-preserved-snapshot-${new Date().toISOString().slice(0, 10)}.json`, recoveryRaw, 'application/json')}>Export preserved snapshot</Button>}<Button type="button" variant="secondary" disabled={readingBackup || restoringBackup} onClick={() => input.current?.click()}>{readingBackup ? 'Reading backup…' : 'Choose a backup to restore'}</Button><input ref={input} hidden type="file" accept=".json,application/json" aria-label="Choose classroom backup file" onChange={e => readBackup(e.target.files?.[0])} /></div>
        {backup && <div className="settings-backup-preview"><span className="section-kicker">Review before restoring</span><h3>{backup.filename}</h3><p>{getClassroomSettings(backup.data).name || 'Saved classroom'} · Educator: {backup.data.educator || 'Not named'}</p><dl><div><dt>Learners</dt><dd>{backup.data.students.length}</dd></div><div><dt>Tasks</dt><dd>{backup.data.tasks.length}</dd></div><div><dt>Submissions</dt><dd>{Object.keys(backup.data.submissions).length}</dd></div><div><dt>Assignment files</dt><dd>{backup.files.length}</dd></div></dl><p className="muted">Restoring replaces this browser’s classroom, including all saved work and preferences. {restoreWarning} The restored classroom opens without an active session.</p><div className="button-row"><Button type="button" disabled={restoringBackup || exportingBackup} onClick={restoreBackup}>{restoringBackup ? 'Restoring files…' : 'Replace classroom & restore'}</Button><Button type="button" variant="secondary" disabled={restoringBackup} onClick={() => setBackup(null)}>Cancel restore</Button></div></div>}
        <Feedback message={backupMessage} error={backupError} />
      </Card>
    )}
    {!recoveryOnly && showSection('profile') && <Card className="page-stack settings-section"><h2>Workspace &amp; storage</h2><p className="muted">Educator and student views organize a classroom on a shared device. Classroom data saves locally in this browser first, with optional Cloudflare D1 sync when you connect a school code.</p><div className="button-row"><Button type="button" variant="secondary" onClick={() => dispatchWithPendingGuard({ type: 'session', session: null }, 'Some work could not be saved. Leave your view and discard its preserved text?')}>Leave educator view</Button><Button to="/student-login" variant="ghost">Open student access →</Button></div></Card>}
    {badge && <Card className="settings-badge learner-badge page-stack" tabIndex={-1} id="student-signon-badge"><span className="badge-avatar"><Avatar value={badge.avatar} /></span><p className="section-kicker">OpenTutor learner badge</p><h2>{badge.nickname}</h2><p>{badge.grade === 'K' ? 'Kindergarten' : `Grade ${badge.grade}`} · {badge.pacing}</p><div className="badge-pin"><span>Your learner PIN</span><strong>{badge.pin}</strong></div><p className="muted">Open Student view, choose your avatar, and enter your PIN.</p><div className="button-row"><Button type="button" onClick={() => window.print()}>Print learner badge</Button><Button type="button" variant="secondary" onClick={() => setBadgeId('')}>Close badge</Button></div></Card>}
    {matriculatingStudent && <MatriculationModal student={matriculatingStudent} onClose={() => setMatriculatingStudent(null)} />}
  </div>;
}
