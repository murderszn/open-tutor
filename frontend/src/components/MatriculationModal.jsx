import { useState } from 'react';
import { useClassroom } from '../state/Classroom.jsx';
import { Card, Button, Select } from './AppUI.jsx';
import { Avatar } from './Avatar.jsx';
import { K12_GRADES } from '../state/preferences.js';

const GRADE_ORDER = K12_GRADES;

function getNextGrade(currentGrade) {
  const index = GRADE_ORDER.indexOf(currentGrade);
  if (index >= 0 && index < GRADE_ORDER.length - 1) {
    return GRADE_ORDER[index + 1];
  }
  return null;
}

export function MatriculationModal({ student, onClose }) {
  const { dispatch } = useClassroom();
  const [selectedGrade, setSelectedGrade] = useState(student?.grade || 'K');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!student) return null;

  const nextGrade = getNextGrade(student.grade);

  function handleSave(gradeToApply) {
    setError('');
    setSaving(true);
    const updatedProfile = {
      ...student,
      grade: gradeToApply,
    };

    if (dispatch({ type: 'profile', profile: updatedProfile })) {
      setSuccess(`${student.nickname} is now in ${gradeToApply === 'K' ? 'Kindergarten' : `Grade ${gradeToApply}`}!`);
      setTimeout(() => {
        onClose?.();
      }, 1200);
    } else {
      setError('Could not update grade level. Please try again.');
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '1rem',
      }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <Card
        as="div"
        className="page-stack"
        style={{
          width: '100%',
          maxWidth: '520px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.2)',
          border: '1px solid var(--line, #e2e8f0)',
          background: 'var(--surface, #ffffff)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <Avatar value={student.avatar} />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Change Grade Level</h2>
            <p className="muted" style={{ margin: '0.2rem 0 0' }}>
              Manage {student.nickname}’s academic grade track and progression.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: 'var(--ink, #334155)',
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div
          style={{
            padding: '0.85rem',
            borderRadius: '8px',
            background: 'var(--surface-muted, #f8fafc)',
            border: '1px solid var(--line, #e2e8f0)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Current Grade:</span>
            <strong style={{ fontSize: '1.1rem' }}>
              {student.grade === 'K' ? 'Kindergarten' : `Grade ${student.grade}`}
            </strong>
          </div>
        </div>

        {nextGrade && (
          <div
            style={{
              padding: '1rem',
              borderRadius: '8px',
              border: '1px solid #bbf7d0',
              background: '#f0fdf4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <strong style={{ color: '#166534', display: 'block' }}>
                Promote to {nextGrade === 'K' ? 'Kindergarten' : `Grade ${nextGrade}`}
              </strong>
              <span style={{ fontSize: '0.825rem', color: '#15803d' }}>
                Advance to the next natural academic school year.
              </span>
            </div>
            <Button
              type="button"
              variant="primary"
              disabled={saving}
              onClick={() => handleSave(nextGrade)}
            >
              Promote 🎓
            </Button>
          </div>
        )}

        <form
          onSubmit={e => {
            e.preventDefault();
            handleSave(selectedGrade);
          }}
          className="page-stack"
        >
          <label>
            Select any grade track
            <Select
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              disabled={saving}
            >
              {GRADE_ORDER.map(g => (
                <option key={g} value={g}>
                  {g === 'K' ? 'Kindergarten' : `Grade ${g}`}
                </option>
              ))}
            </Select>
          </label>

          <p className="muted" style={{ fontSize: '0.825rem', margin: 0 }}>
            Changing the grade sets the default track for new assignments. Existing completed work,
            grades, and historical submissions will always be preserved.
          </p>

          {error && <p className="notice" role="alert">{error}</p>}
          {success && <p className="notice success" role="status">{success}</p>}

          <div className="button-row" style={{ marginTop: '0.5rem' }}>
            <Button type="submit" disabled={saving || selectedGrade === student.grade}>
              {saving ? 'Updating…' : 'Update Grade'}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
