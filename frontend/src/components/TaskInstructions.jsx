import { MarkdownContent } from './Document.jsx';

export default function TaskInstructions({ task, assignment, fallback, transformBody }) {
  const body = task.instructions?.trim() || fallback || '';
  if (!body) return null;
  return <MarkdownContent body={transformBody ? transformBody(body) : body} path={task.instructionPath || assignment?.path || 'assignments/README.md'} />;
}
