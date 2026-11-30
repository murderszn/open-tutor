import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useClassroom } from '../../state/Classroom.jsx';
import { PRIMER_PASSAGES } from '../../data/primerPassages.js';
import {
  bandForLevel,
  computeNextReadingLevel,
  computeWordAccuracy,
  defaultLevelForGrade,
  scoreComprehension,
  selectRecommendedPassage,
} from '../../lib/primerEngine.js';
import { runAgents } from '../../lib/agentRunner.js';
import { newId } from '../../state/model.js';
import { Button, Card, LearnerSelect, NeedsLearner, PageHeader, Stat } from '../../components/AppUI.jsx';

export default function Primer() {
  const { data, student, dispatch } = useClassroom();
  const profile = useMemo(() => {
    if (!student) return null;
    const saved = data.readingProfiles?.[student.id];
    if (saved) return saved;
    const baseLevel = defaultLevelForGrade(student.grade);
    return {
      ...bandForLevel(baseLevel),
      masteredSkills: [],
      focusSkills: [],
      sessions: [],
    };
  }, [data.readingProfiles, student]);

  const recommended = useMemo(() => selectRecommendedPassage(profile, PRIMER_PASSAGES), [profile]);
  const [selectedId, setSelectedId] = useState(recommended?.id || PRIMER_PASSAGES[0].id);

  useEffect(() => {
    if (recommended?.id) {
      setSelectedId(recommended.id);
    }
  }, [student?.id]);

  const passage = PRIMER_PASSAGES.find(p => p.id === selectedId) || recommended || PRIMER_PASSAGES[0];
  const fullPassageText = passage.sentences.join(' ');

  // Read-aloud synthesis state
  const [speakingIndex, setSpeakingIndex] = useState(-1);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [readAloudUsed, setReadAloudUsed] = useState(false);
  const [activeWordCard, setActiveWordCard] = useState(null);

  // Voice Recognition / Self-check state
  const speechSupported = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [listening, setListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [manualTrickyWords, setManualTrickyWords] = useState([]);
  const [startedAt, setStartedAt] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const recognitionRef = useRef(null);

  // Comprehension & retell
  const [answers, setAnswers] = useState({});
  const [retellText, setRetellText] = useState('');
  const [dictatingRetell, setDictatingRetell] = useState(false);

  // Coach & session result
  const [coaching, setCoaching] = useState(false);
  const [coachResponse, setCoachResponse] = useState(null);
  const [savedOutcome, setSavedOutcome] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  // Reset per-passage state when changing story
  useEffect(() => {
    stopSpeaking();
    stopListening();
    setActiveWordCard(null);
    setSpokenTranscript('');
    setManualTrickyWords([]);
    setStartedAt(null);
    setElapsedSec(0);
    setAnswers({});
    setRetellText('');
    setCoachResponse(null);
    setSavedOutcome(null);
    setStatusMessage('');
  }, [passage.id, student?.id]);

  useEffect(() => () => {
    stopSpeaking();
    stopListening();
  }, []);

  function stopSpeaking() {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeakingIndex(-1);
  }

  function speakText(text, rate = speechRate, onEnd) {
    if (!ttsSupported || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = rate;
    utter.pitch = 1.02;
    if (onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
  }

  function playFullStory() {
    if (!ttsSupported) return;
    stopSpeaking();
    setReadAloudUsed(true);
    let idx = 0;
    const nextSentence = () => {
      if (idx >= passage.sentences.length) {
        setSpeakingIndex(-1);
        return;
      }
      setSpeakingIndex(idx);
      const sentence = passage.sentences[idx];
      idx += 1;
      const utter = new SpeechSynthesisUtterance(sentence);
      utter.rate = speechRate;
      utter.pitch = 1.02;
      utter.onend = nextSentence;
      window.speechSynthesis.speak(utter);
    };
    nextSentence();
  }

  function inspectTargetWord(wordObj) {
    setActiveWordCard(wordObj);
    setReadAloudUsed(true);
    speakText(`${wordObj.word}. ${wordObj.tip}`, 0.85);
  }

  function startListening(target = 'passage') {
    if (!speechSupported) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    stopListening();
    const rec = new Recognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    recognitionRef.current = rec;

    if (target === 'passage') {
      setListening(true);
      setStartedAt(prev => prev || Date.now());
    } else {
      setDictatingRetell(true);
    }

    rec.onresult = event => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += `${event.results[i][0].transcript} `;
      }
      if (target === 'passage') {
        setSpokenTranscript(combined.trim());
        if (startedAt) setElapsedSec(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      } else {
        setRetellText(combined.trim());
      }
    };
    rec.onerror = () => {
      setListening(false);
      setDictatingRetell(false);
    };
    rec.onend = () => {
      setListening(false);
      setDictatingRetell(false);
    };
    rec.start();
  }

  function stopListening() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (startedAt) {
      setElapsedSec(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
    }
    setListening(false);
    setDictatingRetell(false);
  }

  function toggleTrickyWord(rawWord) {
    const clean = rawWord.toLowerCase().replace(/[^a-z']/g, '');
    if (!clean) return;
    setManualTrickyWords(prev =>
      prev.includes(clean) ? prev.filter(w => w !== clean) : [...prev, clean]
    );
  }

  const wordStats = useMemo(
    () => computeWordAccuracy(fullPassageText, spokenTranscript, manualTrickyWords),
    [fullPassageText, spokenTranscript, manualTrickyWords]
  );

  const comprehensionStats = useMemo(
    () => scoreComprehension(passage, answers, retellText),
    [passage, answers, retellText]
  );

  const wpm = useMemo(() => {
    const wordsSpoken = spokenTranscript.trim() ? spokenTranscript.trim().split(/\s+/).length : 0;
    if (!wordsSpoken || elapsedSec < 3) return null;
    return Math.min(260, Math.round((wordsSpoken / elapsedSec) * 60));
  }, [spokenTranscript, elapsedSec]);

  async function askPrimerCoach() {
    setCoaching(true);
    try {
      const struggled = wordStats.struggledWords.length ? wordStats.struggledWords.join(', ') : 'none marked yet';
      const res = await runAgents({
        mode: 'single',
        agentId: 'primer-coach',
        grade: student?.grade || '1',
        subject: 'Language Arts',
        taskTitle: `The Primer: ${passage.title} (Level ${passage.level})`,
        learnerContext: {
          nickname: student?.nickname,
          grade: student?.grade,
          pacing: student?.pacing,
          readingProfile: profile,
        },
        prompt: `Learner just read "${passage.title}" (${passage.phonicsLabel}). Word accuracy: ${wordStats.accuracy}%. Comprehension: ${comprehensionStats.score}%. Struggled words: ${struggled}. Retell attempt: "${retellText || '(not yet entered)'}". Give warm phonics coaching on missed words and one guiding Socratic question.`,
        joinCode: data?.settings?.school?.joinCode,
      });
      setCoachResponse(res);
    } finally {
      setCoaching(false);
    }
  }

  function saveReadingSession() {
    if (!student) return;
    const outcome = computeNextReadingLevel(profile.level, wordStats.accuracy, comprehensionStats.score);
    const masteredSkills = wordStats.accuracy >= 85 && comprehensionStats.score >= 75 ? [passage.phonicsLabel] : [];
    const focusSkills = wordStats.accuracy < 85 || comprehensionStats.score < 75 ? [passage.phonicsLabel] : [];

    const session = {
      id: newId(),
      at: new Date().toISOString(),
      passageId: passage.id,
      passageTitle: passage.title,
      band: profile.level,
      accuracy: wordStats.accuracy,
      comprehension: comprehensionStats.score,
      ...(wpm !== null ? { wpm } : {}),
      readAloudUsed,
      ...(retellText.trim() ? { spokenResponse: retellText.trim().slice(0, 500) } : {}),
      struggledWords: wordStats.struggledWords,
      levelDelta: outcome.levelDelta,
    };

    const ok = dispatch({
      type: 'record-primer-session',
      studentId: student.id,
      nextLevel: outcome.nextLevel,
      bandLabel: outcome.bandLabel,
      lexileBand: outcome.lexileBand,
      masteredSkills,
      focusSkills,
      session,
    });

    if (ok) {
      setSavedOutcome(outcome);
      setStatusMessage(`Saved session! Reading level updated from ${outcome.previousLevel} to ${outcome.nextLevel} (${outcome.bandLabel}).`);
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="The Primer / Adaptive Voice Reading"
        title={student ? `Read & level up, ${student.nickname}.` : 'The Primer — Adaptive AI Reading Studio'}
        description="Interactive leveled stories with sentence-by-sentence voice read-aloud, tappable phonics cards, speech fluency checks, and parent-visible reading growth."
        actions={<LearnerSelect />}
      />

      {!student ? <NeedsLearner /> : (
        <>
          <div className="stats-grid">
            <Stat
              label="Current reading level"
              value={`Gr ${profile.level}`}
              detail={`${profile.bandLabel} · ${profile.lexileBand}`}
            />
            <Stat
              label="Primer sessions"
              value={profile.sessions?.length || 0}
              detail={profile.sessions?.length ? `Last accuracy ${profile.sessions[profile.sessions.length - 1].accuracy}%` : 'Ready for baseline check'}
            />
            <Stat
              label="Mastered skills"
              value={profile.masteredSkills?.length || 0}
              detail={profile.masteredSkills?.slice(-2).join(', ') || 'Complete a passage to earn skills'}
            />
            <Stat
              label="Live word accuracy"
              value={`${wordStats.accuracy}%`}
              detail={`${wordStats.matchedCount}/${wordStats.totalWords} words · Comp ${comprehensionStats.score}%`}
            />
          </div>

          <Card as="section" className="page-stack">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">Passage Selector · Adaptive Match</span>
                <h2>{passage.title}</h2>
                <p className="muted">
                  Level {passage.level} ({passage.gradeLabel} · {passage.lexileBand}) · Focus: <strong>{passage.phonicsLabel}</strong>
                </p>
              </div>
              <label className="inline-field">
                Choose passage
                <select value={passage.id} onChange={e => setSelectedId(e.target.value)} aria-label="Choose reading passage">
                  {PRIMER_PASSAGES.map(p => (
                    <option key={p.id} value={p.id}>
                      Lv {p.level} · {p.title}{p.id === recommended?.id ? ' ★ Recommended' : ''}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Read-aloud controls */}
            <div className="button-row">
              {ttsSupported && (
                <>
                  <Button type="button" variant="primary" onClick={playFullStory}>
                    🔊 Read Story to Me
                  </Button>
                  <Button type="button" variant="secondary" onClick={stopSpeaking} disabled={speakingIndex < 0}>
                    Stop Audio
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setSpeechRate(r => (r === 0.95 ? 0.75 : 0.95))}
                  >
                    Speed: {speechRate < 0.9 ? 'Slow (0.75x)' : 'Natural (0.95x)'}
                  </Button>
                </>
              )}
              {speechSupported ? (
                listening ? (
                  <Button type="button" variant="dark" onClick={stopListening}>
                    ⏹ Stop Listening ({elapsedSec}s)
                  </Button>
                ) : (
                  <Button type="button" variant="secondary" onClick={() => startListening('passage')}>
                    🎙️ Read Aloud to Primer
                  </Button>
                )
              ) : (
                <span className="text-xs text-ink/70">
                  Tip: Tap any tricky word below to hear its phonics breakdown or mark it for practice.
                </span>
              )}
            </div>

            {/* Interactive reading surface */}
            <div
              className="p-6 border border-[#d6dce5] bg-[#f8fafc] space-y-4"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)', lineHeight: 1.65 }}
            >
              {passage.sentences.map((sentence, idx) => (
                <p
                  key={idx}
                  className={speakingIndex === idx ? 'bg-[#b2f522]/45 px-2 py-1 rounded transition-colors' : 'px-2 py-1'}
                >
                  {sentence.split(' ').map((word, wIdx) => {
                    const clean = word.toLowerCase().replace(/[^a-z']/g, '');
                    const isTricky = manualTrickyWords.includes(clean);
                    return (
                      <button
                        key={`${idx}-${wIdx}`}
                        type="button"
                        onClick={() => toggleTrickyWord(word)}
                        title="Tap to mark or unmark as a word to practice"
                        className={`inline mr-2 px-0.5 rounded cursor-pointer border-0 bg-transparent text-left hover:bg-[#b2f522]/40 ${
                          isTricky ? 'underline decoration-[#2146e0] decoration-2 bg-[#fef08a]' : ''
                        }`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>

            {/* Tappable Phonics Cards */}
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-ink/70 mb-2">
                Sound-out &amp; Phonics Spotlight (tap any word to hear &amp; decode)
              </p>
              <div className="flex flex-wrap gap-2">
                {passage.targetWords.map(w => (
                  <button
                    key={w.word}
                    type="button"
                    onClick={() => inspectTargetWord(w)}
                    className={`filter-chip${activeWordCard?.word === w.word ? ' active' : ''}`}
                  >
                    🔤 {w.word}
                  </button>
                ))}
              </div>
              {activeWordCard && (
                <div className="notice mt-3">
                  <strong>{activeWordCard.word}</strong> ({activeWordCard.syllables}) — <code>{activeWordCard.tip}</code> · {activeWordCard.meaning}
                </div>
              )}
            </div>

            {/* Spoken / Self-check transcript */}
            <div className="form-grid">
              <label>
                Read-Aloud Transcript (auto-fills from mic, or type/paste what you read)
                <textarea
                  rows="3"
                  value={spokenTranscript}
                  onChange={e => setSpokenTranscript(e.target.value)}
                  placeholder="Click 'Read Aloud to Primer' to capture your voice, or leave blank and tap any tricky words above."
                />
              </label>
              <div className="p-4 border border-[#d6dce5] bg-white space-y-1 text-sm">
                <strong>Fluency Snapshot</strong>
                <p className="muted">Word accuracy: <strong>{wordStats.accuracy}%</strong></p>
                {wpm !== null && <p className="muted">Pace: <strong>{wpm} WPM</strong></p>}
                <p className="muted">
                  Practice words: {wordStats.struggledWords.length ? wordStats.struggledWords.join(', ') : 'None flagged yet ✓'}
                </p>
              </div>
            </div>
          </Card>

          {/* Comprehension & Retell */}
          <Card as="section" className="page-stack">
            <div className="panel-heading">
              <div>
                <h2>Comprehension &amp; Retell Check</h2>
                <p className="muted">Check understanding before leveling up.</p>
              </div>
              <Button type="button" variant="secondary" onClick={askPrimerCoach} disabled={coaching}>
                {coaching ? 'Coaching…' : '✨ Ask Primer Coach'}
              </Button>
            </div>

            {passage.comprehensionChecks.map((q, qIdx) => (
              <div key={q.id} className="p-4 border border-[#d6dce5] bg-white space-y-2">
                <p className="font-semibold">{qIdx + 1}. {q.prompt}</p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                        className={`filter-chip${selected ? ' active' : ''}`}
                        aria-pressed={selected}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answers[q.id] !== undefined && (
                  <p className="text-xs text-ink/75">
                    {answers[q.id] === q.answerIndex ? '✓ ' : '💡 '}
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}

            <div className="page-stack">
              <div className="panel-heading">
                <label className="font-semibold">3. {passage.retellPrompt.prompt}</label>
                {speechSupported && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => (dictatingRetell ? stopListening() : startListening('retell'))}
                  >
                    {dictatingRetell ? '⏹ Stop Mic' : '🎙️ Speak Retell'}
                  </Button>
                )}
              </div>
              <textarea
                rows="3"
                value={retellText}
                onChange={e => setRetellText(e.target.value)}
                placeholder={passage.retellPrompt.hint}
              />
            </div>

            {coachResponse && (
              <div className="notice page-stack">
                <div className="panel-heading">
                  <strong>Primer Coach Feedback</strong>
                  <span className="text-xs font-mono">
                    {coachResponse.isSimulated ? 'Sandbox Preview' : coachResponse.model}
                  </span>
                </div>
                <div className="document-content prose prose-sm max-w-none">
                  <Markdown remarkPlugins={[remarkGfm]}>{coachResponse.finalOutput}</Markdown>
                </div>
              </div>
            )}

            <div className="button-row">
              <Button type="button" variant="primary" onClick={saveReadingSession}>
                Save Session &amp; Update Reading Level →
              </Button>
              <Link className="ui-button btn-outline" to="/parent/reports">
                View Parent Mastery Report
              </Link>
            </div>

            {statusMessage && (
              <div className="notice success page-stack" role="status">
                <strong>{statusMessage}</strong>
                {savedOutcome && <p>{savedOutcome.recommendation}</p>}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
