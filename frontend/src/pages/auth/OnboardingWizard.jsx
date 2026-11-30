import { useState } from 'react';

import { useClassroom } from '../../state/Classroom.jsx';
import { getClassroomSettings, K12_GRADES } from '../../state/preferences.js';
import { DEFAULT_AVATAR } from '../../data/avatars.js';
import { Avatar, AvatarPicker } from '../../components/Avatar.jsx';
import { newId } from '../../state/model.js';
import { PageHeader, Card, Button, Select } from '../../components/AppUI.jsx';
export default function OnboardingWizard() {
  const { dispatch, data } = useClassroom();
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);
  const [grade, setGrade] = useState(() => getClassroomSettings(data).defaultGrade);
  const [pacing, setPacing] = useState(() => getClassroomSettings(data).defaultPacing);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  function next(e) {
    e.preventDefault(); setError('');
    if(step===0 && data.students.some(s=>s.nickname.toLowerCase()===nickname.trim().toLowerCase())) return setError('That nickname is already in your classroom. Choose another.');
    if(step<2) return setStep(step+1);
    const created = {id:newId(),nickname:nickname.trim(),avatar,grade,pacing,pin};
    if(dispatch({type:'profile',profile:created})) {setProfile(created);setStep(3);}
  }
  return <div className="setup-page"><PageHeader eyebrow="Classroom setup" title={profile ? 'Ready for a new beginning.' : 'Meet your learner.'} description="A nickname, a grade track, and a little room to grow."/>{!profile ? <Card as="form" className="page-stack" onSubmit={next}><ol className="setup-steps" aria-label="Setup progress">{['Profile','Learning pace','Access'].map((s,i)=><li key={s} aria-current={step===i?'step':undefined} className={step>=i?'is-current':''}><span>{i+1}</span>{s}</li>)}</ol>{step===0 && <><label>Learner nickname<input required autoFocus maxLength="30" value={nickname} onChange={e=>setNickname(e.target.value)} placeholder="First name or nickname"/></label><fieldset><legend>Choose an avatar</legend><AvatarPicker value={avatar} onChange={setAvatar} /></fieldset></>}{step===1 && <><label>Grade track<Select value={grade} onChange={e=>setGrade(e.target.value)}>{K12_GRADES.map(g=><option key={g} value={g}>{g==='K'?'Kindergarten':`Grade ${g}`}</option>)}</Select></label><p className="muted">Assignments stay within this learner’s grade. Available content varies by track.</p><label>Preferred pace<Select value={pacing} onChange={e=>setPacing(e.target.value)}>{['Flexible','Standard','Accelerated'].map(p=><option key={p}>{p}</option>)}</Select></label></>}{step===2 && <><div className="profile-summary"><Avatar value={avatar} /><div><h2>{nickname}</h2><p>Grade {grade} · {pacing}</p></div></div><label>Create a 4-digit learner PIN<input required inputMode="numeric" pattern="[0-9]{4}" maxLength="4" type="password" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))} autoComplete="off"/></label><p className="muted">The PIN opens the learner view on this device. This is a shared local classroom, not a secure online account.</p></>}{error && <p className="notice" role="alert">{error}</p>}<div className="button-row">{step>0 && <Button type="button" variant="secondary" onClick={()=>setStep(step-1)}>Back</Button>}<Button variant="primary" type="submit">{step===2?'Create learner':'Continue'} →</Button></div></Card> : <div className="page-stack"><Card id="student-signon-badge" as="section" className="learner-badge"><span className="badge-avatar"><Avatar value={profile.avatar} /></span><p className="section-kicker">OpenTutor learner badge</p><h2>{profile.nickname}</h2><p>Grade {profile.grade} · {profile.pacing}</p><div className="badge-pin"><span>Your PIN</span><strong>{profile.pin}</strong></div><p className="muted">Open Student view, choose your avatar, and enter your PIN.</p></Card><div className="button-row"><Button variant="primary" to="/parent/curriculum">Choose a first lesson →</Button><Button variant="secondary" onClick={()=>window.print()}>Print badge</Button><Button variant="ghost" to="/settings">View classroom</Button></div></div>}</div>;
}
