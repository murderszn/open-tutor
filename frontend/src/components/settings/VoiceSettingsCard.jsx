import { useEffect, useRef, useState } from 'react';
import { Button, Card, Select } from '../AppUI.jsx';
import { useClassroom } from '../../state/Classroom.jsx';
import {
  GEMINI_VOICES,
  READER_SPEEDS,
  getSavedReaderSpeed,
  getSavedReaderVoice,
  getVoiceSampleUrl,
  pickBestBrowserVoice,
  setSavedReaderSpeed,
  setSavedReaderVoice,
  synthesizeGeminiSpeech,
} from '../../lib/naturalTts.js';

export function VoiceSettingsCard() {
  const { data } = useClassroom();
  const [voiceId, setVoiceId] = useState(() => getSavedReaderVoice());
  const [speed, setSpeed] = useState(() => getSavedReaderSpeed());
  const [previewing, setPreviewing] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [note, setNote] = useState('');
  const audioRef = useRef(null);
  const tokenRef = useRef(0);

  function stopPreview() {
    tokenRef.current += 1;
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
    setPreviewing(false);
    setLoadingPreview(false);
  }

  useEffect(() => () => stopPreview(), []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  async function handlePreview() {
    if (previewing || loadingPreview) {
      stopPreview();
      return;
    }
    stopPreview();
    const token = tokenRef.current;
    setNote('');

    const sampleUrl = getVoiceSampleUrl(voiceId, import.meta.env.BASE_URL);
    if (sampleUrl) {
      const audio = new Audio(sampleUrl);
      audio.playbackRate = speed;
      audioRef.current = audio;
      setPreviewing(true);
      setNote(`Playing bundled studio voice · ${voiceId}`);
      audio.addEventListener('ended', () => {
        if (tokenRef.current === token) setPreviewing(false);
      });
      audio.addEventListener('error', () => {
        if (tokenRef.current === token) setPreviewing(false);
      });
      audio.play().catch(() => {
        if (tokenRef.current === token) setPreviewing(false);
      });
      return;
    }

    setLoadingPreview(true);
    const sampleText = `Hi! I'm ${voiceId}, ready to read stories and lessons aloud in OpenTutor.`;
    const synth = await synthesizeGeminiSpeech({
      text: sampleText,
      voice: voiceId,
      style: 'story',
      joinCode: data?.settings?.school?.joinCode,
    });
    if (tokenRef.current !== token) return;
    setLoadingPreview(false);

    if (synth?.url) {
      const audio = new Audio(synth.url);
      audio.playbackRate = speed;
      audioRef.current = audio;
      setPreviewing(true);
      setNote(`Playing natural Gemini voice · ${voiceId}`);
      audio.addEventListener('ended', () => {
        if (tokenRef.current === token) setPreviewing(false);
      });
      audio.play().catch(() => {
        if (tokenRef.current === token) setPreviewing(false);
      });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(sampleText);
      const best = pickBestBrowserVoice(window.speechSynthesis.getVoices());
      if (best) utter.voice = best;
      utter.rate = speed;
      utter.pitch = 1.02;
      utter.onend = () => { if (tokenRef.current === token) setPreviewing(false); };
      utter.onerror = () => { if (tokenRef.current === token) setPreviewing(false); };
      setPreviewing(true);
      setNote(`Previewing with browser voice fallback (${voiceId} uses Gemini TTS when connected).`);
      window.speechSynthesis.speak(utter);
    } else {
      setNote('Audio playback is not available in this browser.');
    }
  }

  return (
    <Card as="section" className="page-stack settings-section" id="voice-reader-settings">
      <div className="panel-heading">
        <div>
          <h2>Natural Voice &amp; Reader Audio</h2>
          <p className="muted">
            Choose the narrator voice and default playback pace shared across The Primer, Lesson Reader, and AI Tutor read-aloud.
          </p>
        </div>
        <span className="settings-tag">Studio &amp; Gemini TTS</span>
      </div>

      <div className="form-grid">
        <label>
          Default narrator voice
          <Select
            value={voiceId}
            onChange={e => {
              const saved = setSavedReaderVoice(e.target.value);
              setVoiceId(saved);
              stopPreview();
              setNote(`Saved ${saved} as default voice.`);
            }}
          >
            {GEMINI_VOICES.map(v => (
              <option key={v.id} value={v.id}>
                {v.label}{v.bundled ? ' ★ Studio bundled' : ''}
              </option>
            ))}
          </Select>
          <span className="settings-field-help">
            <strong>Charon</strong> and <strong>Kore</strong> include bundled studio audio for instant offline Primer stories.
          </span>
        </label>

        <label>
          Default reading speed
          <Select
            value={String(speed)}
            onChange={e => {
              const saved = setSavedReaderSpeed(Number(e.target.value));
              setSpeed(saved);
              setNote(`Default reading speed set to ${saved}×.`);
            }}
          >
            {READER_SPEEDS.map(opt => (
              <option key={opt.value} value={String(opt.value)}>
                {opt.label}
              </option>
            ))}
          </Select>
          <span className="settings-field-help">
            Applies automatically when opening stories, lessons, or AI read-aloud.
          </span>
        </label>
      </div>

      <div className="voice-preview-row">
        <Button type="button" variant="secondary" onClick={handlePreview} disabled={loadingPreview}>
          {loadingPreview ? 'Generating preview…' : previewing ? '■ Stop voice preview' : '▶ Preview selected voice'}
        </Button>
        {note && <span className="muted text-xs" role="status">{note}</span>}
      </div>
    </Card>
  );
}
