import { useEffect, useRef, useState } from 'react';
import { Button, Card, Select, downloadFile } from '../AppUI.jsx';
import { useClassroom } from '../../state/Classroom.jsx';
import { RECALL_DECKS } from '../../data/recallDecks.js';

const ROUND_LENGTH = 10;
const MAX_CUSTOM_CARDS = 50;
const MIXED_DECK = {
  id: 'mixed',
  name: 'Mixed round',
  cards: RECALL_DECKS.flatMap(deck => deck.cards),
};
const BUILT_IN_DECKS = [MIXED_DECK, ...RECALL_DECKS];
const MODES = [
  { id: 'recall', name: 'Recall', description: 'Think of the answer, then flip the card.' },
  { id: 'trivia', name: 'Trivia', description: 'Pick an answer and see how you did.' },
];
const EMPTY_CARD = { question: '', answer: '', distractors: ['', '', ''] };

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function makeRound(cards, mode, deckName, review = false) {
  return {
    mode, deckName, review, index: 0, responses: [], revealed: false,
    cards: cards.map(card => ({
      ...card,
      options: mode === 'trivia' ? shuffled([card.answer, ...card.distractors]) : [],
    })),
  };
}

function readDeck(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(card =>
      typeof card?.id === 'string' &&
      typeof card.question === 'string' && card.question.trim() &&
      typeof card.answer === 'string' && card.answer.trim() &&
      Array.isArray(card.distractors) &&
      [0, 3].includes(card.distractors.length) &&
      card.distractors.every(choice => typeof choice === 'string' && choice.trim()) &&
      new Set([card.answer, ...card.distractors].map(choice => choice.trim().toLowerCase())).size === card.distractors.length + 1
    ).slice(0, MAX_CUSTOM_CARDS);
  } catch {
    return [];
  }
}

export default function RecallGame() {
  const { student } = useClassroom();
  const storageKey = `opentutor.recall.cards.v1:${student?.id || 'educator'}`;
  return <RecallWorkspace key={storageKey} storageKey={storageKey} />;
}

function RecallWorkspace({ storageKey }) {
  const [mode, setMode] = useState('recall');
  const [deckId, setDeckId] = useState('mixed');
  const [customCards, setCustomCards] = useState(() => readDeck(storageKey));
  const [draft, setDraft] = useState(EMPTY_CARD);
  const [notice, setNotice] = useState('');
  const [round, setRound] = useState(null);
  const focusTarget = useRef(null);
  const lobbyButton = useRef(null);
  const nextAction = useRef(null);

  const deck = deckId === 'custom'
    ? { name: 'My cards', cards: customCards }
    : BUILT_IN_DECKS.find(entry => entry.id === deckId);
  const eligibleCards = mode === 'trivia'
    ? deck.cards.filter(card => card.distractors.length === 3)
    : deck.cards;
  const roundLength = Math.min(ROUND_LENGTH, eligibleCards.length);
  const card = round?.cards[round.index];
  const finished = Boolean(round && !card);
  const currentResponse = round?.responses[round.index];

  useEffect(() => {
    focusTarget.current?.focus();
  }, [round?.cards, round?.index]);

  useEffect(() => {
    if (round?.revealed || currentResponse) nextAction.current?.focus({ preventScroll: true });
  }, [round?.revealed, currentResponse]);

  function startRound() {
    let cards = shuffled(eligibleCards).slice(0, roundLength);
    if (deckId === 'mixed') {
      const firstPicks = RECALL_DECKS.map(topic => shuffled(topic.cards)[0]);
      const picked = new Set(firstPicks.map(item => item.id));
      const extras = shuffled(eligibleCards.filter(item => !picked.has(item.id)));
      cards = shuffled([...firstPicks, ...extras.slice(0, roundLength - firstPicks.length)]);
    }
    setRound(makeRound(cards, mode, deck.name));
  }

  function finishCard(response) {
    setRound(current => {
      if (!current?.cards[current.index] || current.responses[current.index]) return current;
      if (current.mode === 'recall' && !current.revealed) return current;
      const responses = [...current.responses, response];
      if (current.mode === 'trivia') return { ...current, responses };
      return { ...current, responses, index: current.index + 1, revealed: false };
    });
  }

  function advanceQuiz() {
    setRound(current => current.responses[current.index]
      ? { ...current, index: current.index + 1 }
      : current);
  }

  function returnToLobby() {
    setRound(null);
    requestAnimationFrame(() => lobbyButton.current?.focus());
  }

  function addCard(event) {
    event.preventDefault();
    const question = draft.question.trim();
    const answer = draft.answer.trim();
    if (!question || !answer || customCards.length >= MAX_CUSTOM_CARDS) return;

    const distractors = draft.distractors.map(choice => choice.trim()).filter(Boolean);
    if (distractors.length && (
      distractors.length !== 3 || new Set([answer, ...distractors].map(choice => choice.toLowerCase())).size !== 4
    )) {
      setNotice('Add three different wrong answers, or leave all three blank for a recall card.');
      return;
    }
    const next = [...customCards, {
      id: crypto.randomUUID(), question, answer, distractors, category: 'My cards',
    }];
    setCustomCards(next);
    setDraft(EMPTY_CARD);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setNotice('Card added and saved on this device.');
    } catch {
      setNotice('Card added for this session. Download the deck to keep a copy.');
    }
  }

  function exportDeck() {
    const content = customCards.map(item => [
      `Question: ${item.question}`,
      `Answer: ${item.answer}`,
      ...item.distractors.map(choice => `Wrong answer: ${choice}`),
    ].join('\n')).join('\n\n');
    downloadFile('my-flashcards.txt', content);
  }

  if (!round) return (
    <Card className="recall-workspace tool-body">
      <div className="recall-mode-picker" role="group" aria-label="Game mode">
        {MODES.map(option => (
          <button
            key={option.id}
            type="button"
            className="recall-mode"
            aria-pressed={mode === option.id}
            onClick={() => setMode(option.id)}
          >
            <strong>{option.name}</strong>
            <span>{option.description}</span>
          </button>
        ))}
      </div>
      <div className="recall-setup">
        <label>Deck
          <Select value={deckId} onChange={event => { setDeckId(event.target.value); setNotice(''); }}>
            {BUILT_IN_DECKS.map(item => (
              <option key={item.id} value={item.id}>
                {item.subject ? `${item.name} · ${item.subject}` : item.name} ({item.cards.length})
              </option>
            ))}
            <option value="custom">My cards ({customCards.length})</option>
          </Select>
        </label>
        <Button ref={lobbyButton} type="button" disabled={!roundLength} onClick={startRound}>
          Start {mode === 'trivia' ? 'trivia' : 'recall'} round
        </Button>
      </div>
      <p className="muted" aria-live="polite">
        {roundLength
          ? `${roundLength} ${mode === 'trivia' ? (roundLength === 1 ? 'question' : 'questions') : (roundLength === 1 ? 'card' : 'cards')} per round. No time limit.`
          : mode === 'trivia' ? 'Add a card with three wrong answers to play trivia.' : 'Add a question and answer to start your deck.'}
      </p>
      {deckId === 'custom' && (
        <form className="recall-custom-form" onSubmit={addCard}>
          <h3>Make a card</h3>
          <div className="form-grid">
            <label>Question
              <input required maxLength={240} value={draft.question} onChange={event => setDraft({ ...draft, question: event.target.value })} />
            </label>
            <label>Answer
              <input required maxLength={500} value={draft.answer} onChange={event => setDraft({ ...draft, answer: event.target.value })} />
            </label>
          </div>
          <details className="recall-custom-options">
            <summary>Add wrong answers for trivia</summary>
            <div className="form-grid">
              {draft.distractors.map((choice, index) => (
                <label key={index}>Wrong answer {index + 1}
                  <input
                    maxLength={500}
                    value={choice}
                    onChange={event => setDraft({
                      ...draft,
                      distractors: draft.distractors.map((value, position) => position === index ? event.target.value : value),
                    })}
                  />
                </label>
              ))}
            </div>
          </details>
          <div className="button-row">
            <Button type="submit" disabled={!draft.question.trim() || !draft.answer.trim() || customCards.length >= MAX_CUSTOM_CARDS}>Add card</Button>
            <Button type="button" variant="secondary" disabled={!customCards.length} onClick={exportDeck}>Download deck</Button>
          </div>
          <p className="muted" role="status">{notice || `${customCards.length} of ${MAX_CUSTOM_CARDS} cards. Your deck stays on this device.`}</p>
        </form>
      )}
    </Card>
  );

  if (finished) return (
    <RoundSummary
      round={round}
      focusTarget={focusTarget}
      onRetry={missed => setRound(makeRound(shuffled(missed), round.mode, round.deckName, true))}
      onNewRound={startRound}
      onBack={returnToLobby}
    />
  );

  const trivia = round.mode === 'trivia';
  const correct = round.responses.filter(response => response.correct).length;
  return (
    <Card className="recall-workspace tool-body">
      <div className="recall-round-line">
        <span>{round.review ? 'Review' : trivia ? 'Trivia' : 'Recall'} · {round.deckName}</span>
        <Button type="button" variant="ghost" onClick={returnToLobby}>End round</Button>
      </div>
      <div className="recall-progress">
        <span>{trivia ? 'Question' : 'Card'} {round.index + 1} of {round.cards.length}</span>
        <span>{correct} {trivia ? 'correct' : 'remembered'}</span>
        <progress aria-label="Round progress" value={round.responses.length} max={round.cards.length} />
      </div>
      <div className="recall-question">
        <span>{card.category}</span>
        <h3 ref={focusTarget} tabIndex={-1}>{card.question}</h3>
      </div>
      {trivia ? (
        <>
          <div className="recall-answers" role="group" aria-label="Answer choices">
            {card.options.map((option, position) => {
              const isAnswer = currentResponse && option === card.answer;
              const wasChosen = currentResponse?.choice === option;
              return <button
                key={option}
                type="button"
                className="recall-option"
                data-result={isAnswer ? 'correct' : wasChosen ? 'incorrect' : undefined}
                aria-disabled={Boolean(currentResponse)}
                onClick={() => finishCard({ correct: option === card.answer, choice: option })}
              >
                <span className="recall-option-letter" aria-hidden="true">{'ABCD'[position]}</span>
                <span>{option}</span>
                {isAnswer && <small>Correct answer</small>}
                {wasChosen && !isAnswer && <small>Your answer</small>}
              </button>;
            })}
          </div>
          {currentResponse && (
            <>
              <AnswerFeedback card={card} status={currentResponse.correct ? 'Correct' : 'Keep practicing'} />
              <div className="button-row">
                <Button ref={nextAction} type="button" onClick={advanceQuiz}>
                  {round.index + 1 === round.cards.length ? 'See results' : 'Next question'}
                </Button>
              </div>
            </>
          )}
        </>
      ) : round.revealed ? (
        <>
          <AnswerFeedback card={card} status="Answer" />
          <div className="button-row">
            <Button ref={nextAction} type="button" variant="secondary" onClick={() => finishCard({ correct: false })}>Practice again</Button>
            <Button type="button" onClick={() => finishCard({ correct: true })}>I remembered</Button>
          </div>
        </>
      ) : (
        <div className="button-row">
          <Button type="button" onClick={() => setRound(current => ({ ...current, revealed: true }))}>Reveal answer</Button>
        </div>
      )}
    </Card>
  );
}

function AnswerFeedback({ card, status }) {
  return <div className="recall-feedback" role="status">
    <p><strong>{status}</strong><span> · {card.answer}</span></p>
    {card.explanation && <p>{card.explanation}</p>}
  </div>;
}

function RoundSummary({ round, focusTarget, onRetry, onNewRound, onBack }) {
  const missed = round.cards.filter((_, index) => !round.responses[index].correct);
  const correct = round.cards.length - missed.length;
  let longestStreak = 0;
  let streak = 0;
  for (const response of round.responses) {
    streak = response.correct ? streak + 1 : 0;
    longestStreak = Math.max(longestStreak, streak);
  }
  const trivia = round.mode === 'trivia';

  return <Card className="recall-workspace tool-body">
    <div className="recall-summary">
      <span>{round.deckName}</span>
      <h3 ref={focusTarget} tabIndex={-1}>{round.review ? 'Review complete' : 'Round complete'}</h3>
      <dl>
        <div><dt>{trivia ? 'Correct answers' : 'Cards remembered'}</dt><dd>{correct} / {round.cards.length}</dd></div>
        {trivia && <div><dt>Best streak</dt><dd>{longestStreak}</dd></div>}
      </dl>
    </div>
    <div className="button-row">
      {missed.length > 0 && <Button type="button" onClick={() => onRetry(missed)}>Retry {missed.length} {trivia ? (missed.length === 1 ? 'question' : 'questions') : (missed.length === 1 ? 'card' : 'cards')}</Button>}
      <Button type="button" variant={missed.length ? 'secondary' : 'primary'} onClick={onNewRound}>New round</Button>
      <Button type="button" variant="ghost" onClick={onBack}>Change deck or mode</Button>
    </div>
    {missed.length > 0 && (
      <details className="recall-missed">
        <summary>Review answers to practice</summary>
        <ol>
          {missed.map(item => <li key={item.id}>
            <strong>{item.question}</strong>
            <p>{item.answer}</p>
            {item.explanation && <p className="muted">{item.explanation}</p>}
          </li>)}
        </ol>
      </details>
    )}
  </Card>;
}
