import { useState, useEffect } from 'react';
import { Card, Button, Select } from './AppUI.jsx';
import { getSchoolAiConfig, setSchoolAiConfig, clearSchoolAiConfig, getActiveJoinCode } from '../lib/api.js';
import { DEFAULT_GEMINI_MODEL, GEMINI_MODELS, normalizeGeminiModel } from '../lib/geminiModels.js';
import {
  AI_TUTOR_MODES,
  getDefaultAiMode,
  getLocalGeminiKey,
  getSharePageContext,
  setDefaultAiMode,
  setLocalGeminiKey,
  setSharePageContext,
} from '../lib/aiSettings.js';

export function GeminiSettingsCard({ joinCode: propJoinCode }) {
  const [key, setKey] = useState('');
  const [model, setModel] = useState(DEFAULT_GEMINI_MODEL);
  const [showKey, setShowKey] = useState(false);
  const [localKey, setLocalKey] = useState(() => getLocalGeminiKey());
  const [showLocalKey, setShowLocalKey] = useState(false);
  const [defaultMode, setDefaultMode] = useState(() => getDefaultAiMode());
  const [shareContext, setShareContext] = useState(() => getSharePageContext());
  const [loading, setLoading] = useState(false);
  const [cloudStatus, setCloudStatus] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const joinCode = propJoinCode || getActiveJoinCode();

  useEffect(() => {
    let active = true;
    async function loadConfig() {
      try {
        const res = await getSchoolAiConfig(joinCode);
        if (active && res) {
          setCloudStatus(res);
          if (res.model) setModel(normalizeGeminiModel(res.model));
        }
      } catch {
        // Not cloud-connected or offline
      }
    }
    loadConfig();
    return () => { active = false; };
  }, [joinCode]);

  async function save(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    const trimmed = key.trim();

    if (!trimmed && !cloudStatus?.configured) {
      setError('Enter a Gemini API key to save to Cloudflare, or use the Local Browser Key section below.');
      return;
    }

    setLoading(true);
    try {
      const res = await setSchoolAiConfig({ apiKey: trimmed || undefined, model });
      setCloudStatus(res);
      setKey('');
      setStatus(trimmed ? 'School AI key saved to Cloudflare.' : 'School AI model updated.');
      setTimeout(() => setStatus(''), 5000);
    } catch (err) {
      setError(err?.message || 'Failed to save to Cloudflare. Check your connection or educator login.');
    } finally {
      setLoading(false);
    }
  }

  async function handleClear() {
    if (!window.confirm('Remove the School Gemini API key from Cloudflare?')) {
      return;
    }
    setLoading(true);
    setError('');
    try {
      await clearSchoolAiConfig();
      setCloudStatus({ configured: false, model });
      setKey('');
      setStatus('School AI key removed from Cloudflare.');
      setTimeout(() => setStatus(''), 4000);
    } catch (err) {
      setError(err?.message || 'Failed to clear key from Cloudflare.');
    } finally {
      setLoading(false);
    }
  }

  function handleSaveLocalKey() {
    const saved = setLocalGeminiKey(localKey);
    setLocalKey(saved);
    setStatus(saved ? 'Local browser Gemini key saved.' : 'Local browser Gemini key cleared.');
    setError('');
    setTimeout(() => setStatus(''), 4000);
  }

  return (
    <Card as="form" onSubmit={save} className="page-stack settings-section" id="ai-tutor-settings">
      <div className="panel-heading">
        <div>
          <h2>OpenTutor AI &amp; Gemini Connection</h2>
          <p className="muted">
            Choose the default tutoring style, page-context behavior, and school or local browser Gemini keys.
          </p>
        </div>
        <span
          className="settings-tag"
          style={{
            background: cloudStatus?.configured || localKey ? '#dcfce7' : '#f1f5f9',
            color: cloudStatus?.configured || localKey ? '#166534' : '#475569',
          }}
        >
          {cloudStatus?.configured ? '☁️ Cloudflare Secured' : localKey ? '🖥 Local Key Active' : 'Setup Optional'}
        </span>
      </div>

      {/* Behavior & Tutor Defaults */}
      <div className="form-grid">
        <label>
          Default AI Tutor mode
          <Select
            value={defaultMode}
            onChange={e => {
              const saved = setDefaultAiMode(e.target.value);
              setDefaultMode(saved);
              setStatus('Default AI Tutor mode updated.');
              setTimeout(() => setStatus(''), 3000);
            }}
          >
            {AI_TUTOR_MODES.map(m => (
              <option key={m.id} value={m.id}>
                {m.label} — {m.description}
              </option>
            ))}
          </Select>
        </label>

        <label>
          School AI Model
          <Select value={model} onChange={e => setModel(e.target.value)}>
            {!GEMINI_MODELS.some(option => option.id === model) && <option value={model}>{model}</option>}
            {GEMINI_MODELS.map(m => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="checkbox-label settings-checkbox">
          <input
            type="checkbox"
            checked={shareContext}
            onChange={e => {
              const saved = setSharePageContext(e.target.checked);
              setShareContext(saved);
            }}
          />
          <span>
            Share active lesson context automatically
            <span className="settings-field-help">Allows the AI sidebar to read the active passage or assignment unless paused in chat.</span>
          </span>
        </label>
      </div>

      {/* Cloudflare School Key */}
      <div className="settings-subpanel">
        <div className="panel-heading">
          <div>
            <h3>Cloudflare School Key</h3>
            <p className="muted">Recommended for classrooms — stored server-side in D1 so student devices never receive raw keys.</p>
          </div>
        </div>

        {cloudStatus?.configured && (
          <div style={{ padding: '0.7rem 0.9rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', fontSize: '0.825rem' }}>
            <p style={{ margin: 0, color: '#166534', fontWeight: 600 }}>
              ✓ School AI is active on Cloudflare
            </p>
            <p style={{ margin: '0.2rem 0 0', color: '#15803d', fontSize: '0.775rem' }}>
              Current Key: <code style={{ background: '#dcfce7', padding: '0.1rem 0.3rem' }}>{cloudStatus.maskedKey || '••••••••'}</code> · Model: <strong>{cloudStatus.model || model}</strong>
            </p>
          </div>
        )}

        <label>
          {cloudStatus?.configured ? 'Update School Gemini API Key' : 'School Gemini API Key'}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={key}
              onChange={e => setKey(e.target.value)}
              placeholder={cloudStatus?.configured ? 'Enter new key to replace existing…' : 'AIzaSy...'}
              autoComplete="off"
              style={{ flex: 1, fontFamily: 'var(--font-mono)' }}
            />
            <Button type="button" variant="secondary" onClick={() => setShowKey(v => !v)}>
              {showKey ? 'Hide' : 'Show'}
            </Button>
            {cloudStatus?.configured && (
              <Button type="button" variant="danger" onClick={handleClear} disabled={loading}>
                Revoke
              </Button>
            )}
          </div>
        </label>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Button type="submit" variant="primary" disabled={loading || (!key.trim() && !cloudStatus?.configured)}>
            {loading ? 'Saving to Cloudflare…' : 'Save to Cloudflare'}
          </Button>
        </div>
      </div>

      {/* Local Browser Key Fallback */}
      <div className="settings-subpanel">
        <div className="panel-heading">
          <div>
            <h3>Local Browser Key (Direct / Offline Fallback)</h3>
            <p className="muted">Stored only in this browser. Useful for local testing or direct Gemini TTS voices without Cloudflare login.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type={showLocalKey ? 'text' : 'password'}
            value={localKey}
            onChange={e => setLocalKey(e.target.value)}
            placeholder="AIzaSy... (optional browser-only key)"
            aria-label="Local browser Gemini API key"
            autoComplete="off"
            style={{ flex: 1, minWidth: '200px', fontFamily: 'var(--font-mono)' }}
          />
          <Button type="button" variant="secondary" onClick={() => setShowLocalKey(v => !v)}>
            {showLocalKey ? 'Hide' : 'Show'}
          </Button>
          <Button type="button" variant="secondary" onClick={handleSaveLocalKey}>
            Save local key
          </Button>
          {localKey && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setLocalKey('');
                setLocalGeminiKey('');
                setStatus('Local browser Gemini key removed.');
              }}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {status && <p className="notice success" role="status">{status}</p>}
      {error && <p className="notice" role="alert">{error}</p>}
    </Card>
  );
}
