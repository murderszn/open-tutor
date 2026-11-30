import { useEffect, useRef, useState } from 'react';
import { Button, Card, Select } from '../AppUI.jsx';
import { useClassroom } from '../../state/Classroom.jsx';
import { DEFAULT_PREFERENCES, FOCUS_LENGTHS, getPreferences } from '../../state/preferences.js';

/** Keep typed settings when another tab updates the saved version. */
export function useSettingsDraft(value) {
  const serialized = JSON.stringify(value);
  const [draft, setDraft] = useState(value);
  const draftString = JSON.stringify(draft);
  const previous = useRef(serialized);
  const [conflict, setConflict] = useState(false);
  useEffect(() => {
    if (previous.current === serialized) return;
    if (draftString === previous.current || draftString === serialized) {
      setDraft(JSON.parse(serialized)); setConflict(false);
    } else setConflict(true);
    previous.current = serialized;
  }, [serialized, draftString]);
  return { draft, setDraft, conflict, dirty: serialized !== draftString, saved: () => setConflict(false), reload: () => { setDraft(JSON.parse(serialized)); setConflict(false); } };
}

export function SettingsConflict({ form }) {
  if (!form.conflict) return null;
  return <div className="notice" role="alert"><p>Newer settings were saved while you were editing. Load that copy, or save your changes to replace it.</p><Button type="button" variant="secondary" onClick={form.reload}>Load latest saved settings</Button></div>;
}
export function PreferencesPanel({ ownerId, title = 'Reading & focus', studentMode = false }) {
  const { data, dispatch } = useClassroom();
  const form = useSettingsDraft(getPreferences(data, ownerId));
  const { draft, setDraft } = form;
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  function save(event) {
    event.preventDefault();
    if (dispatch({ type: 'preferences', ownerId, patch: draft })) {
      form.saved(); setError(''); setMessage('Preferences saved. New focus sessions use your chosen length.');
    } else { setMessage(''); setError('Could not save your preferences. Your choices are still here; retry when storage is available.'); }
  }
  return <Card as="form" className="page-stack settings-section" onSubmit={save} aria-label={title}>
    <div className="panel-heading"><div><h2>{title}</h2><p className="muted">{studentMode ? 'Make lessons easier to read and find a focus time that works for you.' : 'Choose how lessons and resources read in this view.'}</p></div><span className="settings-tag">Personal preferences</span></div>
    <div className="form-grid">
      <label>Reading text size<Select value={draft.readingSize} onChange={e => setDraft({ ...draft, readingSize: e.target.value })}><option value="standard">Standard</option><option value="large">Large</option><option value="extra-large">Extra large</option></Select></label>
      <label>Reading spacing<Select value={draft.readingSpacing} onChange={e => setDraft({ ...draft, readingSpacing: e.target.value })}><option value="standard">Standard</option><option value="relaxed">More space between lines</option></Select></label>
      <label>Default focus session<Select value={draft.focusMinutes} onChange={e => setDraft({ ...draft, focusMinutes: Number(e.target.value) })}>{FOCUS_LENGTHS.map(n => <option value={n} key={n}>{n} minutes</option>)}</Select></label>
      <label className="checkbox-label settings-checkbox"><input type="checkbox" checked={draft.reduceMotion} onChange={e => setDraft({ ...draft, reduceMotion: e.target.checked })} /><span>Reduce motion<span className="settings-field-help">Keep transitions still in your view. Your device’s reduced-motion setting is always respected.</span></span></label>
    </div>
    <div className="reading-preview"><span className="section-kicker">Reading preview</span><p style={{ fontSize: ({ standard: 15, large: 18, 'extra-large': 21 })[draft.readingSize], lineHeight: draft.readingSpacing === 'relaxed' ? 2.2 : 1.85 }}>Every good question is a place to begin. Read one step, try an idea, and leave room to wonder.</p></div>
    <SettingsConflict form={form} />
    <div className="button-row"><Button type="submit" disabled={!form.dirty && !error}>{form.conflict ? 'Save my preferences' : 'Save preferences'}</Button><Button type="button" variant="secondary" onClick={() => { setDraft({ ...DEFAULT_PREFERENCES }); setMessage('Defaults are ready. Save to apply them.'); }}>Use default preferences</Button>{form.dirty && <span className="muted">Unsaved changes</span>}</div>
    {message && <p role="status" className="notice success">{message}</p>}{error && <p role="alert" className="notice">{error}</p>}
  </Card>;
}
