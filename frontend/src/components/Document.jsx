import { Button } from './AppUI.jsx';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useClassroom } from '../state/Classroom.jsx';
import {
  createHeadingSlugger,
  documentRouteTarget,
  fragmentMatchesHeading,
  headingText,
  isTeacherOnlyDocument,
  normalizeContentPath,
  resolveDocumentReference,
} from '../lib/documentNavigation.js';

export function contentUrl(path) {
  const safePath = normalizeContentPath(path);
  return safePath ? `${import.meta.env.BASE_URL}content/${safePath.split('/').map(encodeURIComponent).join('/')}` : '';
}

const DocumentContext = createContext(null);

function remarkGithubHeadingIds() {
  return tree => {
    const slug = createHeadingSlugger();
    const visit = node => {
      if (node.type === 'heading') {
        node.data = node.data || {};
        node.data.hProperties = { ...node.data.hProperties, id: slug(headingText(node)) };
      }
      for (const child of node.children || []) visit(child);
    };
    visit(tree);
  };
}

function appendReference(target) {
  return `${contentUrl(target.path)}${target.search || ''}${target.section ? `#${encodeURIComponent(target.section)}` : ''}`;
}

function MarkdownLink({ href, children }) {
  const { path, studentView, location, searchParams } = useContext(DocumentContext);
  const target = resolveDocumentReference(href, path);
  if (!target || (studentView && target.path && isTeacherOnlyDocument(target.path))) return <span>{children}</span>;
  if (target.kind === 'document') return <Link to={documentRouteTarget(target, location, searchParams, path)}>{children}</Link>;
  if (target.kind === 'external') {
    return <a href={target.href} target={target.protocol === 'http:' || target.protocol === 'https:' ? '_blank' : undefined} rel="noreferrer">{children}</a>;
  }
  return <a href={appendReference(target)}>{children}</a>;
}

function MarkdownImage({ src, alt }) {
  const { path, studentView } = useContext(DocumentContext);
  const target = resolveDocumentReference(src, path);
  if (!target || (studentView && target.path && isTeacherOnlyDocument(target.path)) || target.kind === 'document' || (target.kind === 'external' && !['https:', 'http:'].includes(target.protocol))) return null;
  return <img src={target.kind === 'external' ? target.href : appendReference(target)} alt={alt || ''} loading="lazy" />;
}

const MARKDOWN_COMPONENTS = {
  h1: props => {
    const headingProps = Object.fromEntries(Object.entries(props).filter(([key]) => key !== 'node' && key !== 'children'));
    return <h2 {...headingProps}>{props.children}</h2>;
  },
  a: MarkdownLink,
  img: MarkdownImage,
  table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
};

export function MarkdownContent({ body, path = 'assignments/README.md' }) {
  const { data } = useClassroom();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  return <div className="document-content"><DocumentContext.Provider value={{ path, studentView: data.session?.role === 'student', location, searchParams }}><Markdown remarkPlugins={[remarkGfm, remarkGithubHeadingIds]} components={MARKDOWN_COMPONENTS}>{body}</Markdown></DocumentContext.Provider></div>;
}

export default function Document({ path }) {
  const { data, dispatch } = useClassroom();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const studentView = data.session?.role === 'student';
  const safePath = normalizeContentPath(path);
  const section = searchParams.get('section') || '';
  const [result, setResult] = useState({ path: '', body: '', error: '' });
  const [attempt, setAttempt] = useState(0);
  const [sectionNotice, setSectionNotice] = useState('');
  const previousPath = useRef(safePath);
  const overrideBody = safePath ? data?.assignmentOverrides?.[safePath] : null;

  useEffect(() => {
    if (previousPath.current !== safePath) {
      window.scrollTo(0, 0);
      previousPath.current = safePath;
    }
  }, [safePath]);

  useEffect(() => {
    const controller = new AbortController();
    if (!safePath) {
      setResult({ path: path || '', error: 'This document is not available in the library.', body: '' });
      return () => controller.abort();
    }
    if (studentView && isTeacherOnlyDocument(safePath)) {
      setResult({ path: safePath, error: 'This educator resource is hidden in learner view.', body: '' });
      return () => controller.abort();
    }

    if (overrideBody) {
      setResult({ path: safePath, body: overrideBody, error: '' });
      return () => controller.abort();
    }

    setResult({ path: '', body: '', error: '' });
    fetch(contentUrl(safePath), { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Document unavailable.');
      const body = await response.text();
      if (/^\s*<!doctype html>/i.test(body)) throw new Error('Document unavailable.');
      setResult({ path: safePath, body, error: '' });
    }).catch(error => {
      if (error.name !== 'AbortError') setResult({ path: safePath, body: '', error: 'We couldn’t open this document.' });
    });
    return () => controller.abort();
  }, [safePath, path, attempt, studentView, overrideBody]);

  useEffect(() => {
    if (!safePath || result.path !== safePath || result.error || !result.body.trim()) {
      setSectionNotice('');
      return;
    }
    if (!section) {
      setSectionNotice('');
      return;
    }
    const heading = document.getElementById(section) || [...document.querySelectorAll('.document-content h1, .document-content h2, .document-content h3, .document-content h4, .document-content h5, .document-content h6')]
      .find(candidate => fragmentMatchesHeading(section, candidate.id, candidate.textContent || ''));
    if (heading) {
      setSectionNotice('');
      heading.scrollIntoView({ block: 'start' });
    } else {
      setSectionNotice(`Section “${section}” was not found. You can continue reading from the top.`);
      window.scrollTo(0, 0);
    }
  }, [safePath, section, result.path, result.body, result.error]);

  const requestKey = safePath || path || '';
  if (result.path !== requestKey) return <p className="loading-state" role="status">Opening your reading…</p>;
  if (result.error) return <div className="notice" role="alert">
    <p>{result.error} Return to the library or retry this document.</p>
    <div className="button-row mt-3"><Button to="/library" variant="secondary">Open library</Button><Button variant="primary" onClick={() => setAttempt(count => count + 1)}>Retry</Button></div>
  </div>;
  if (!result.body.trim()) return <div className="notice" role="status"><p>This document is empty.</p><Button variant="secondary" className="mt-3" onClick={() => setAttempt(count => count + 1)}>Retry</Button></div>;
  if (!safePath.toLowerCase().endsWith('.md')) return <pre className="document-data">{result.body}</pre>;

  return <div className="document-content">
    {overrideBody && (
      <div className="p-3 mb-4 rounded bg-[#f7fee7] border border-[#d9f99d] flex items-center justify-between text-xs font-sans text-[#365314]">
        <div className="flex items-center gap-2">
          <span>✨</span>
          <span><strong>In-Place AI Revision Active:</strong> Displaying customized curriculum content.</span>
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'assignment-override', path: safePath, content: '' })}
          className="text-[#4d7c0f] hover:text-[#1a2e05] underline font-semibold cursor-pointer"
          title="Revert to original curriculum file"
        >
          Revert to original
        </button>
      </div>
    )}
    {sectionNotice && <p className="notice" role="status">{sectionNotice}</p>}
    <DocumentContext.Provider value={{ path: safePath, studentView, location, searchParams }}>
      <Markdown remarkPlugins={[remarkGfm, remarkGithubHeadingIds]} components={MARKDOWN_COMPONENTS}>{result.body}</Markdown>
    </DocumentContext.Provider>
  </div>;
}
