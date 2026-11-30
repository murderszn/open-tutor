import { MarkdownContent } from './Document.jsx';

export default function TaskInstructions({ task, assignment, fallback }) {
  return <MarkdownContent body={task.instructions || fallback || 'Complete this task and show your thinking to your educator.'} path={task.instructionPath || assignment?.path || 'assignments/README.md'} />;
}
