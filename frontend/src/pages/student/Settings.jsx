import { useState } from 'react';
import { useClassroom } from '../../state/Classroom.jsx';
import { Avatar, AvatarPicker } from '../../components/Avatar.jsx';
import { PreferencesPanel } from '../../components/settings/PreferencesPanel.jsx';
import { VoiceSettingsCard } from '../../components/settings/VoiceSettingsCard.jsx';
import { Button, Card, NeedsLearner, PageHeader, downloadFile } from '../../components/AppUI.jsx';

export default function StudentSettings({ recoveryOnly = false }) {
  const { data, student, dispatch, dispatchWithPendingGuard } = useClassroom();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  if (!student) return <NeedsLearner />;
  function chooseAvatar(avatar) {
    if (dispatch({ type: 'student-avatar', id: student.id, avatar })) { setMessage('Your avatar is saved.'); setError(''); }
    else { setMessage(''); setError('Your avatar could not be saved. Ask your educator to check classroom storage.'); }
  }
  return <div className="page-stack settings-page student-settings">
    <PageHeader eyebrow="Learning / My settings" title={recoveryOnly ? 'Let’s get some help.' : 'Make space for your way of learning.'} description={recoveryOnly ? 'Ask your educator to check the saved classroom before you keep working.' : 'Choose your avatar, make reading comfortable, and set a small focus session.'} />
    {recoveryOnly && <Card className="page-stack"><h2>Ask your educator</h2><p className="muted">Your educator manages classroom backups and recovery. Leave your work on screen and ask them for help.</p><div><Button to="/auth/login" variant="secondary">Open educator view →</Button></div></Card>}
    {!recoveryOnly && <><Card className="page-stack settings-section"><div className="panel-heading"><h2>My learner profile</h2><span className="settings-tag">Just for you</span></div><div className="settings-profile-summary"><span className="settings-avatar"><Avatar value={student.avatar} /></span><div><h3>{student.nickname}</h3><p className="muted">{student.grade === 'K' ? 'Kindergarten' : `Grade ${student.grade}`} · {student.pacing}</p></div></div><fieldset><legend>Choose your avatar</legend><AvatarPicker value={student.avatar} onChange={chooseAvatar} /></fieldset><p className="muted">Your educator manages your nickname, grade, learning pace, and PIN. Ask them if one needs to change.</p>{message && <p role="status" className="notice success">{message}</p>}{error && <p role="alert" className="notice">{error}</p>}</Card>
      <PreferencesPanel ownerId={student.id} key={student.id} studentMode />
      <VoiceSettingsCard />
      <Card className="page-stack settings-section"><div className="panel-heading"><h2>My notes &amp; work</h2></div><p className="muted">Your work and notes save in this browser. Ask your educator to make a classroom backup to keep a copy of your lessons and feedback.</p><div className="button-row"><Button to="/tools" variant="secondary">Open my scratchpad →</Button><Button type="button" variant="secondary" disabled={!data.notes[student.id]?.trim()} onClick={() => downloadFile(`${student.nickname}-notes.txt`, data.notes[student.id])}>Download my notes ↓</Button></div></Card></>}
    <Card className="page-stack settings-section"><h2>Finished for now?</h2><p className="muted">Leave your learner view before someone else uses this device. Your saved work stays here.</p><div className="button-row"><Button type="button" variant="secondary" onClick={() => dispatchWithPendingGuard({ type: 'session', session: null }, 'Some work could not be saved. Leave your view and discard its preserved text?')}>Leave student view</Button><Button to="/student/today" variant="ghost">Back to my plan →</Button></div></Card>
  </div>;
}
