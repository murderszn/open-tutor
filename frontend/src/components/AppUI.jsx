import { Link, useLocation } from 'react-router-dom';
import { useClassroom } from '../state/Classroom.jsx';
import { Avatar } from './Avatar.jsx';

const buttonStyles = { primary: 'btn-brand', secondary: 'btn-outline', dark: 'btn-dark', ghost: 'text-button', danger: 'text-button danger-text' };

/** Shared actions retain native button, router-link, and anchor semantics. */
export function Button({ to, href, variant = 'primary', className = '', children, ...props }) {
  const classes = `ui-button ${buttonStyles[variant] || buttonStyles.primary} ${className}`;
  if (to !== undefined) return <Link to={to} className={classes} {...props}>{children}</Link>;
  if (href !== undefined) return <a href={href} className={classes} {...props}>{children}</a>;
  return <button className={classes} {...props}>{children}</button>;
}

export function Card({ as: Element = 'section', className = '', children, ...props }) {
  return <Element className={`card panel ${className}`} {...props}>{children}</Element>;
}

/** Native select semantics with a styleable value that can truncate long labels. */
export function Select({ children, ...props }) {
  if (props.multiple || Number(props.size) > 1) return <select {...props}>{children}</select>;
  return <select {...props}><button type="button" className="select-trigger"><selectedcontent /></button>{children}</select>;
}

/** Original splash artwork is decorative, never instructional. */
export function BrandArt({ kind = 'atlas', className = '', ...props }) {
  const files = { campus: 'academy-of-knowledge-stipple.webp', atlas: 'solar-stipple-atlas.webp' };
  return <img className={`brand-art brand-art-${kind} ${className}`} src={`${import.meta.env.BASE_URL}assets/${files[kind] || files.atlas}`} alt="" aria-hidden="true" loading="lazy" decoding="async" {...props} />;
}

export function BrandMark({ name = 'm07-star', className = '' }) {
  return <img className={`micro brand-mark ${className}`} src={`${import.meta.env.BASE_URL}assets/micro/${name}.png`} alt="" aria-hidden="true" width="20" height="20" />;
}

export function PageHeader({ eyebrow, title, description, actions }) {
  const { pathname } = useLocation();
  const art = pathname.includes('login') || pathname === '/onboarding' ? 'campus' : 'atlas';
  return <header className={`page-header page-header-${art}`}><BrandArt kind={art} className="page-header-art" /><div className="page-header-copy"><p className="section-kicker"><BrandMark name="m02-crosshair" />{eyebrow || 'Your classroom'}</p><h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</header>;
}
export function EmptyState({ title, description, to, action }) {
  return <div className="empty-state"><span className="empty-state-mark"><BrandMark name="m01-plus" /></span><h2>{title}</h2><p>{description}</p>{to && <Button to={to}>{action}</Button>}</div>;
}
export function LearnerSelect() {
  const { data, student, dispatchWithPendingGuard } = useClassroom();
  if (!data.students.length) return null;
  if (data.session?.role === 'student') return <span className="learner-chip"><Avatar value={student?.avatar} />{student?.nickname}</span>;
  return <label className="learner-select"><span>Learner</span><Avatar value={student?.avatar} /><Select aria-label="Active learner" value={data.activeStudentId} onChange={e => dispatchWithPendingGuard({ type: 'select', id: e.target.value }, 'Some work could not be saved. Switch learners and discard its preserved text?')}>{data.students.map(s => <option key={s.id} value={s.id}>{s.nickname} · Grade {s.grade}</option>)}</Select></label>;
}
export function Status({ value }) { return <span className={`status-pill status-${value.toLowerCase().replaceAll(' ', '-')}`}><i aria-hidden="true" />{value}</span>; }
export function Stat({ label, value, detail }) { return <Card as="div" className="stat-card"><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</Card>; }
export function NeedsLearner() { return <EmptyState title="Make room for your first learner" description="Create a learner profile to plan lessons, save work, and track progress in this browser." to="/onboarding" action="Add a learner" />; }
export function downloadFile(name, contents, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([contents], { type })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
