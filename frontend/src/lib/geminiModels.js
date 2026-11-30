export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
const LEGACY_DEFAULT = 'gemini-3.8-flash';

export const GEMINI_MODELS = [
  { id: DEFAULT_GEMINI_MODEL, label: 'Gemini 4 Hydrogen' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon' },
  { id: 'gemini-4-argon', label: 'Gemini 4 Argon' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon' },
  { id: LEGACY_DEFAULT, label: 'Gemini 3.8 Flash' },
];

export function normalizeGeminiModel(value) {
  if (typeof value !== 'string') return DEFAULT_GEMINI_MODEL;
  const model = value.trim();
  return model === 'gemini-4.0-argon' ? 'gemini-4-argon' : model || DEFAULT_GEMINI_MODEL;
}

export function schoolGeminiModel(config) {
  const model = normalizeGeminiModel(config.model);
  if (model === LEGACY_DEFAULT && !config.modelSelected) return DEFAULT_GEMINI_MODEL;
  return model;
}

export function geminiGenerationConfig(model) {
  if (model.startsWith('gemini-4-')) {
    // The budget includes thinking tokens as well as the visible reply.
    return { thinkingConfig: { thinkingLevel: 'low' }, maxOutputTokens: 16384 };
  }
  return { temperature: 0.7, maxOutputTokens: 1000 };
}

export function geminiAnswer(result) {
  return result?.candidates?.[0]?.content?.parts
    ?.filter(part => !part.thought && typeof part.text === 'string')
    .map(part => part.text)
    .join('') || '';
}
