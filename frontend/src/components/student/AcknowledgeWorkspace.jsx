import { useState } from 'react';
import { Button, Card } from '../AppUI.jsx';

export default function AcknowledgeWorkspace({
  task,
  config,
  note = '',
  submission,
  conflict,
  onSaveDraftNote,
  onAcknowledge,
  onUnacknowledge,
}) {
  const [message, setMessage] = useState('');
  const isCompleted = task.status === 'Completed' || Boolean(submission?.acknowledged);

  function handleNoteChange(value) {
    setMessage('');
    onSaveDraftNote?.(value);
  }

  function handleAck() {
    const ok = onAcknowledge?.(note);
    if (ok) {
      setMessage('Marked complete.');
    }
  }

  function handleUndo() {
    const ok = onUnacknowledge?.();
    if (ok) {
      setMessage('Task reopened.');
    }
  }

  return (
    <Card as="section" className="page-stack ack-card">
      <div className="runner-badge-row">
        <div>
          <h2>{config.heading}</h2>
          <p className="muted" style={{ fontSize: '13.5px', marginTop: '4px' }}>
            {config.helperLine}
          </p>
        </div>
      </div>

      {config.verseLinks?.length > 0 && (
        <div className="starter-box" aria-label="Read the scripture">
          <strong>📖 Read on bible.com</strong>
          <div className="button-row">
            {config.verseLinks.map(link => (
              <a
                key={link.url}
                className="btn btn-secondary"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label} (NIV) ↗
              </a>
            ))}
          </div>
          <p className="muted" style={{ fontSize: '12.5px', margin: 0 }}>
            Opens in a new tab. You can switch translations on bible.com.
          </p>
        </div>
      )}

      {isCompleted ? (
        <div className="ack-done-banner" role="status">
          <div>
            <strong>{submission?.acknowledged ? 'Completed & acknowledged' : 'Completed'}</strong>
            {submission?.submittedAt && (
              <p style={{ fontSize: '12.5px', marginTop: '2px' }}>
                Recorded {new Date(submission.submittedAt).toLocaleString()}
              </p>
            )}
            {note.trim() && (
              <p style={{ fontSize: '13px', marginTop: '6px' }}>
                <strong>Your note:</strong> {note.trim()}
              </p>
            )}
          </div>
          {submission?.acknowledged && <Button type="button" variant="ghost" onClick={handleUndo}>
            Mark as not done yet
          </Button>}
        </div>
      ) : submission && !submission.acknowledged ? (
        <p className="notice">Your earlier work is in the submission record below.</p>
      ) : (
        <div className="page-stack" style={{ gap: '12px' }}>
          <label>
            Reflection (optional)
            <textarea
              rows="3"
              value={note}
              onChange={e => handleNoteChange(e.target.value)}
              placeholder={config.notePlaceholder}
            />
          </label>
          <div className="button-row">
            <Button type="button" disabled={conflict} onClick={handleAck}>
              Mark complete
            </Button>
          </div>
        </div>
      )}

      {message && <p role="status" className="notice success">{message}</p>}
    </Card>
  );
}
