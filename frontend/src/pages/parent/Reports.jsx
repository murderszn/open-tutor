import { useState } from 'react';
import { Link } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useClassroom } from '../../state/Classroom.jsx';
import { downloadFile, EmptyState, LearnerSelect, NeedsLearner, PageHeader, Stat, Status, Card, Button } from '../../components/AppUI.jsx';
import { currentReviewMetrics } from '../../lib/reportMetrics.js';
import { bandForLevel, defaultLevelForGrade } from '../../lib/primerEngine.js';
import { runAgents } from '../../lib/agentRunner.js';

export function completionRate(rows) { return rows.length ? rows.filter(r => r.status === 'Completed').length / rows.length : 0; }
export function reportCardMarkdown(student, rows, submissions = {}, readingProfile = null) {
  const cell = x => String(x || '').replaceAll('|', '\\|').replaceAll('\n', ' ');
  const primerLines = readingProfile
    ? [
        '',
        '## Reading Level & Primer Trajectory',
        `- Current Level: Grade ${readingProfile.level} (${readingProfile.bandLabel} · ${readingProfile.lexileBand})`,
        `- Sessions Recorded: ${readingProfile.sessions?.length || 0}`,
        `- Mastered Skills: ${(readingProfile.masteredSkills || []).join(', ') || 'None yet'}`,
        `- Focus Skills: ${(readingProfile.focusSkills || []).join(', ') || 'None yet'}`,
      ]
    : [];
  return [
    `# Learning report — ${student}`,
    '',
    `Generated: ${new Date().toLocaleDateString()}`,
    `Tasks: ${rows.length}`,
    `Completed: ${Math.round(completionRate(rows) * 100)}%`,
    ...primerLines,
    '',
    '| Week | Subject | Task | Status | Score | Feedback |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.map(t => {
      const r = submissions[t.id]?.review;
      return `| ${cell(t.week)} | ${cell(t.subject)} | ${cell(t.title)} | ${t.status} | ${r ? `${r.score}/${r.max}` : '—'} | ${cell(r?.feedback)} |`;
    }),
  ].join('\n');
}

function PrimerTrajectoryChart({ sessions = [], currentLevel }) {
  const points = sessions.length
    ? [
        { label: 'Start', level: sessions[0].band },
        ...sessions.map((s, idx) => ({
          label: `S${idx + 1}`,
          level: Math.round((s.band + (s.levelDelta || 0)) * 10) / 10,
        })),
      ]
    : [{ label: 'Baseline', level: currentLevel }];

  const width = 360;
  const height = 110;
  const padX = 28;
  const padY = 18;
  const levels = points.map(p => p.level);
  const minLv = Math.max(0, Math.floor((Math.min(...levels) - 0.3) * 10) / 10);
  const maxLv = Math.max(minLv + 0.6, Math.ceil((Math.max(...levels) + 0.3) * 10) / 10);

  const coords = points.map((p, i) => {
    const x = points.length === 1 ? width / 2 : padX + (i / (points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((p.level - minLv) / (maxLv - minLv)) * (height - padY * 2);
    return { ...p, x, y };
  });

  const polyline = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full max-w-md border border-[#d6dce5] bg-[#f8fafc]"
      role="img"
      aria-label={`Reading level trajectory ending at Grade ${currentLevel}`}
    >
      <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#cbd2dc" strokeWidth="1" />
      {coords.length > 1 && (
        <polyline fill="none" stroke="#2146e0" strokeWidth="2.5" points={polyline} />
      )}
      {coords.map((c, idx) => (
        <g key={`${c.label}-${idx}`}>
          <circle cx={c.x} cy={c.y} r="4.5" fill={idx === coords.length - 1 ? '#b2f522' : '#2146e0'} stroke="#090d18" strokeWidth="1.5" />
          <text x={c.x} y={c.y - 9} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#090d18">
            {c.level}
          </text>
          <text x={c.x} y={height - 4} textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#596273">
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Reports() {
  const { data, student, dispatch } = useClassroom();
  const [narrativeLoading, setNarrativeLoading] = useState(false);
  const [narrative, setNarrative] = useState(null);

  const tasks = data.tasks.filter(t => t.studentId === student?.id);
  const reviewMetrics = currentReviewMetrics(tasks, data.submissions);
  const subjects = [...new Set(tasks.map(t => t.subject))];

  const readingProfile = student
    ? (data.readingProfiles?.[student.id] || {
        ...bandForLevel(defaultLevelForGrade(student.grade)),
        masteredSkills: [],
        focusSkills: [],
        sessions: [],
      })
    : null;

  const sessions = readingProfile?.sessions || [];
  const startLevel = sessions.length ? sessions[0].band : readingProfile?.level;
  const totalGrowth = readingProfile && startLevel !== undefined
    ? Math.round((readingProfile.level - startLevel) * 10) / 10
    : 0;
  const recentStruggled = [...new Set(sessions.flatMap(s => s.struggledWords || []))].slice(0, 8);

  async function generateNarrative() {
    if (!student) return;
    setNarrativeLoading(true);
    try {
      const reviewedList = tasks
        .map(t => {
          const r = data.submissions[t.id]?.review;
          return `${t.subject}: ${t.title} [${t.status}]${r ? ` (${r.score}/${r.max}: ${r.feedback})` : ''}`;
        })
        .join('\n');
      const res = await runAgents({
        mode: 'single',
        agentId: 'report-card',
        grade: student.grade,
        subject: 'All Subjects',
        learnerContext: {
          nickname: student.nickname,
          grade: student.grade,
          pacing: student.pacing,
          readingProfile,
        },
        prompt: `Prepare an educator-ready progress narrative for ${student.nickname} (Grade ${student.grade}).\nPrimer Reading Level: ${readingProfile.level} (${readingProfile.bandLabel}, ${readingProfile.lexileBand}), Growth: ${totalGrowth >= 0 ? `+${totalGrowth}` : totalGrowth} across ${sessions.length} sessions.\nMastered skills: ${(readingProfile.masteredSkills || []).join(', ') || 'none'}.\nFocus skills: ${(readingProfile.focusSkills || []).join(', ') || 'none'}.\n\nAssigned Tasks (${tasks.length}, ${tasks.filter(t => t.status === 'Completed').length} completed):\n${reviewedList || 'No tasks assigned yet.'}`,
        joinCode: data?.settings?.school?.joinCode,
      });
      setNarrative(res);
    } finally {
      setNarrativeLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Teaching / Progress"
        title="See how far they’ve come."
        description="A clear view of reading growth, saved work, and educator feedback. Every number comes from this learner’s actual records."
        actions={<LearnerSelect />}
      />
      {!student ? <NeedsLearner /> : <>
        {data.students?.length > 1 && (
          <div className="button-row" style={{ borderBottom: '1px solid var(--border-panel, #d6dce5)', paddingBottom: '12px' }}>
            {data.students.map(s => {
              const isSelected = s.id === student?.id;
              return (
                <Button
                  key={s.id}
                  type="button"
                  variant={isSelected ? 'dark' : 'ghost'}
                  onClick={() => dispatch({ type: 'select', id: s.id })}
                >
                  <span>{s.avatar || '🦊'}</span>
                  <span>{s.nickname}</span>
                  <small style={{ opacity: 0.8 }}>· Gr {s.grade}</small>
                </Button>
              );
            })}
          </div>
        )}

        <div className="stats-grid">
          <Stat label="Reading level" value={`Gr ${readingProfile.level}`} detail={`${readingProfile.bandLabel} · ${readingProfile.lexileBand}`} />
          <Stat label="Reading growth" value={totalGrowth > 0 ? `+${totalGrowth}` : `${totalGrowth}`} detail={`${sessions.length} Primer session${sessions.length === 1 ? '' : 's'}`} />
          <Stat label="Assigned tasks" value={tasks.length} detail={`${Math.round(completionRate(tasks) * 100)}% completed`} />
          <Stat label="Average score" value={reviewMetrics.averagePercentage === null ? '—' : `${reviewMetrics.averagePercentage}%`} detail={`${reviewMetrics.reviewed} reviewed task${reviewMetrics.reviewed === 1 ? '' : 's'}`} />
        </div>

        {/* Reading Level & Primer Mastery Card */}
        <Card as="section" className="page-stack">
          <div className="panel-heading">
            <div>
              <h2>Reading Level &amp; Primer Mastery</h2>
              <p className="muted">Track reading-level trajectory, mastered phonics skills, and words to revisit.</p>
            </div>
            <div className="button-row">
              <Button type="button" variant="secondary" onClick={generateNarrative} disabled={narrativeLoading}>
                {narrativeLoading ? 'Summarizing…' : '✨ Generate AI Progress Narrative'}
              </Button>
              <Link className="ui-button btn-dark" to="/primer">Open The Primer →</Link>
            </div>
          </div>

          <div className="form-grid">
            <div>
              <PrimerTrajectoryChart sessions={sessions} currentLevel={readingProfile.level} />
            </div>
            <div className="space-y-2 text-sm">
              <p><strong>Mastered Skills:</strong> {(readingProfile.masteredSkills || []).length ? readingProfile.masteredSkills.join(' · ') : 'Complete a Primer passage with ≥85% accuracy to unlock'}</p>
              <p><strong>Current Focus:</strong> {(readingProfile.focusSkills || []).length ? readingProfile.focusSkills.join(' · ') : 'All recent bands secure'}</p>
              <p><strong>Practice Words:</strong> {recentStruggled.length ? recentStruggled.join(', ') : 'No struggled words logged yet'}</p>
            </div>
          </div>

          {narrative && (
            <div className="notice page-stack">
              <div className="panel-heading">
                <strong>AI Evidence Narrative</strong>
                <span className="text-xs font-mono">{narrative.isSimulated ? 'Sandbox Preview' : narrative.model}</span>
              </div>
              <div className="document-content prose prose-sm max-w-none">
                <Markdown remarkPlugins={[remarkGfm]}>{narrative.finalOutput}</Markdown>
              </div>
            </div>
          )}
        </Card>

        <Card as="section">
          <div className="panel-heading">
            <h2>Progress by subject</h2>
            <div className="button-row">
              <Button variant="secondary" onClick={() => downloadFile(`${student.nickname}-report.md`, reportCardMarkdown(student.nickname, tasks, data.submissions, readingProfile), 'text/markdown')}>
                Export report
              </Button>
              <Button variant="ghost" onClick={() => window.print()}>Print</Button>
            </div>
          </div>
          <div className="subject-progress-grid">
            {subjects.map(subject => {
              const rows = tasks.filter(t => t.subject === subject);
              const n = rows.filter(t => t.status === 'Completed').length;
              return (
                <div key={subject}>
                  <div className="toolbar"><h3>{subject}</h3><span>{n}/{rows.length}</span></div>
                  <progress value={n} max={rows.length} aria-label={`${subject} completion`} />
                </div>
              );
            })}
          </div>
        </Card>

        <Card as="section">
          <h2 className="mb-5">Learning record</h2>
          <div className="table-scroll">
            <table className="app-table">
              <thead><tr><th>Task</th><th>Week</th><th>Status</th><th>Score</th></tr></thead>
              <tbody>
                {tasks.map(t => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.title}</strong>
                      <small>{t.subject}</small>
                      {data.submissions[t.id]?.review && <p>{data.submissions[t.id].review.feedback}</p>}
                    </td>
                    <td>{t.week}</td>
                    <td><Status value={t.status} /></td>
                    <td>{data.submissions[t.id]?.review ? `${data.submissions[t.id].review.score}/${data.submissions[t.id].review.max}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </>}
    </div>
  );
}
