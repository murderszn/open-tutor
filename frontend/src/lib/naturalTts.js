import { requestSchoolTts } from './api.js';

export const GEMINI_VOICES = [
  { id: 'Charon', label: 'Charon — Warm storyteller', bundled: true },
  { id: 'Kore', label: 'Kore — Clear teacher', bundled: true },
  { id: 'Aoede', label: 'Aoede — Expressive & bright', bundled: false },
  { id: 'Puck', label: 'Puck — Upbeat & playful', bundled: false },
  { id: 'Leda', label: 'Leda — Calm & steady', bundled: false },
  { id: 'Fenrir', label: 'Fenrir — Deep & grounded', bundled: false },
];

export const DEFAULT_VOICE_ID = 'Charon';
const VOICE_STORAGE_KEY = 'opentutor.reader_voice';

export const READER_SPEEDS = [
  { value: 0.75, label: '0.75× — Slow & careful' },
  { value: 0.95, label: '0.95× — Natural story pace' },
  { value: 1.0, label: '1.0× — Standard' },
  { value: 1.15, label: '1.15× — Brisk review' },
];
export const DEFAULT_READER_SPEED = 0.95;
const SPEED_STORAGE_KEY = 'opentutor.reader_speed';
const TTS_MODELS = ['gemini-2.5-flash-preview-tts', 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview'];

const audioCache = new Map();
let manifestPromise = null;
let manifestBase = null;

export function normalizeVoiceId(value) {
  if (typeof value !== 'string') return DEFAULT_VOICE_ID;
  const trimmed = value.trim().toLowerCase();
  const found = GEMINI_VOICES.find(v => v.id.toLowerCase() === trimmed);
  return found ? found.id : DEFAULT_VOICE_ID;
}

export function getSavedReaderVoice() {
  try {
    return normalizeVoiceId(window.localStorage.getItem(VOICE_STORAGE_KEY));
  } catch {
    return DEFAULT_VOICE_ID;
  }
}

export function setSavedReaderVoice(voiceId) {
  const normalized = normalizeVoiceId(voiceId);
  try {
    window.localStorage.setItem(VOICE_STORAGE_KEY, normalized);
  } catch {
    // storage unavailable
  }
  return normalized;
}

export function normalizeReaderSpeed(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_READER_SPEED;
  let closest = DEFAULT_READER_SPEED;
  let bestDiff = Infinity;
  for (const opt of READER_SPEEDS) {
    const diff = Math.abs(opt.value - num);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = opt.value;
    }
  }
  return bestDiff <= 0.2 ? closest : DEFAULT_READER_SPEED;
}

export function getSavedReaderSpeed() {
  try {
    const raw = window.localStorage.getItem(SPEED_STORAGE_KEY);
    return raw === null ? DEFAULT_READER_SPEED : normalizeReaderSpeed(raw);
  } catch {
    return DEFAULT_READER_SPEED;
  }
}

export function setSavedReaderSpeed(rate) {
  const normalized = normalizeReaderSpeed(rate);
  try {
    window.localStorage.setItem(SPEED_STORAGE_KEY, String(normalized));
  } catch {
    // storage unavailable
  }
  return normalized;
}

export function getVoiceSampleUrl(voiceId, baseUrl = '/') {
  const normalized = normalizeVoiceId(voiceId);
  const voice = GEMINI_VOICES.find(v => v.id === normalized);
  if (!voice?.bundled) return null;
  const base = String(baseUrl || '/');
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}audio/primer/${normalized.toLowerCase()}/p1-garden-seed.mp3`;
}

export function base64ToUint8Array(base64) {
  const clean = String(base64 || '').replace(/\s+/g, '');
  if (!clean) return new Uint8Array(0);
  if (typeof atob === 'function') {
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(clean, 'base64'));
}

export function pcm16ToWavBlob(pcmBytes, sampleRate = 24000) {
  const bytes = pcmBytes instanceof Uint8Array ? pcmBytes : new Uint8Array(pcmBytes);
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = bytes.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);
  new Uint8Array(buffer, 44).set(bytes);

  return new Blob([buffer], { type: 'audio/wav' });
}

export async function loadPrimerAudioManifest(baseUrl = '/') {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  if (manifestPromise && manifestBase === normalizedBase) {
    return manifestPromise;
  }
  manifestBase = normalizedBase;
  manifestPromise = fetch(`${normalizedBase}audio/primer/manifest.json`)
    .then(res => (res.ok ? res.json() : null))
    .catch(() => null);
  return manifestPromise;
}

function getLocalGeminiKey() {
  try {
    return (window.localStorage.getItem('gemini_api_key') || import.meta.env?.VITE_GEMINI_API_KEY || '').trim();
  } catch {
    return '';
  }
}

function buildDirectSpeechPrompt(text, style = 'story') {
  if (style === 'phonics') {
    return `Speak this word and short decoding hint slowly, warmly, and clearly for a young reader. Speak ONLY the text:\n\n${text}`;
  }
  if (style === 'lesson' || style === 'document') {
    return `Read this learning material aloud clearly, warmly, and naturally at a comfortable study pace. Speak ONLY the text:\n\n${text}`;
  }
  return `Read this short learning passage aloud in a warm, natural, unhurried storytelling voice with clear pronunciation and brief pauses between sentences. Speak ONLY the text:\n\n${text}`;
}

async function callDirectGeminiTts({ apiKey, text, voice, style }) {
  const payload = JSON.stringify({
    contents: [{ parts: [{ text: buildDirectSpeechPrompt(text, style) }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice },
        },
      },
    },
  });

  for (const model of TTS_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) continue;
    const parts = json?.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find(part => part?.inlineData?.data)?.inlineData;
    if (audioPart?.data) {
      const mimeType = audioPart.mimeType || 'audio/L16;codec=pcm;rate=24000';
      const rateMatch = /rate=(\d+)/i.exec(mimeType);
      return {
        audioBase64: audioPart.data,
        mimeType,
        sampleRate: rateMatch ? Number(rateMatch[1]) : 24000,
        voice,
        model,
        source: 'direct',
      };
    }
  }
  return null;
}

function cacheSet(key, value) {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= 40) {
    const oldestKey = audioCache.keys().next().value;
    const oldest = audioCache.get(oldestKey);
    if (oldest?.url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(oldest.url);
    }
    audioCache.delete(oldestKey);
  }
  audioCache.set(key, value);
}

export async function synthesizeGeminiSpeech({ text, voice = DEFAULT_VOICE_ID, style = 'story', joinCode } = {}) {
  const cleanText = typeof text === 'string' ? text.trim().slice(0, 2500) : '';
  if (!cleanText) return null;
  const activeVoice = normalizeVoiceId(voice);
  const cacheKey = `${activeVoice}|${style}|${cleanText}`;

  const cached = audioCache.get(cacheKey);
  if (cached) return cached;

  let payload = null;
  try {
    const res = await requestSchoolTts({ text: cleanText, voice: activeVoice, style, joinCode });
    if (res?.audioBase64) {
      payload = { ...res, source: 'cloudflare' };
    }
  } catch {
    // Cloudflare proxy unavailable or unconfigured; try direct local key fallback
  }

  if (!payload) {
    const localKey = getLocalGeminiKey();
    if (localKey) {
      try {
        payload = await callDirectGeminiTts({
          apiKey: localKey,
          text: cleanText,
          voice: activeVoice,
          style,
        });
      } catch {
        payload = null;
      }
    }
  }

  if (!payload?.audioBase64) return null;

  const bytes = base64ToUint8Array(payload.audioBase64);
  const mime = String(payload.mimeType || 'audio/L16').toLowerCase();
  const blob = mime.includes('l16') || mime.includes('pcm')
    ? pcm16ToWavBlob(bytes, payload.sampleRate || 24000)
    : new Blob([bytes], { type: payload.mimeType || 'audio/mpeg' });
  const url = URL.createObjectURL(blob);
  const entry = {
    url,
    source: payload.source || 'gemini',
    voice: activeVoice,
    model: payload.model || TTS_MODELS[0],
  };
  cacheSet(cacheKey, entry);
  return entry;
}

export function pickBestBrowserVoice(voices = []) {
  if (!Array.isArray(voices) || !voices.length) return null;
  const english = voices.filter(v => /^en\b/i.test(v?.lang || ''));
  const pool = english.length ? english : voices;

  const scoreVoice = v => {
    const name = `${v?.name || ''} ${v?.voiceURI || ''}`;
    let score = 0;
    if (/^en-US$/i.test(v?.lang || '')) score += 20;
    else if (/^en-(GB|AU|CA)/i.test(v?.lang || '')) score += 12;
    if (/\b(Natural|Neural|Enhanced|Premium|Siri)\b/i.test(name)) score += 60;
    if (/\bGoogle US English\b/i.test(name)) score += 50;
    if (/\b(Samantha|Ava|Allison|Aaron|Nicky|Karen|Daniel|Moira|Tessa)\b/i.test(name)) score += 35;
    if (/\b(Compact|eSpeak)\b/i.test(name)) score -= 30;
    if (/\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred)\b/i.test(name)) {
      score -= 100;
    }
    return score;
  };

  return [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
}

export function stripMarkdownForSpeech(markdown = '', maxChars = 2200) {
  let text = String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+>\d.]+\s+/gm, '')
    .replace(/[*_~|]/g, ' ')
    .replace(/\n{2,}/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= maxChars) return text;
  const slice = text.slice(0, maxChars);
  const lastStop = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (lastStop > maxChars * 0.5) {
    return slice.slice(0, lastStop + 1).trim();
  }
  return slice.trim();
}
