import { Button, Select } from './AppUI.jsx';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DatasetVisualizerRouter from './library/DatasetVisualizerRouter.jsx';
import { useClassroom } from '../state/Classroom.jsx';
import { fetchClassroomMaterial } from '../lib/api.js';
import {
  GEMINI_VOICES,
  getSavedReaderSpeed,
  getSavedReaderVoice,
  pickBestBrowserVoice,
  setSavedReaderVoice,
  stripMarkdownForSpeech,
  synthesizeGeminiSpeech,
} from '../lib/naturalTts.js';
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
  const { path, studentView, location, searchParams, schoolCode } = useContext(DocumentContext);
  const [downloadError, setDownloadError] = useState(false);
  const target = resolveDocumentReference(href, path);
  if (!target || (studentView && target.path && isTeacherOnlyDocument(target.path))) return <span>{children}</span>;
  if (target.kind === 'document') return <Link to={documentRouteTarget(target, location, searchParams, path)}>{children}</Link>;
  if (target.kind === 'external') {
    return <a href={target.href} target={target.protocol === 'http:' || target.protocol === 'https:' ? '_blank' : undefined} rel="noreferrer">{children}</a>;
  }
  if (import.meta.env.PROD && target.path.startsWith('jfd/')) {
    async function download(event) {
      event.preventDefault();
      setDownloadError(false);
      try {
        const body = await fetchClassroomMaterial(target.path, schoolCode);
        const url = URL.createObjectURL(new Blob([body], { type: 'application/octet-stream' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = target.path.split('/').at(-1);
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        setDownloadError(true);
      }
    }
    return <><a href={appendReference(target)} onClick={download}>{children}</a>{downloadError && <span role="status"> This file is unavailable.</span>}</>;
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
  return <div className="document-content"><DocumentContext.Provider value={{ path, studentView: data.session?.role === 'student', schoolCode: data.settings?.school?.joinCode, location, searchParams }}><Markdown remarkPlugins={[remarkGfm, remarkGithubHeadingIds]} components={MARKDOWN_COMPONENTS}>{body}</Markdown></DocumentContext.Provider></div>;
}

export default function Document({ path, onContent, transformBody }) {
  const { data, dispatch } = useClassroom();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const studentView = data.session?.role === 'student';
  const safePath = normalizeContentPath(path);
  const schoolCode = data.settings?.school?.joinCode;
  const requestKey = safePath || path || '';
  const section = searchParams.get('section') || '';
  const [result, setResult] = useState({ path: '', body: '', error: '' });
  const [attempt, setAttempt] = useState(0);
  const [sectionNotice, setSectionNotice] = useState('');
  const [voiceId, setVoiceId] = useState(() => getSavedReaderVoice());
  const [speaking, setSpeaking] = useState(false);
  const [loadingSpeech, setLoadingSpeech] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const audioRef = useRef(null);
  const playTokenRef = useRef(0);
  const previousPath = useRef(safePath);
  const overrideBody = safePath ? data?.assignmentOverrides?.[safePath] : null;
  const visibleBody = useMemo(() => transformBody ? transformBody(result.body) : result.body, [result.body, transformBody]);

  function stopDocumentAudio() {
    playTokenRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch {
        // ignore audio teardown errors
      }
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLoadingSpeech(false);
    setSpeaking(false);
  }

  useEffect(() => () => stopDocumentAudio(), []);

  useEffect(() => {
    stopDocumentAudio();
    setVoiceNote('');
  }, [safePath, overrideBody]);

  async function startDocumentAudio() {
    const cleanText = stripMarkdownForSpeech(visibleBody);
    if (!cleanText) return;
    stopDocumentAudio();
    const token = playTokenRef.current;
    setVoiceNote('');
    setLoadingSpeech(true);

    const synth = await synthesizeGeminiSpeech({
      text: cleanText,
      voice: voiceId,
      style: 'document',
      joinCode: data?.settings?.school?.joinCode,
    });
    if (playTokenRef.current !== token) return;
    setLoadingSpeech(false);

    if (synth?.url) {
      const audio = new Audio(synth.url);
      audio.playbackRate = getSavedReaderSpeed();
      audioRef.current = audio;
      setSpeaking(true);
      setVoiceNote(`Natural Gemini voice · ${voiceId}`);
      audio.addEventListener('ended', () => {
        if (playTokenRef.current !== token) return;
        audioRef.current = null;
        setSpeaking(false);
      });
      audio.addEventListener('error', () => {
        if (playTokenRef.current !== token) return;
        audioRef.current = null;
        setSpeaking(false);
      });
      audio.play().catch(() => {
        if (playTokenRef.current !== token) return;
        audioRef.current = null;
        setSpeaking(false);
      });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(cleanText);
      const best = pickBestBrowserVoice(window.speechSynthesis.getVoices());
      if (best) utter.voice = best;
      utter.rate = getSavedReaderSpeed();
      utter.pitch = 1.02;
      utter.onend = () => {
        if (playTokenRef.current === token) setSpeaking(false);
      };
      utter.onerror = () => {
        if (playTokenRef.current === token) setSpeaking(false);
      };
      setSpeaking(true);
      setVoiceNote('Browser voice active (add a Gemini key in AI Tutor settings for studio voices)');
      window.speechSynthesis.speak(utter);
    } else {
      setVoiceNote('Speech playback is not supported in this browser.');
    }
  }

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
    const reading = import.meta.env.PROD && safePath.startsWith('jfd/')
      ? fetchClassroomMaterial(safePath, schoolCode, controller.signal)
      : fetch(contentUrl(safePath), { signal: controller.signal }).then(response => {
        if (!response.ok) throw new Error('Document unavailable.');
        return response.text();
      });
    reading.then(body => {
      if (/^\s*<!doctype html>/i.test(body)) throw new Error('Document unavailable.');
      setResult({ path: safePath, body, error: '' });
    }).catch(error => {
      if (error.name !== 'AbortError') setResult({ path: safePath, body: '', error: 'We couldn’t open this document.' });
    });
    return () => controller.abort();
  }, [safePath, path, attempt, studentView, overrideBody, schoolCode]);

  useEffect(() => {
    onContent?.(result.path === requestKey ? result : null);
  }, [onContent, requestKey, result]);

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

  const tocSections = useMemo(() => {
    if (!safePath.startsWith('resources/') || !safePath.toLowerCase().endsWith('.md') || !visibleBody) return [];
    const slug = createHeadingSlugger();
    const out = [];
    for (const line of visibleBody.split(/\r?\n/)) {
      const m = line.match(/^##\s+(.+?)\s*#*\s*$/);
      if (m) {
        const label = m[1].replace(/[`*_[\]()]/g, '').trim();
        out.push({ id: slug(label), label });
      }
    }
    return out.length >= 4 ? out : [];
  }, [safePath, visibleBody]);

  if (result.path !== requestKey) return <p className="loading-state" role="status">Opening your reading…</p>;
  if (result.error) return <div className="notice" role="alert">
    <p>{result.error} Return to the library or retry this document.</p>
    <div className="button-row mt-3"><Button to="/library" variant="secondary">Open library</Button><Button variant="primary" onClick={() => setAttempt(count => count + 1)}>Retry</Button></div>
  </div>;
  if (!visibleBody.trim()) return <div className="notice" role="status"><p>This document is empty.</p><Button variant="secondary" className="mt-3" onClick={() => setAttempt(count => count + 1)}>Retry</Button></div>;
  if (!safePath.toLowerCase().endsWith('.md')) return <DatasetVisualizerRouter path={safePath} rawBody={visibleBody} />;

  return <div className="document-content">
    <div className="document-audio-bar">
      <button
        type="button"
        className="ui-button btn-outline document-listen-btn"
        onClick={speaking || loadingSpeech ? stopDocumentAudio : startDocumentAudio}
      >
        {loadingSpeech ? '⏳ Loading voice…' : speaking ? '⏹ Stop audio' : '🔊 Listen'}
      </button>
      <div className="reader-voice-control">
        <span className="reader-voice-label">Voice</span>
        <Select
          aria-label="Reader voice"
          className="reader-voice-select"
          value={voiceId}
          onChange={e => {
            const next = setSavedReaderVoice(e.target.value);
            setVoiceId(next);
            stopDocumentAudio();
            setVoiceNote('');
          }}
        >
          {GEMINI_VOICES.map(v => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </Select>
      </div>
      {voiceNote && <span className="document-voice-note" role="status">{voiceNote}</span>}
    </div>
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
    {tocSections.length > 0 && (
      <nav className="doc-toc-bar" aria-label="Guide sections">
        <span className="doc-toc-label">Sections</span>
        {tocSections.map(item => (
          <button
            key={item.id}
            type="button"
            className="doc-toc-link"
            onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            {item.label}
          </button>
        ))}
      </nav>
    )}
    <DocumentContext.Provider value={{ path: safePath, studentView, location, searchParams }}>
      <Markdown remarkPlugins={[remarkGfm, remarkGithubHeadingIds]} components={MARKDOWN_COMPONENTS}>{visibleBody}</Markdown>
    </DocumentContext.Provider>
  </div>;
}
