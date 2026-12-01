#!/usr/bin/env python3
"""
Generate bundled Gemini Native TTS studio audio (Charon & Kore) for all 8 Primer passages.
Outputs compact mastered MP3s + per-sentence cue timings manifest under frontend/public/audio/primer/.
"""

import base64
import json
import math
import re
import struct
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path('/Users/jahflyx/opentutor')
ENV_PATH = ROOT / '.env'
PASSAGES_JS = ROOT / 'frontend/src/data/primerPassages.js'
AUDIO_OUT = ROOT / 'frontend/public/audio/primer'
VOICES = ['Charon', 'Kore']
MODELS = ['gemini-2.5-flash-preview-tts', 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview']


def load_gemini_key() -> str:
    if not ENV_PATH.exists():
        raise RuntimeError(f'Missing {ENV_PATH}')
    for line in ENV_PATH.read_text(encoding='utf-8').splitlines():
        if '=' in line and not line.strip().startswith('#'):
            k, v = line.split('=', 1)
            if k.strip().lower() == 'gemini_api_key':
                key = v.strip().strip('"').strip("'")
                if key:
                    return key
    raise RuntimeError('Missing gemini_api_key in .env')


def load_passages():
    res = subprocess.run(
        ['node', '-e', f"import('{PASSAGES_JS}').then(m => console.log(JSON.stringify(m.PRIMER_PASSAGES)))"],
        check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
    )
    return json.loads(res.stdout)


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', str(path)],
        check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
    )
    return float(res.stdout.strip())


def generate_gemini_tts(api_key: str, voice: str, text: str):
    prompt = (
        "Read this short children's learning passage aloud in a warm, natural, unhurried storytelling "
        "voice with clear pronunciation and brief pauses between sentences. "
        f"Speak ONLY the passage text:\n\n{text}"
    )
    payload = json.dumps({
        'contents': [{'parts': [{'text': prompt}]}],
        'generationConfig': {
            'responseModalities': ['AUDIO'],
            'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}},
        },
    }).encode('utf-8')

    last_err = None
    for model in MODELS:
        url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}'
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json'})
                with urllib.request.urlopen(req, timeout=45) as resp:
                    data = json.loads(resp.read().decode('utf-8'))
                parts = data['candidates'][0]['content']['parts']
                audio_part = next((p['inlineData'] for p in parts if 'inlineData' in p), None)
                if not audio_part or not audio_part.get('data'):
                    raise RuntimeError(f'Empty audio payload from {model}')
                mime = audio_part.get('mimeType', 'audio/L16;codec=pcm;rate=24000')
                rate_match = re.search(r'rate=(\d+)', mime)
                sample_rate = int(rate_match.group(1)) if rate_match else 24000
                return base64.b64decode(audio_part['data']), sample_rate, model
            except urllib.error.HTTPError as exc:
                last_err = f'{model} HTTP {exc.code}'
                if exc.code in (429, 500, 502, 503, 504):
                    time.sleep(2.5 * (attempt + 1))
                    continue
                break
            except Exception as exc:
                last_err = f'{model}: {exc}'
                time.sleep(2.0)
    raise RuntimeError(f'All Gemini TTS models failed for voice={voice}: {last_err}')


def decode_mp3_to_pcm_samples(mp3_path: Path, sample_rate: int = 16000):
    res = subprocess.run(
        ['ffmpeg', '-y', '-i', str(mp3_path), '-ac', '1', '-ar', str(sample_rate), '-f', 's16le', '-'],
        check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
    )
    raw = res.stdout
    count = len(raw) // 2
    return struct.unpack(f'<{count}h', raw[:count * 2]), sample_rate


def compute_sentence_cues(mp3_path: Path, sentences):
    duration = probe_duration(mp3_path)
    n_sent = len(sentences)
    if n_sent <= 1:
        return duration, [{'start': 0.0, 'end': round(duration, 3)}]

    samples, sr = decode_mp3_to_pcm_samples(mp3_path, 16000)
    win = int(sr * 0.02)  # 20ms
    rms = []
    for i in range(0, len(samples) - win, win):
        chunk = samples[i:i + win]
        mean_sq = sum(s * s for s in chunk) / len(chunk)
        db = 10 * math.log10(max(mean_sq, 1e-9) / (32768.0 ** 2))
        rms.append((i / sr, (i + win) / sr, db))

    # Find quiet pauses >= 0.18s below -36 dB inside [0.25s, duration - 0.25s]
    pauses = []
    in_q = False
    q_start = 0.0
    for s, e, db in rms:
        if db < -36.0 and not in_q:
            in_q = True
            q_start = s
        elif db >= -36.0 and in_q:
            in_q = False
            if s - q_start >= 0.18 and q_start > 0.25 and s < duration - 0.25:
                pauses.append((q_start, s, s - q_start, (q_start + s) / 2.0))

    # Proportional expected boundaries by sentence character length
    lengths = [max(1, len(sent)) for sent in sentences]
    total_chars = sum(lengths)
    expected_splits = []
    acc = 0
    for ln in lengths[:-1]:
        acc += ln
        expected_splits.append((acc / total_chars) * duration)

    # Match each expected split to the closest distinct pause within +/- 1.8s
    chosen_splits = []
    used = set()
    for target in expected_splits:
        best_idx = None
        best_score = 999.0
        for idx, (_, _, dur_p, mid) in enumerate(pauses):
            if idx in used:
                continue
            dist = abs(mid - target)
            if dist <= 1.8:
                # prefer close to proportional split and longer natural pause
                score = dist - min(dur_p, 0.6) * 0.5
                if score < best_score:
                    best_score = score
                    best_idx = idx
        if best_idx is not None:
            used.add(best_idx)
            chosen_splits.append(pauses[best_idx][3])
        else:
            chosen_splits.append(target)

    # Ensure strictly increasing splits
    chosen_splits.sort()
    for i in range(1, len(chosen_splits)):
        if chosen_splits[i] <= chosen_splits[i - 1] + 0.2:
            chosen_splits = expected_splits
            break

    cues = []
    prev = 0.0
    for split in chosen_splits:
        cues.append({'start': round(prev, 3), 'end': round(split, 3)})
        prev = split
    cues.append({'start': round(prev, 3), 'end': round(duration, 3)})
    return round(duration, 3), cues


def main():
    api_key = load_gemini_key()
    passages = load_passages()
    AUDIO_OUT.mkdir(parents=True, exist_ok=True)
    manifest = {'voices': VOICES, 'passages': {}}

    total_bytes = 0
    req_count = 0
    for p in passages:
        pid = p['id']
        full_text = ' '.join(p['sentences'])
        manifest['passages'][pid] = {}

        for voice in VOICES:
            vdir = AUDIO_OUT / voice.lower()
            vdir.mkdir(parents=True, exist_ok=True)
            mp3_path = vdir / f'{pid}.mp3'
            pcm_path = vdir / f'{pid}.pcm'

            if mp3_path.exists() and mp3_path.stat().st_size > 10000:
                print(f'Cached {voice}/{pid}.mp3 ({mp3_path.stat().st_size} bytes)')
            else:
                if req_count > 0:
                    time.sleep(1.8)
                pcm_bytes, sr, model_used = generate_gemini_tts(api_key, voice, full_text)
                req_count += 1
                pcm_path.write_bytes(pcm_bytes)
                subprocess.run([
                    'ffmpeg', '-y',
                    '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', str(pcm_path),
                    '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=60,loudnorm=I=-16:TP=-1.5:LRA=11',
                    '-c:a', 'libmp3lame', '-b:a', '64k', '-ar', '24000', '-ac', '1',
                    str(mp3_path),
                ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
                pcm_path.unlink(missing_ok=True)
                print(f'Generated {voice}/{pid}.mp3 via {model_used} ({mp3_path.stat().st_size} bytes)')

            total_bytes += mp3_path.stat().st_size
            dur, cues = compute_sentence_cues(mp3_path, p['sentences'])
            assert len(cues) == len(p['sentences']), f'Cue mismatch for {pid}/{voice}'
            manifest['passages'][pid][voice] = {
                'file': f'audio/primer/{voice.lower()}/{pid}.mp3',
                'duration': dur,
                'cues': cues,
            }

    manifest_path = AUDIO_OUT / 'manifest.json'
    manifest_path.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    print(f'Done! {len(passages) * len(VOICES)} MP3s ({total_bytes / 1024:.1f} KB total) + {manifest_path}')


if __name__ == '__main__':
    main()
