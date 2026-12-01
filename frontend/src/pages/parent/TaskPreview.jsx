import { Link, useParams } from 'react-router-dom';
import { taskReading } from '../../data/content.js';
import { useClassroom } from '../../state/Classroom.jsx';
import Document from '../../components/Document.jsx';
import AssignmentStudyMaterials from '../../components/student/AssignmentStudyMaterials.jsx';
import { assignmentMaterials, assignmentScheduleLabel, missingAssignmentMaterials } from '../../lib/assignmentMaterials.js';
import { isChessTask } from '../../lib/scheduleDates.js';
import { stripTitleEmojis } from '../../lib/displayTitle.js';
import TaskInstructions from '../../components/TaskInstructions.jsx';
import { AttachmentList } from '../../components/AssignmentFiles.jsx';
import { EmptyState, PageHeader, Status, Button, Card } from '../../components/AppUI.jsx';

export default function TaskPreview() {
  const { id } = useParams();
  const { data, student } = useClassroom();
  const task = data.tasks.find(item => item.id === id);
  if (!task) return <EmptyState title="Task not found" description="This task could not be found in the classroom schedule." to="/parent/schedule" action="Back to schedule" />;

  const taskStudent = data.students.find(item => item.id === task.studentId) || student;
  const assignment = taskReading(task);
  const materials = assignmentMaterials(task);
  const submission = data.submissions[task.id];
  return <div className="page-stack">
    <Link className="back-link" to="/parent/schedule">← Weekly schedule</Link>
    <PageHeader eyebrow={`${task.subject} / ${assignmentScheduleLabel(task)}`} title={stripTitleEmojis(task.title)} description={`Educator preview · ${taskStudent?.nickname || 'Learner'} · Grade ${taskStudent?.grade || 'K'} · About ${task.minutes || 25} minutes${task.due && !isChessTask(task) ? ` · Due ${task.due}` : ''}`} actions={<Status value={task.status} />} />
    <div className="button-row"><Button variant="secondary" to="/student-login">Open Student view</Button><span className="muted">Preview is read-only. Student work is available after entering that learner’s PIN.</span></div>
    {assignment ? <Card as="section"><Document path={assignment.path} /></Card> : task.instructions?.trim() && <Card as="section"><h2>Task instructions</h2><TaskInstructions task={task} /></Card>}
    <AssignmentStudyMaterials materials={materials} showReading={!assignment} />
    {!assignment && missingAssignmentMaterials(task, materials?.reading, task.subject === 'Math') && <p className="notice">Edit this task in the schedule to add the reading, link, or activity directions.</p>}
    {assignment && task.instructions && <Card as="section"><h2>From the educator</h2><TaskInstructions task={task} assignment={assignment} /></Card>}
    {data.attachments?.[task.id]?.length > 0 && <Card as="section"><h2>Files in the current draft</h2><AttachmentList files={data.attachments[task.id]} /></Card>}
    {submission?.history?.length > 0 && <Card as="section" className="page-stack">
      <h2>Earlier submissions</h2>
      {submission.history.map((entry, index) => <details key={`${entry.submittedAt}-${index}`}>
        <summary>Turn {index + 1} · {new Date(entry.submittedAt).toLocaleString()}{entry.review ? ` · ${entry.review.score}/${entry.review.max}` : ' · Not reviewed'}</summary>
        <pre className="document-data mt-4">{entry.text}</pre>
        <AttachmentList files={entry.files} />
        {entry.review && <div className="feedback-card mt-4"><span className="section-kicker">Feedback on this turn</span><p>{entry.review.feedback}</p></div>}
      </details>)}
    </Card>}
    {submission && <Card as="section" className="page-stack">
      <div><h2>{submission.acknowledged ? 'Learner acknowledgement' : 'Current submission'}</h2><p className="muted">{submission.acknowledged ? 'Completed' : 'Submitted'} {new Date(submission.submittedAt).toLocaleString()}</p></div>
      <pre className="document-data">{submission.text}</pre>
      <AttachmentList files={submission.files} />
      {submission.review && !submission.acknowledged && <div className="feedback-card"><span className="section-kicker">Current feedback</span><h3>{submission.review.score} / {submission.review.max}</h3><p className="whitespace-pre-wrap">{submission.review.feedback}</p></div>}
      {!submission.acknowledged && <Button variant="secondary" className="w-fit" to="/parent/grading">Open grading queue</Button>}
    </Card>}
  </div>;
}
