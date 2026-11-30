import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resources } from '../data/content.js';
import Document, { contentUrl } from '../components/Document.jsx';
import { useClassroom } from '../state/Classroom.jsx';
import { EmptyState, PageHeader, Card, Button, Select } from '../components/AppUI.jsx';
import { isTeacherOnlyDocument, normalizeContentPath } from '../lib/documentNavigation.js';
export default function ResourceHub() {
  const { data, student, dispatch } = useClassroom();
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All');
  const [saved, setSaved] = useState(false);
  const results = resources.filter(r=>(!r.studentId || r.studentId === student?.id || r.studentId === `learning-center-${student?.nickname.toLowerCase()}`)&&(subject==='All'||r.subject===subject)&&(!saved||data.bookmarks.includes(r.path))&&`${r.title} ${r.summary}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="page-stack"><PageHeader eyebrow="Learning / Resources" title="A good place to look things up." description="Read a guide, explore a dataset, or save a resource for your next lesson."/><Card as="div" className="catalog-filters"><label className="search-field">Search resources<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="What are you curious about?"/></label><label>Subject<Select value={subject} onChange={e=>setSubject(e.target.value)}>{['All',...new Set(resources.map(r=>r.subject))].map(s=><option key={s}>{s}</option>)}</Select></label><label className="checkbox-label"><input type="checkbox" checked={saved} onChange={e=>setSaved(e.target.checked)}/>Saved only</label></Card><p className="muted">{results.length} resources</p>{!results.length ? <EmptyState title="No resources here yet" description={saved ? 'Save a guide using its bookmark button, or turn off the saved-only filter.' : 'Try another topic or clear the subject filter.'}/> : <div className="catalog-grid">{results.map(r=><article className="card catalog-card" key={r.id}><div className="catalog-card-meta"><span>{r.subject}</span><span>{r.type}</span></div><Link to={`/document?path=${encodeURIComponent(r.path)}`}><h2>{r.title}</h2></Link><p>{r.summary.replace(/[*_>]/g,'')}</p><div className="catalog-card-footer"><Link to={`/document?path=${encodeURIComponent(r.path)}`}>Read resource →</Link><button className="bookmark-button" aria-label={`${data.bookmarks.includes(r.path)?'Unsave':'Save'} ${r.title}`} aria-pressed={data.bookmarks.includes(r.path)} onClick={()=>dispatch({type:'bookmark',path:r.path})}>{data.bookmarks.includes(r.path)?'Saved ✓':'Save ＋'}</button></div></article>)}</div>}</div>;
}
export function ResourceReader() {
  const { data } = useClassroom();
  const [params] = useSearchParams();
  const path = params.get('path') || '';
  const safePath = normalizeContentPath(path);
  const resource = resources.find(r=>r.path===path);
  const teacherOnly = isTeacherOnlyDocument(safePath || path);
  const canDownload = safePath && !(data.session?.role === 'student' && teacherOnly);
  return <div className="page-stack"><Link className="back-link" to="/library">← Resource library</Link><PageHeader eyebrow="Reading room" title={resource?.title || 'Teaching library'} actions={<div className="button-row"><Button variant="secondary" onClick={()=>window.print()}>Print</Button>{canDownload && <Button variant="ghost" href={contentUrl(safePath)} download>Download source</Button>}</div>}/><Card as="section" className="reading-panel"><Document path={path}/></Card></div>;
}
