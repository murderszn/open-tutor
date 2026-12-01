import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { signJwt } from '../functions/lib/auth.js';
import { onRequestPost as ttsEndpoint } from '../functions/api/tts.js';

describe('Cloudflare Natural Voice TTS Endpoint (/api/tts)', () => {
  const secret = 'cf_tts_test_secret_789';
  const educatorId = 'acc_tts_educator_1';

  function createMockDb(classroom) {
    return {
      prepare() {
        return {
          bind() {
            return {
              async first() {
                return classroom;
              },
            };
          },
        };
      },
    };
  }

  test('rejects empty text and unauthenticated requests without join code or env key', async () => {
    const emptyReq = new Request('https://open-tutor.pages.dev/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '   ', voice: 'Charon' }),
    });
    const emptyRes = await ttsEndpoint({ request: emptyReq, env: { JWT_SECRET: secret, GEMINI_API_KEY: 'k' } });
    assert.equal(emptyRes.status, 400);

    const unauthReq = new Request('https://open-tutor.pages.dev/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello world', voice: 'Charon' }),
    });
    const unauthRes = await ttsEndpoint({ request: unauthReq, env: { JWT_SECRET: secret } });
    assert.equal(unauthRes.status, 401);
  });

  test('returns needsConfig when classroom has no Gemini key configured', async () => {
    const req = new Request('https://open-tutor.pages.dev/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Classroom-Code': 'OT-TTS1' },
      body: JSON.stringify({ text: 'Sam has a red mat.', voice: 'Kore' }),
    });
    const res = await ttsEndpoint({
      request: req,
      env: { DB: createMockDb({ id: 'cls_1', ai_config_json: '{}' }), JWT_SECRET: secret },
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.needsConfig, true);
  });

  test('calls Gemini Native TTS with prebuiltVoiceConfig and returns PCM base64 payload', async t => {
    const token = await signJwt({ userId: educatorId, role: 'educator' }, secret);
    const env = {
      DB: createMockDb({ id: 'cls_1', owner_id: educatorId, ai_config_json: JSON.stringify({ apiKey: 'school-tts-key' }) }),
      JWT_SECRET: secret,
    };

    const sampleBase64 = Buffer.from([1, 2, 3, 4]).toString('base64');
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({
      candidates: [{
        content: {
          parts: [{
            inlineData: {
              mimeType: 'audio/L16;codec=pcm;rate=24000',
              data: sampleBase64,
            },
          }],
        },
      }],
    }));

    const req = new Request('https://open-tutor.pages.dev/api/tts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: 'A fat cat ran to the mat.', voice: 'Charon', style: 'story' }),
    });

    const res = await ttsEndpoint({ request: req, env });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.audioBase64, sampleBase64);
    assert.equal(body.sampleRate, 24000);
    assert.equal(body.voice, 'Charon');
    assert.equal(body.schoolManaged, true);

    const [url, options] = fetchMock.mock.calls[0].arguments;
    assert.equal(new URL(url).pathname, '/v1beta/models/gemini-2.5-flash-preview-tts:generateContent');
    assert.equal(new URL(url).searchParams.get('key'), 'school-tts-key');
    const sent = JSON.parse(options.body);
    assert.deepEqual(sent.generationConfig.responseModalities, ['AUDIO']);
    assert.equal(sent.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, 'Charon');
  });
});
