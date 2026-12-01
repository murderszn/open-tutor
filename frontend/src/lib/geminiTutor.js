import { geminiAnswer, geminiGenerationConfig } from './geminiModels.js';

const FLASH_FALLBACK = 'gemini-3.8-flash';
export const GEMINI_BUSY_MESSAGE = 'Gemini is busy right now. Your message is still in this chat.';

function retryDelay(value) {
  if (!value) return 400;
  const seconds = Number(value);
  const milliseconds = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(milliseconds) ? Math.max(400, milliseconds) : 400;
}

function pause(milliseconds, signal) {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    function onAbort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, milliseconds);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function generateTutorReply({ apiKey, model, systemInstruction, contents, signal }) {
  async function call(modelId) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`;
    const response = await fetch(endpoint, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ systemInstruction, contents, generationConfig: geminiGenerationConfig(modelId) }),
    });
    const body = await response.json().catch(() => null);
    return { status: response.status, error: body?.error?.message, retryAfter: response.headers.get('Retry-After'), answer: geminiAnswer(body) };
  }

  let result = await call(model);
  if (result.status === 503) {
    const delay = retryDelay(result.retryAfter);
    if (delay <= 1000) {
      await pause(delay, signal);
      result = await call(model);
    }
    if (result.status === 503 && model.startsWith('gemini-4-')) {
      const fallback = await call(FLASH_FALLBACK);
      if (fallback.status === 200 && fallback.answer) {
        return { response: fallback.answer, model: FLASH_FALLBACK, requestedModel: model };
      }
    }
  }

  if (result.status === 200 && result.answer) return { response: result.answer, model };
  const busy = result.status === 503;
  const error = new Error(busy ? GEMINI_BUSY_MESSAGE : result.error || (result.status === 200
    ? 'No answer generated from Gemini. Please try again.' : `Google Gemini API error (${result.status}).`));
  error.status = result.status === 200 ? 502 : result.status;
  if (busy) error.code = 'GEMINI_BUSY';
  throw error;
}
