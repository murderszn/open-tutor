import { useState, useEffect } from 'react';
import { Card, Button, Select } from './AppUI.jsx';
import { getSchoolAiConfig, setSchoolAiConfig, clearSchoolAiConfig, getActiveJoinCode } from '../lib/api.js';

import { DEFAULT_GEMINI_MODEL, GEMINI_MODELS, normalizeGeminiModel } from '../lib/geminiModels.js';

export function GeminiSettingsCard({ joinCode: propJoinCode }) {
  const [key, setKey] = useState('');
  const [model, setModel] = useState(DEFAULT_GEMINI_MODEL);
  const [showKey, setShowKey] = useState(false);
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
      setError('Enter a Gemini API key to save to Cloudflare.');
      return;
    }

    setLoading(true);
    try {
      const res = await setSchoolAiConfig({ apiKey: trimmed || undefined, model });
      setCloudStatus(res);
      setKey('');
      setStatus(trimmed ? 'School AI key saved.' : 'School AI model updated.');
      setTimeout(() => setStatus(''), 5000);
    } catch (err) {
      setError(err?.message || 'Failed to save to Cloudflare. Check your connection or educator login.');
    } finally {
      setLoading(false);
    }
  }

  async function handleClear() {
    if (!window.confirm('Remove the School Gemini API key from Cloudflare? The AI Tutor will be disabled for learners until a new key is added.')) {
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

  return (
    <Card as="form" onSubmit={save} className="page-stack settings-section" id="ai-tutor-settings">
      <div className="panel-heading">
        <div>
          <h2>School AI Tutor (Cloudflare Secured)</h2>
          <p className="muted">
            Configure the school-wide Gemini API key. Stored securely on Cloudflare so students never see or manage keys.
          </p>
        </div>
        <span className="settings-tag" style={{ background: cloudStatus?.configured ? '#dcfce7' : '#f1f5f9', color: cloudStatus?.configured ? '#166534' : '#475569' }}>
          {cloudStatus?.configured ? '☁️ Cloudflare Secured' : 'Setup Required'}
        </span>
      </div>

      {cloudStatus?.configured && (
        <div style={{ padding: '0.75rem 1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '4px', fontSize: '0.825rem' }}>
          <p style={{ margin: 0, color: '#166534', fontWeight: 600 }}>
            ✓ School AI is active on Cloudflare
          </p>
          <p style={{ margin: '0.25rem 0 0', color: '#15803d', fontSize: '0.775rem' }}>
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

      <div className="form-grid">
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
      </div>

      <p className="muted" style={{ fontSize: '0.8rem' }}>
        <strong>Security &amp; Privacy:</strong> Keys are stored server-side in Cloudflare D1. Student devices connect via the school code and never receive the raw API key in network requests.
      </p>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <Button type="submit" variant="primary" disabled={loading || (!key.trim() && !cloudStatus?.configured)}>
          {loading ? 'Saving to Cloudflare…' : 'Save to Cloudflare'}
        </Button>
      </div>

      {status && <p className="notice success" role="status">{status}</p>}
      {error && <p className="notice" role="alert">{error}</p>}
    </Card>
  );
}
