import { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { K12_GRADES } from '../state/preferences.js';
import { useClassroom } from '../state/Classroom.jsx';
import { AGENT_SPECS, AGENT_WORKFLOWS } from '../data/agentSpecs.js';
import { runAgents } from '../lib/agentRunner.js';
import { newId } from '../state/model.js';
import { downloadFile, PageHeader, Card, Button, Select, LearnerSelect } from '../components/AppUI.jsx';

export default function Assistants() {
  const { data, student, dispatch } = useClassroom();
  const [mode, setMode] = useState('workflow'); // 'workflow' | 'auto' | 'single'
  const [workflowId, setWorkflowId] = useState(AGENT_WORKFLOWS[0].id);
  const [selectedAgentId, setSelectedAgentId] = useState(AGENT_SPECS[0].id);
  const [category, setCategory] = useState('All');
  const [grade, setGrade] = useState(student?.grade || '1');
  const [subject, setSubject] = useState('Language Arts');
  const [topic, setTopic] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [showRawPrompt, setShowRawPrompt] = useState(false);

  const activeSpec = AGENT_SPECS.find(a => a.id === selectedAgentId) || AGENT_SPECS[0];
  const activeWorkflow = AGENT_WORKFLOWS.find(w => w.id === workflowId) || AGENT_WORKFLOWS[0];
  const readingProfile = student ? data?.readingProfiles?.[student.id] : null;

  const rawPrompt = `You are an educator-supervised ${activeSpec.role.toLowerCase()}.\n\nGrade: ${grade}\nSubject: ${subject}\nTask: ${topic.trim() || activeSpec.samplePrompt}\n\nApproach: ${activeSpec.guardrail}`;

  async function handleRun(e) {
    e?.preventDefault();
    setRunning(true);
    setError('');
    setStatusMessage('');

    const effectivePrompt = topic.trim() || (
      mode === 'single'
        ? activeSpec.samplePrompt
        : mode === 'workflow'
          ? `${activeWorkflow.name}: design and schedule a ${grade === 'K' ? 'Kindergarten' : `Grade ${grade}`} ${subject} session${readingProfile ? ` tuned to Reading Level ${readingProfile.level} (${readingProfile.focusSkills?.join(', ') || 'comprehension'})` : ''}.`
          : `Help ${student?.nickname || 'my learner'} in ${grade === 'K' ? 'Kindergarten' : `Grade ${grade}`} ${subject} with a lesson plan and safe resources.`
    );

    try {
      const res = await runAgents({
        mode,
        agentId: selectedAgentId,
        workflowId,
        prompt: effectivePrompt,
        grade,
        subject,
        learnerContext: student ? {
          nickname: student.nickname,
          grade: student.grade,
          pacing: student.pacing,
          readingProfile,
        } : null,
        joinCode: data?.settings?.school?.joinCode,
      });
      setResult(res);
    } catch (err) {
      setError(err?.message || 'Unable to run agent team.');
    } finally {
      setRunning(false);
    }
  }

  async function copyOutput() {
    if (!result?.finalOutput) return;
    try {
      await navigator.clipboard.writeText(result.finalOutput);
      setStatusMessage('Copied orchestrated output to clipboard.');
    } catch {
      setStatusMessage('Clipboard unavailable. Use Download Markdown instead.');
    }
  }

  function assignToLearnerPlan() {
    if (!student || !result?.finalOutput) return;
    const title = topic.trim()
      ? topic.trim().slice(0, 72)
      : `${activeWorkflow.name} (${subject})`;
    const ok = dispatch({
      type: 'assign',
      grade: student.grade,
      task: {
        id: newId(),
        studentId: student.id,
        title,
        subject,
        week: 'Week 1',
        minutes: 25,
        status: 'Pending',
        due: '',
        instructions: result.finalOutput.slice(0, 4000),
      },
    });
    if (ok) {
      setStatusMessage(`Added "${title}" to ${student.nickname}'s learning plan!`);
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Tools / Multi-Agent Studio"
        title="Orchestrate your AI Teaching Team."
        description="Chain specialist agents — Primer Coach, Curriculum Architect, Resource Curator, Lesson Planner, Rubric Grader, and Report Summarizer — with full educator visibility."
        actions={<LearnerSelect />}
      />

      <div className="button-row" role="tablist" aria-label="Orchestration mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'workflow'}
          className={`filter-chip${mode === 'workflow' ? ' active' : ''}`}
          onClick={() => setMode('workflow')}
        >
          ⛓️ Orchestrated Pipelines (3-Agent Chains)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'auto'}
          className={`filter-chip${mode === 'auto' ? ' active' : ''}`}
          onClick={() => setMode('auto')}
        >
          🧭 Auto Coordinator
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'single'}
          className={`filter-chip${mode === 'single' ? ' active' : ''}`}
          onClick={() => setMode('single')}
        >
          🎯 Single Specialist ({AGENT_SPECS.length})
        </button>
      </div>

      {mode === 'workflow' && (
        <div className="assistant-grid">
          {AGENT_WORKFLOWS.map(wf => (
            <button
              type="button"
              key={wf.id}
              className={`card assistant-card${workflowId === wf.id ? ' selected' : ''}`}
              aria-pressed={workflowId === wf.id}
              onClick={() => setWorkflowId(wf.id)}
            >
              <span className="section-kicker">{wf.badge}</span>
              <h2>{wf.name}</h2>
              <p>{wf.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {wf.steps.map((stepId, idx) => {
                  const spec = AGENT_SPECS.find(a => a.id === stepId);
                  return (
                    <span key={stepId} className="text-[11px] font-mono px-2 py-0.5 bg-[#f1f5f9] border border-[#cbd5e1] rounded">
                      {idx + 1}. {spec?.badge || stepId}
                    </span>
                  );
                })}
              </div>
              <span className="task-open">{workflowId === wf.id ? 'Selected ✓' : 'Choose pipeline →'}</span>
            </button>
          ))}
        </div>
      )}

      {mode === 'single' && (
        <>
          <div className="button-row" aria-label="Filter specialists">
            {['All', ...new Set(AGENT_SPECS.map(a => a.category))].map(c => (
              <button
                type="button"
                key={c}
                className={`filter-chip${category === c ? ' active' : ''}`}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="assistant-grid">
            {AGENT_SPECS.filter(a => category === 'All' || a.category === category).map(a => (
              <button
                type="button"
                className={`card assistant-card${selectedAgentId === a.id ? ' selected' : ''}`}
                key={a.id}
                aria-pressed={selectedAgentId === a.id}
                onClick={() => setSelectedAgentId(a.id)}
              >
                <span className="section-kicker">{a.category}</span>
                <h2>{a.role}</h2>
                <p>{a.description}</p>
                <span className="task-open">{selectedAgentId === a.id ? 'Selected ✓' : 'Select agent →'}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <Card as="form" onSubmit={handleRun} className="page-stack">
        <div className="panel-heading">
          <div>
            <h2>
              {mode === 'workflow'
                ? `Run ${activeWorkflow.name}`
                : mode === 'auto'
                  ? 'Auto Coordinator — Describe your goal'
                  : `Run ${activeSpec.role}`}
            </h2>
            {student && (
              <p className="muted">
                Context injected for <strong>{student.nickname}</strong> (Grade {student.grade}
                {readingProfile ? ` · Primer Reading Level ${readingProfile.level}` : ''})
              </p>
            )}
          </div>
        </div>

        <div className="form-grid">
          <label>
            Grade
            <Select value={grade} onChange={e => setGrade(e.target.value)}>
              {K12_GRADES.map(g => <option key={g}>{g}</option>)}
            </Select>
          </label>
          <label>
            Subject
            <Select value={subject} onChange={e => setSubject(e.target.value)}>
              {['Language Arts', 'Math', 'Science', 'Social Studies', 'Technology'].map(s => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </label>
        </div>

        <label>
          Goal, topic, or learner work to orchestrate
          <textarea
            rows="3"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder={mode === 'single' ? activeSpec.samplePrompt : 'e.g. Build a Grade 1 digraph reading sprint with safe videos and a 4-day schedule'}
          />
        </label>

        <div className="button-row">
          <Button type="submit" variant="primary" disabled={running}>
            {running ? 'Orchestrating agents…' : 'Run Agent Team ✨'}
          </Button>
          {result && (
            <>
              <Button type="button" variant="secondary" onClick={copyOutput}>Copy Output</Button>
              <Button type="button" variant="secondary" onClick={() => downloadFile(`opentutor-${mode}-output.md`, result.finalOutput, 'text/markdown')}>
                Download Markdown
              </Button>
              {student && (
                <Button type="button" variant="dark" onClick={assignToLearnerPlan}>
                  Assign to {student.nickname}’s Plan →
                </Button>
              )}
            </>
          )}
          <Button type="button" variant="ghost" onClick={() => setShowRawPrompt(v => !v)}>
            {showRawPrompt ? 'Hide raw prompt' : 'Raw prompt'}
          </Button>
        </div>

        {error && <p className="notice storage-error" role="alert">{error}</p>}
        {statusMessage && <p className="notice success" role="status">{statusMessage}</p>}

        {showRawPrompt && (
          <details open className="mt-2">
            <summary className="text-xs font-mono cursor-pointer">Manual prompt (for external tools)</summary>
            <textarea rows="6" readOnly value={rawPrompt} className="mt-2" />
          </details>
        )}
      </Card>

      {result && (
        <section className="page-stack" aria-label="Orchestration trace">
          <div className="panel-heading">
            <div>
              <h2>Execution Trace ({result.steps.length} step{result.steps.length === 1 ? '' : 's'})</h2>
              <p className="muted">{result.routeReason}</p>
            </div>
            <span className="settings-tag">
              {result.isSimulated ? 'Sandbox Preview · Add Gemini key for live AI' : `Live · ${result.model}`}
            </span>
          </div>

          {result.steps.map((step, index) => (
            <Card as="article" key={`${step.agentId}-${index}`} className="page-stack">
              <div className="panel-heading">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-xs font-mono font-bold bg-[#b2f522] text-[#090d18]">
                    STEP {index + 1}
                  </span>
                  <h3>{step.role}</h3>
                </div>
                <span className="text-xs font-mono text-ink/60">{step.agentId}</span>
              </div>
              <div className="document-content prose prose-sm max-w-none">
                <Markdown remarkPlugins={[remarkGfm]}>{step.output}</Markdown>
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
