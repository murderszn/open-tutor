import { isSyncCapable } from '../lib/api.js';
import { useClassroom } from '../state/Classroom.jsx';
import { Button } from './AppUI.jsx';

export default function ScheduleConnectionNotice({ learner = false }) {
  const { data, remoteSyncStatus } = useClassroom();
  if (data.settings?.school?.joinCode === 'DEMO-2026') return null;
  if (remoteSyncStatus === 'conflict') return <p className="notice" role="alert">Another device changed this classroom. Your edits are preserved here. Open recovery tools to export your copy and review the cloud version.</p>;
  if (isSyncCapable(data) && remoteSyncStatus !== 'error' && remoteSyncStatus !== 'offline') return null;
  if (remoteSyncStatus === 'offline') {
    return <p className="notice" role="status">You’re offline. Showing the schedule saved on this device.</p>;
  }
  return (
    <div className="notice flex flex-wrap items-center justify-between gap-3">
      <span>{learner
        ? 'Showing the schedule saved on this device. Join your school to load the latest weeks and assignments.'
        : 'Showing the schedule saved on this device. Sign in to your cloud account to load the latest weeks and assignments.'}</span>
      <Button variant="secondary" to={learner ? '/student-login?join=1' : '/auth/login'}>
        {learner ? 'Connect to school' : 'Open cloud sign-in'}
      </Button>
    </div>
  );
}
