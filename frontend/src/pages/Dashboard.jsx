import { Link, useNavigate } from 'react-router-dom';
import { getClassroomSettings } from '../state/preferences.js';
import { useClassroom } from '../state/Classroom.jsx';
import { upcomingTasks } from '../lib/scheduleDates.js';
import { bandForLevel, defaultLevelForGrade } from '../lib/primerEngine.js';
import { stripTitleEmojis } from '../lib/displayTitle.js';
import { EmptyState, LearnerSelect, PageHeader, Stat, Status, Button, Card, BrandArt, BrandMark } from '../components/AppUI.jsx';

export default function Dashboard() {
  const { data, student, loadDemoClassroom } = useClassroom();
  const navigate = useNavigate();
  const nickSlug = student?.nickname ? `learning-center-${student.nickname.toLowerCase()}` : '';
  const tasks = data.tasks.filter(t => t.studentId === student?.id || (nickSlug && t.studentId === nickSlug));
  const next = upcomingTasks(tasks).slice(0, 4);
  const done = tasks.filter(t => t.status === 'Completed').length;
  const submitted = tasks.filter(t => t.status === 'Submitted').length;

  const readingProfile = student
    ? (data.readingProfiles?.[student.id] || {
        ...bandForLevel(defaultLevelForGrade(student.grade)),
        sessions: [],
      })
    : null;

  function launchDemo(destination = '/primer') {
    if (loadDemoClassroom()) {
      navigate(destination);
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow={getClassroomSettings(data).name || 'A little progress, every day'}
        title={data.educator ? `Welcome back, ${data.educator}.` : 'Your teaching day, together.'}
        description="Adaptive Primer reading, parent-visible K–12 coursework, and an orchestrated AI teaching team in one workspace."
        actions={<LearnerSelect />}
      />

      <section className="dashboard-hero">
        <div>
          <span className="section-kicker"><BrandMark name="m08-bolt" />{student ? 'The Primer + Weekly Plan' : 'Start in 10 seconds'}</span>
          <h2>{student ? `${student.nickname} is reading at Grade ${readingProfile.level}.` : 'Build a classroom — or launch the live Primer demo.'}</h2>
          <p>
            {student
              ? `${readingProfile.bandLabel} (${readingProfile.lexileBand}) across ${readingProfile.sessions?.length || 0} Primer session${(readingProfile.sessions?.length || 0) === 1 ? '' : 's'}. Launch a read-aloud session or orchestrate this week’s plan.`
              : 'Add a learner from scratch or load our pre-populated demo classroom with Maya (Grade 1) and Leo (Grade 5) to test The Primer, voice reading, and multi-agent orchestration.'}
          </p>
          <div className="button-row">
            {student ? (
              <>
                <Button to="/primer" variant="dark">Open The Primer <span aria-hidden="true">→</span></Button>
                <Button to="/agents" variant="secondary">Run Agent Studio</Button>
                <Button to="/parent/schedule" variant="ghost">Plan the week</Button>
              </>
            ) : (
              <>
                <Button type="button" variant="dark" onClick={() => launchDemo('/primer')}>Launch Interactive YC Demo ✨</Button>
                <Button to="/onboarding" variant="secondary">Set up your classroom</Button>
              </>
            )}
          </div>
        </div>
        <div className="dashboard-art">
          <BrandArt kind="campus" loading="eager" />
          <span className="art-caption"><BrandMark name="m07-star" /> The Primer to Grade 12</span>
        </div>
      </section>

      <div className="stats-grid">
        <Stat label="Reading level" value={readingProfile ? `Gr ${readingProfile.level}` : '—'} detail={readingProfile ? `${readingProfile.bandLabel} · ${readingProfile.lexileBand}` : 'Add or load a learner'} />
        <Stat label="Assigned" value={tasks.length} detail={student ? `For ${student.nickname}` : 'Ready when you are'} />
        <Stat label="Ready for review" value={submitted} detail="Submitted work" />
        <Stat label="Completed" value={done} detail={tasks.length ? `${Math.round(done / tasks.length * 100)}% of assigned work` : 'Every step counts'} />
      </div>

      <div className="dashboard-columns">
        <Card as="section">
          <div className="panel-heading"><h2>Up next</h2><Link to="/student/today">View learning plan →</Link></div>
          {!student ? (
            <EmptyState title="Your classroom starts here" description="A learner profile connects The Primer, assignments, and feedback." to="/onboarding" action="Add a learner" />
          ) : !next.length ? (
            <EmptyState title={tasks.length ? 'Nothing waiting to start' : 'A fresh learning plan'} description="Choose an assignment or add a task to the schedule." to="/parent/curriculum" action="Choose assignments" />
          ) : (
            <div className="task-list">
              {next.map(t => (
                <Link key={t.id} className="task-row" to={`/parent/tasks/${t.id}`}>
                  <div><small>{t.subject} · {t.week}</small><h3>{stripTitleEmojis(t.title)}</h3></div>
                  <Status value={t.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>
        <Card as="section">
          <div className="panel-heading"><h2>Classroom essentials</h2></div>
          {[
            { to: '/primer', title: 'The Primer (Adaptive Reading)', text: 'Voice read-aloud, phonics spotlights, and reading-level progression.' },
            { to: '/agents', title: 'Orchestrate AI Teaching Team', text: 'Chain Curriculum Architect, Resource Curator, Planner, and Rubric Grader.' },
            { to: '/parent/grading', title: 'Review student work', text: submitted ? `${submitted} submission${submitted === 1 ? '' : 's'} waiting for you.` : 'Respond with AI-assisted rubric feedback.' },
            { to: '/parent/reports', title: 'Reading growth & report cards', text: 'Progress trajectory built from Primer sessions and saved work.' },
          ].map(l => (
            <Link className="quick-link" to={l.to} key={l.to}>
              <div><h3>{l.title}</h3><p>{l.text}</p></div>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </Card>
      </div>
      <p className="local-note">Saved in this browser · Use Settings to export a classroom backup.</p>
    </div>
  );
}
