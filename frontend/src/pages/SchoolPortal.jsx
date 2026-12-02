import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useClassroom } from '../state/Classroom.jsx';
import { TutorMascot, Card, Button, Select } from '../components/AppUI.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { MatriculationModal } from '../components/MatriculationModal.jsx';
import { createApiKey, generateMcpConfigSnippet } from '../lib/mcpKeys.js';
import {
  getApiBaseUrl,
  getCurriculumProposals,
  updateCurriculumProposalStatus,
  deleteCurriculumProposal
} from '../lib/api.js';
import { GeminiSettingsCard } from '../components/GeminiSettingsCard.jsx';

const BANNER_PRESETS = [
  { id: 'academy', label: 'Classical Academy', style: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%)', text: '#ffffff' },
  { id: 'botanical', label: 'Botanical Studio', style: 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #065f46 100%)', text: '#ffffff' },
  { id: 'observatory', label: 'Starlit Observatory', style: 'linear-gradient(135deg, #18181b 0%, #3b0764 50%, #1e1b4b 100%)', text: '#ffffff' },
  { id: 'hearth', label: 'Cedar Hearth', style: 'linear-gradient(135deg, #451a03 0%, #78350f 50%, #9a3412 100%)', text: '#ffffff' },
  { id: 'dawn', label: 'Morning Light', style: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #fde68a 100%)', text: '#78350f' },
];

const EMBLEMS = ['🏛️', '🦉', '🌿', '🔭', '🧭', '📚', '⚡', '🎨', '🚀', '🛡️', '🦊', '🌲'];

export default function SchoolPortal() {
  const { data, dispatch } = useClassroom();
  const schoolSettings = data.settings?.school || {};

  // Editable school attributes
  const [editing, setEditing] = useState(false);
  const [schoolName, setSchoolName] = useState(schoolSettings.name || `${data.educator || 'Homeschool'} Academy`);
  const [motto, setMotto] = useState(schoolSettings.motto || 'Curiosity led, community grounded.');
  const [bannerId, setBannerId] = useState(schoolSettings.bannerId || 'academy');
  const [emblem, setEmblem] = useState(schoolSettings.emblem || '🏛️');
  const [educatorTitle, setEducatorTitle] = useState(schoolSettings.educatorTitle || 'Lead Educator');

  // Matriculation modal state
  const [matriculatingStudent, setMatriculatingStudent] = useState(null);

  // API Key management state
  const [apiKeys, setApiKeys] = useState(schoolSettings.apiKeys || []);
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const currentBanner = BANNER_PRESETS.find(b => b.id === bannerId) || BANNER_PRESETS[0];
  const joinCode = schoolSettings.joinCode || `OT-${(data.students[0]?.id || '1001').slice(-4).toUpperCase()}`;

  // Curriculum Proposals & Suggested PRs state
  const [proposals, setProposals] = useState([]);
  const [loadingProposals, setLoadingProposals] = useState(false);
  const [expandedProposalId, setExpandedProposalId] = useState(null);
  const [proposalMsg, setProposalMsg] = useState('');

  useEffect(() => {
    async function loadProposals() {
      if (!joinCode) return;
      setLoadingProposals(true);
      try {
        const res = await getCurriculumProposals(joinCode);
        setProposals(res?.proposals || []);
      } catch (e) {
        console.warn('Could not fetch proposals:', e);
      } finally {
        setLoadingProposals(false);
      }
    }
    loadProposals();
  }, [joinCode]);

  async function handleApproveProposal(prop) {
    try {
      await updateCurriculumProposalStatus(prop.id, 'approved', joinCode);
      dispatch({ type: 'assignment-override', path: prop.assignment_path, content: prop.proposed_content });
      setProposals(prev => prev.map(p => p.id === prop.id ? { ...p, status: 'approved' } : p));
      setProposalMsg(`✓ Approved "${prop.title}"! Applied live overwrite in classroom.`);
      setTimeout(() => setProposalMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to approve proposal.');
    }
  }

  async function handleRejectProposal(propId) {
    try {
      await updateCurriculumProposalStatus(propId, 'rejected', joinCode);
      setProposals(prev => prev.map(p => p.id === propId ? { ...p, status: 'rejected' } : p));
    } catch (err) {
      alert(err.message || 'Failed to reject proposal.');
    }
  }

  async function handleDeleteProposal(propId) {
    if (!window.confirm('Delete this proposal?')) return;
    try {
      await deleteCurriculumProposal(propId);
      setProposals(prev => prev.filter(p => p.id !== propId));
    } catch (err) {
      alert(err.message || 'Failed to delete proposal.');
    }
  }

  function saveSchoolDesign(e) {
    e?.preventDefault();
    const updatedSchool = {
      ...schoolSettings,
      name: schoolName.trim(),
      motto: motto.trim(),
      bannerId,
      emblem,
      educatorTitle: educatorTitle.trim(),
      joinCode,
      apiKeys,
    };

    if (dispatch({ type: 'school-profile', school: updatedSchool })) {
      setEditing(false);
      setStatusMessage('School profile updated.');
      setTimeout(() => setStatusMessage(''), 3000);
    }
  }

  async function handleGenerateKey(e) {
    e.preventDefault();
    const { fullKey, keyRecord } = await createApiKey(newKeyName || 'AI Agent');
    const updatedKeys = [...apiKeys, keyRecord];
    setApiKeys(updatedKeys);
    setGeneratedKey(fullKey);
    setNewKeyName('');

    const updatedSchool = {
      ...schoolSettings,
      name: schoolName,
      motto,
      bannerId,
      emblem,
      educatorTitle,
      joinCode,
      apiKeys: updatedKeys,
    };
    dispatch({ type: 'school-profile', school: updatedSchool });
  }

  function handleRevokeKey(id) {
    if (!window.confirm('Revoke this API key? Connected agents will immediately lose access.')) return;
    const updatedKeys = apiKeys.filter(k => k.id !== id);
    setApiKeys(updatedKeys);

    const updatedSchool = {
      ...schoolSettings,
      name: schoolName,
      motto,
      bannerId,
      emblem,
      educatorTitle,
      joinCode,
      apiKeys: updatedKeys,
    };
    dispatch({ type: 'school-profile', school: updatedSchool });
  }

  const hostedApp = window.location.hostname === 'open-tutor.pages.dev' ||
    window.location.hostname.endsWith('.open-tutor.pages.dev') || Boolean(data.scheduleRevision);
  const inviteBase = hostedApp ? 'https://open-tutor.pages.dev/app/' : new URL(import.meta.env.BASE_URL, window.location.origin).href;
  const shareableJoinUrl = `${inviteBase}#/student-login?code=${encodeURIComponent(joinCode)}`;

  return (
    <div className="page-stack school-portal-page">
      {/* 1. SharePoint-Style School Hero Header */}
      <div
        style={{
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid var(--line, #e2e8f0)',
          background: currentBanner.style,
          color: currentBanner.text,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
        }}
      >
        <div style={{ padding: '2.5rem 2rem 2rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <span
                style={{
                  fontSize: '3rem',
                  lineHeight: 1,
                  padding: '0.85rem',
                  background: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(8px)',
                  borderRadius: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                }}
              >
                {emblem}
              </span>
              <div>
                <span style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.75rem', opacity: 0.85, fontWeight: 700 }}>
                  School Portal & Hub
                </span>
                <h1 style={{ margin: '0.2rem 0', fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
                  {schoolName}
                </h1>
                <p style={{ margin: 0, fontSize: '1.05rem', opacity: 0.9, maxWidth: '600px' }}>
                  {motto}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
              <TutorMascot className="page-header-mascot" />
              <Button
                type="button"
                variant={editing ? 'primary' : 'secondary'}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'inherit',
                  borderColor: 'rgba(255, 255, 255, 0.35)',
                  backdropFilter: 'blur(4px)',
                }}
                onClick={() => setEditing(!editing)}
              >
                {editing ? 'Close Customizer' : 'Customize School 🎨'}
              </Button>
            </div>
          </div>

          <div
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              gap: '2rem',
              flexWrap: 'wrap',
              fontSize: '0.9rem',
            }}
          >
            <div>
              <span style={{ opacity: 0.75, display: 'block', fontSize: '0.75rem' }}>{educatorTitle}</span>
              <strong>{data.educator || 'Educator'}</strong>
            </div>
            <div>
              <span style={{ opacity: 0.75, display: 'block', fontSize: '0.75rem' }}>Enrolled Learners</span>
              <strong>{data.students.length} students</strong>
            </div>
            <div>
              <span style={{ opacity: 0.75, display: 'block', fontSize: '0.75rem' }}>Classroom Join Code</span>
              <strong style={{ fontFamily: 'monospace', letterSpacing: '0.05em', overflowWrap: 'anywhere' }}>
                {schoolSettings.joinCode || 'Connect to cloud'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {statusMessage && <p className="notice success" role="status">{statusMessage}</p>}

      {/* 2. School Design Customizer Drawer / Card */}
      {editing && (
        <Card as="form" onSubmit={saveSchoolDesign} className="page-stack">
          <div className="panel-heading">
            <div>
              <h2>School Branding & Profile</h2>
              <p className="muted">Shape the identity and appearance of your distributed school portal.</p>
            </div>
            <span className="settings-tag">Customizer</span>
          </div>

          <div className="form-grid">
            <label>
              School Name
              <input
                required
                maxLength="60"
                value={schoolName}
                onChange={e => setSchoolName(e.target.value)}
                placeholder="e.g. Horizon Academy"
              />
            </label>
            <label>
              Educator Title
              <input
                required
                maxLength="40"
                value={educatorTitle}
                onChange={e => setEducatorTitle(e.target.value)}
                placeholder="e.g. Lead Educator / Headmaster"
              />
            </label>
          </div>

          <label>
            School Motto / Mission
            <input
              maxLength="120"
              value={motto}
              onChange={e => setMotto(e.target.value)}
              placeholder="e.g. Curiosity led, community grounded."
            />
          </label>

          <div>
            <label>School Emblem</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
              {EMBLEMS.map(icon => (
                <button
                  key={icon}
                  type="button"
                  style={{
                    fontSize: '1.5rem',
                    padding: '0.5rem',
                    borderRadius: '8px',
                    border: emblem === icon ? '2px solid var(--accent, #0284c7)' : '1px solid var(--line, #e2e8f0)',
                    background: emblem === icon ? 'var(--surface-tint, #f0fdf4)' : 'transparent',
                    cursor: 'pointer',
                  }}
                  onClick={() => setEmblem(icon)}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label>Atmosphere & Banner</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginTop: '0.4rem' }}>
              {BANNER_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    background: preset.style,
                    color: preset.text,
                    border: bannerId === preset.id ? '3px solid #0284c7' : '1px solid transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: 600,
                  }}
                  onClick={() => setBannerId(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="button-row">
            <Button type="submit">Save School Profile</Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* 3. Student Distribution & Join Card */}
      <Card as="section" className="page-stack">
        <div className="panel-heading">
          <div>
            <h2>Student Join & Cross-Device Access</h2>
            <p className="muted">Share this code or link with your learners on their own tablets or computers.</p>
          </div>
          <span className="settings-tag">Classroom Code</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '1rem 1.25rem',
            borderRadius: '10px',
            background: 'var(--surface-muted, #f8fafc)',
            border: '1px solid var(--line, #e2e8f0)',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ink-muted)' }}>
              Join Code
            </span>
            <div style={{ fontSize: joinCode.length > 16 ? '1rem' : '1.75rem', fontWeight: 800, letterSpacing: '0.05em', fontFamily: 'monospace', overflowWrap: 'anywhere' }}>
              {schoolSettings.joinCode || 'Connect to cloud'}
            </div>
          </div>

          <div className="button-row">
            <Button
              type="button"
              variant="secondary"
              disabled={!schoolSettings.joinCode}
              onClick={() => {
                navigator.clipboard.writeText(shareableJoinUrl);
                alert('Copied student join link to clipboard!');
              }}
            >
              Copy Student Join Link 🔗
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={!schoolSettings.joinCode}
              onClick={() => {
                navigator.clipboard.writeText(joinCode);
                alert(`Copied Code: ${joinCode}`);
              }}
            >
              Copy Code Only
            </Button>
          </div>
        </div>
      </Card>

      {/* 4. Enrolled Learners & Grade Matriculation */}
      <Card as="section" className="page-stack">
        <div className="panel-heading">
          <div>
            <h2>Learners & Grade Tracks</h2>
            <p className="muted">Manage grade levels, promote matriculating students, and view progress.</p>
          </div>
          <Button variant="secondary" to="/onboarding">＋ Add Learner</Button>
        </div>

        {!data.students.length ? (
          <p className="muted">No learners enrolled yet. Click &ldquo;Add Learner&rdquo; to begin.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {data.students.map(student => {
              const studentTasks = data.tasks.filter(t => t.studentId === student.id);
              const completedTasks = studentTasks.filter(t => t.status === 'Completed' || data.submissions[t.id]);

              return (
                <div
                  key={student.id}
                  style={{
                    padding: '1.25rem',
                    borderRadius: '12px',
                    border: '1px solid var(--line, #e2e8f0)',
                    background: 'var(--surface, #ffffff)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <Avatar value={student.avatar} />
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{student.nickname}</h3>
                      <span
                        style={{
                          display: 'inline-block',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                          background: '#e0f2fe',
                          color: '#0369a1',
                          marginTop: '0.2rem',
                        }}
                      >
                        {student.grade === 'K' ? 'Kindergarten' : `Grade ${student.grade}`}
                      </span>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                    <div><strong>{studentTasks.length}</strong> assigned lessons · <strong>{completedTasks.length}</strong> completed</div>
                    <div>Pace: {student.pacing} · PIN: <span style={{ fontFamily: 'monospace' }}>{student.pin}</span></div>
                  </div>

                  <div className="button-row" style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--line, #e2e8f0)' }}>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => setMatriculatingStudent(student)}
                    >
                      Promote / Change Grade 🎓
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      to="/parent/schedule"
                    >
                      Schedule →
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* 5. School AI Tutor Configuration (Cloudflare Secured) */}
      <GeminiSettingsCard joinCode={joinCode} />

      {/* 6. API & Model Context Protocol (MCP) Capabilities */}
      <Card as="section" className="page-stack">
        <div className="panel-heading">
          <div>
            <h2>Agent & API Capabilities (MCP)</h2>
            <p className="muted">
              Connect external AI agents (like Claude Desktop, OpenCode, Codex, or custom tools) to your school via API keys. Live endpoint: <code>/api/mcp</code> (tools: <code>list_learners</code>, <code>get_learning_plan</code>, <code>assign_task</code>, <code>get_submissions</code>, <code>propose_curriculum</code>, <code>record_reading_session</code>).
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setShowKeyModal(true)}
          >
            Generate Master Key 🔑
          </Button>
        </div>

        {apiKeys.length === 0 ? (
          <p className="muted">No API keys generated yet. Generate a master key to empower autonomous agents to assign and grade curriculum.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {apiKeys.map(k => (
              <div
                key={k.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  borderRadius: '8px',
                  background: 'var(--surface-muted, #f8fafc)',
                  border: '1px solid var(--line, #e2e8f0)',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <strong>{k.name}</strong>
                  <span style={{ marginLeft: '0.75rem', fontFamily: 'monospace', fontSize: '0.85rem', color: '#64748b' }}>
                    {k.prefix}
                  </span>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    Created {new Date(k.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="button-row">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      const snippet = generateMcpConfigSnippet(getApiBaseUrl(), k.prefix);
                      navigator.clipboard.writeText(snippet);
                      alert('Copied MCP Config snippet to clipboard!');
                    }}
                  >
                    Copy MCP JSON
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => handleRevokeKey(k.id)}
                  >
                    Revoke
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Curriculum Proposals & Suggested PRs Card */}
      <Card as="section" className="page-stack">
        <div className="flex items-center justify-between">
          <div>
            <h2>Curriculum Proposals & Suggested PRs</h2>
            <p className="muted">
              Review assignments that learners or educators generated or revised via OpenTutor AI Tutor.
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 bg-[#f1f5f9] border border-[#cbd5e1] rounded">
            {proposals.length} proposal{proposals.length === 1 ? '' : 's'}
          </span>
        </div>

        {proposalMsg && (
          <div className="p-3 bg-[#f7fee7] border border-[#d9f99d] text-[#365314] text-xs rounded font-medium">
            {proposalMsg}
          </div>
        )}

        <div className="p-3.5 bg-[#f8fafc] border border-[#e2e8f0] rounded text-xs text-stone-700 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#090d18]">💻 Pull & Write Directly into Git Repository:</span>
            <span className="text-[11px] text-stone-500 font-mono">Terminal CLI</span>
          </div>
          <p className="text-[11px] leading-relaxed text-stone-600">
            To pull all approved curriculum proposals from Cloudflare and write them directly back into your local markdown files as a suggested PR, run:
          </p>
          <div className="p-2 bg-[#090d18] text-[#b2f522] font-mono text-[11px] rounded flex items-center justify-between overflow-x-auto">
            <code>npm run pull-proposals -- --code {joinCode}</code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(`npm run pull-proposals -- --code ${joinCode}`);
                setProposalMsg('Copied CLI command to clipboard! Run in terminal.');
                setTimeout(() => setProposalMsg(''), 3000);
              }}
              className="ml-2 text-white hover:text-[#b2f522] text-[10px] underline cursor-pointer"
            >
              Copy
            </button>
          </div>
        </div>

        {loadingProposals ? (
          <p className="text-xs text-stone-500 py-3">Checking for proposals on Cloudflare…</p>
        ) : proposals.length === 0 ? (
          <div className="p-6 text-center border border-dashed border-stone-200 rounded text-xs text-stone-500">
            No curriculum proposals submitted yet for this school. When learners or teachers click "✨ Generate Full Assignment + Q&A" or "Submit Suggested PR" in the AI Tutor drawer, proposals appear here.
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.map(prop => (
              <div key={prop.id} className="p-3.5 border border-[#e2e8f0] rounded bg-white space-y-2 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-[#090d18]">{prop.title}</h3>
                    <p className="text-[11px] text-stone-500">
                      Proposed by <strong>{prop.proposed_by}</strong> on {new Date(prop.created_at).toLocaleDateString()} · Path: <code className="text-[#2146e0]">{prop.assignment_path}</code>
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                    prop.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                    prop.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {prop.status}
                  </span>
                </div>

                <p className="text-stone-600 italic text-[11px]">
                  "{prop.summary || 'AI-assisted assignment revision'}"
                </p>

                <div className="flex items-center gap-2 pt-1 border-t border-stone-100">
                  {prop.status !== 'approved' && (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => handleApproveProposal(prop)}
                      style={{ padding: '4px 10px', fontSize: '11px', minHeight: '30px' }}
                    >
                      ✓ Approve & Apply Live
                    </Button>
                  )}
                  {prop.status === 'approved' && (
                    <span className="text-emerald-700 text-[11px] font-medium">✓ Active Live in Classroom</span>
                  )}
                  {prop.status !== 'rejected' && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleRejectProposal(prop.id)}
                      style={{ padding: '4px 10px', fontSize: '11px', minHeight: '30px' }}
                    >
                      ✕ Reject
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setExpandedProposalId(prev => prev === prop.id ? null : prop.id)}
                    style={{ padding: '4px 10px', fontSize: '11px', minHeight: '30px' }}
                  >
                    {expandedProposalId === prop.id ? 'Hide Content' : 'Preview Content'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProposal(prop.id)}
                    className="text-stone-400 hover:text-red-600 text-[11px] ml-auto cursor-pointer"
                  >
                    Delete
                  </button>
                </div>

                {expandedProposalId === prop.id && (
                  <div className="mt-2 p-3 bg-stone-50 border border-stone-200 rounded max-h-60 overflow-y-auto font-mono text-[11px] whitespace-pre-wrap">
                    {prop.proposed_content}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Modal: Generate New API Key */}
      {showKeyModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
          onClick={e => {
            if (e.target === e.currentTarget) {
              setShowKeyModal(false);
              setGeneratedKey(null);
            }
          }}
        >
          <Card as="div" className="page-stack" style={{ maxWidth: '520px', width: '100%' }}>
            <h2>Generate Master Agent / MCP Key</h2>
            <p className="muted">
              Keys grant programmatic access to curriculum, student schedules, and submissions.
            </p>

            {!generatedKey ? (
              <form onSubmit={handleGenerateKey} className="page-stack">
                <label>
                  Key Label / Agent Name
                  <input
                    required
                    placeholder="e.g. Claude Desktop Assistant"
                    value={newKeyName}
                    onChange={e => setNewKeyName(e.target.value)}
                  />
                </label>

                <div className="button-row">
                  <Button type="submit" variant="primary">Generate Key 🔑</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowKeyModal(false)}>Cancel</Button>
                </div>
              </form>
            ) : (
              <div className="page-stack">
                <div
                  style={{
                    padding: '1rem',
                    background: '#fef3c7',
                    border: '1px solid #fde047',
                    borderRadius: '8px',
                    color: '#854d0e',
                    fontSize: '0.85rem',
                  }}
                >
                  <strong>Copy this key now.</strong> For security, it will not be displayed again.
                </div>

                <div
                  style={{
                    padding: '0.75rem',
                    background: '#0f172a',
                    color: '#38bdf8',
                    fontFamily: 'monospace',
                    fontSize: '0.9rem',
                    borderRadius: '8px',
                    wordBreak: 'break-all',
                    userSelect: 'all',
                  }}
                >
                  {generatedKey}
                </div>

                <div className="button-row">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedKey);
                      setCopiedKey(true);
                      setTimeout(() => setCopiedKey(false), 2000);
                    }}
                  >
                    {copiedKey ? 'Copied ✓' : 'Copy Key'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setShowKeyModal(false);
                      setGeneratedKey(null);
                    }}
                  >
                    Done
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Grade Matriculation Modal */}
      {matriculatingStudent && (
        <MatriculationModal
          student={matriculatingStudent}
          onClose={() => setMatriculatingStudent(null)}
        />
      )}
    </div>
  );
}
