function adultLedOralQuiz(markdown) {
  return /\bfor the guiding adult to administer orally\b/i.test(markdown.slice(0, 750));
}

/** Hide an explicitly labeled answer section, leaving ordinary worked examples intact. */
export function stripAssignmentQuizAnswers(markdown) {
  if (typeof markdown !== 'string') return '';
  if (adultLedOralQuiz(markdown) && parseAssignmentQuiz(markdown).length) {
    return 'Work through the questions below with your educator. They can read them aloud and record your answers with you.';
  }
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  let hiding = false;
  let level = 0;
  return lines.filter(line => {
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    const boldKey = /^\s*\*\*(?:answer\s*key|answers|scoring\s*key)\s*:?[\*]{2}\s*$/i.test(line);
    if (heading && /^(?:[^\p{L}\p{N}]*)(?:answer\s*key|answers|scoring\s*key)\b/iu.test(heading[2])) {
      hiding = true; level = heading[1].length; return false;
    }
    if (boldKey) { hiding = true; level = 7; return false; }
    if (hiding && heading && heading[1].length <= level) hiding = false;
    return !hiding;
  }).join('\n');
}

/** Extract authored questions conservatively; never infer a correct answer. */
export function parseAssignmentQuiz(markdown, { assumeQuiz = false } = {}) {
  if (typeof markdown !== 'string' || !markdown.trim()) return [];
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const title = lines.find(line => /^#\s+/.test(line)) || '';
  const isQuiz = (assumeQuiz || /\b(quiz|assessment|test)\b/i.test(title)) && !/answer|teacher|review notes/i.test(title);
  const isPractice = /\bpractice\b/i.test(title);
  const keys = new Map();
  let inKey = false;
  for (const line of lines) {
    if (/^#{1,6}\s+.*\b(answer\s*key|answers|scoring\s*key)\b/i.test(line) || /^\s*\*\*(?:answer\s*key|answers|scoring\s*key)\s*:?[\*]{2}\s*$/i.test(line)) { inKey = true; continue; }
    if (/^#{1,6}\s+/.test(line)) inKey = false;
    if (!inKey) continue;
    // Only an isolated number-letter pair is safe; reject prose, ranges and tables.
    const m = line.match(/^\s*(?:[-*]\s*)?(?:\*\*)?((?:Q(?:uestion)?\s*)?\d+|[A-Z]\d+)[.)](?:\*\*)?\s*(?:\*\*)?([A-D])(?:\*\*)?\s*(?:[.)]|[—–:-]\s*.+)?\s*$/i);
    if (m) {
      const n = m[1].replace(/^(?:Q(?:uestion)?\s*)/i, '').toUpperCase(), value = m[2].toUpperCase();
      if (keys.has(n)) keys.set(n, null);
      else keys.set(n, value);
    }
  }
  const results = [];
  let active = isQuiz, blocked = false, inFence = false, current = null, taskHeading = false, passageLevel = 0;
  const flush = () => {
    if (!current) return;
    let body = current.lines.join(' ').replace(/\s+/g, ' ').trim();
    if (current.oral) body = body.replace(/\s*\([^)]*\)/g, '').trim();
    current = null;
    if (!body) return;
    // A-D markers must form a complete, ordered set and be separated from text.
    const markers = [...body.matchAll(/(?:^|\s)(?:[-*]\s+)?(?:\*\*)?(?:\(([a-dA-D])\)|([a-dA-D])[.)])(?:\*\*)?\s+/g)];
    const labels = markers.map(m => (m[1] || m[2]).toUpperCase()).join('');
    const lead = markers.length ? body.slice(0, markers[0].index) : body;
    const multipart = /\b(?:compare|match|matching|order|sequence|each|for each|choose all|select all|all that apply|which (?:two|three)|put .+ in order)\b/i.test(lead);
    const lowercaseOptions = markers.some(m => (m[1] || m[2]) === (m[1] || m[2]).toLowerCase());
    const explicitChoice = /\b(?:which (?:one|of (?:the )?following)|choose one|select one|best (?:explained|described|answer|choice|represents|illustrates)|multiple.choice)\b/i.test(lead);
    if (!multipart && (!lowercaseOptions || explicitChoice) && markers.length >= 2 && markers.length <= 4 && labels === 'ABCD'.slice(0, markers.length)) {
      const first = markers[0].index;
      const prompt = body.slice(0, first).trim();
      const choices = markers.map((m, i) => body.slice(m.index + m[0].length, markers[i + 1]?.index ?? body.length).trim());
      const answer = keys.get(currentNumber);
      if (prompt && choices.every(Boolean)) {
        const question = { prompt, choices };
        if (answer && answer.charCodeAt(0) - 65 < choices.length) question.correctIndex = answer.charCodeAt(0) - 65;
        results.push(question);
      } else if (prompt) results.push({ prompt: body });
    } else results.push({ prompt: body });
  };
  let currentNumber = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) { flush(); inFence = !inFence; continue; }
    if (inFence) continue;
    const heading = line.match(/^(#{1,6})\s+(.+)/);
    if (heading) {
      flush();
      const h = heading[2];
      const headingLevel = heading[1].length;
      if (headingLevel === 1) continue;
      const oralQuestion = h.match(/^Q(?:uestion)?\s*(\d+)\b/i);
      if (oralQuestion && isQuiz) {
        blocked = false; active = true; passageLevel = 0; taskHeading = false;
        currentNumber = oralQuestion[1]; current = { lines: [], oral: adultLedOralQuiz(markdown) };
        continue;
      }
      if (passageLevel && headingLevel <= passageLevel) passageLevel = 0;
      blocked = /\b(answer(?:s|\s*key)?|scoring|teacher|misconception|support|extension|review notes|safety|rubric|worked example|materials|objective|prerequisite)\b/i.test(h);
      const questionHeading = /\b(items|questions|independent practice|guided practice|exit check|practice questions|assessment|task\s*\d+)\b/i.test(h);
      const passageHeading = /\b(passage|reading|story|source|text)\b/i.test(h) && !questionHeading;
      if (passageHeading) passageLevel = headingLevel;
      if (questionHeading) passageLevel = 0;
      active = !blocked && !passageLevel && (isQuiz || isPractice || questionHeading);
      taskHeading = !blocked && /\b(?:task|directions|prompt|application|exit check)\b/i.test(h);
      continue;
    }
    if (/^\s*\*\*(?:answer\s*key|answers|scoring\s*key)\s*:?[\*]{2}\s*$/i.test(line)) { flush(); blocked = true; continue; }
    if (blocked) continue;
    // Bold question labels may contain a standards tag, e.g. **1. (RL.6.2)**.
    const bold = line.match(/^\s*\*\*((?:Q(?:uestion)?\s*)?\d+|[A-Z]\d+)[.):](?:\s*\([^*]*\))?\*\*\s*(.+)$/i);
    const plain = line.match(/^\s{0,3}((?:Q(?:uestion)?\s*)?\d+|[A-Z]\d+)[.):]\s+(.+)$/i);
    const match = active && (bold || plain);
    if (match) {
      flush();
      currentNumber = match[1].replace(/^(?:Q(?:uestion)?\s*)/i, '').toUpperCase();
      current = { lines: [match[2]] };
      continue;
    }
    if (!current && taskHeading && !/^\s*answer\s+(?:all|each|the following|these questions)/i.test(line) && /^\s*(?:\*\*)?(?:write|explain|describe|compare|analy[sz]e|answer|identify|summari[sz]e|justify|argue|cite|construct|calculate|determine|draw|list|name|state)\b/i.test(line)) {
      currentNumber = null; current = { lines: [line.trim()] }; taskHeading = false; continue;
    }
    if (!current) continue;
    if (!line.trim()) {
      if (current.oral && current.lines.length === 0) continue;
      const next = lines.slice(i + 1).find(l => l.trim());
      if (next && /^\s*(?:[-*]\s+)?(?:\*\*)?(?:\([a-dA-D]\)|[a-dA-D][.)])(?:\*\*)?\s+/.test(next)) continue;
      flush(); continue;
    }
    if (/^\s*(?:---+|\*\*\s*(?:total|answer|teacher|scoring)\b|\[(?:teacher|answer))/i.test(line)) { flush(); continue; }
    // Preserve wrapped lines and option lines, but not unrelated bullet lists.
    if (/^\s*[-*]\s+/.test(line) && !/^\s*[-*]\s+(?:\*\*)?(?:\([a-dA-D]\)|[a-dA-D][.)])/.test(line)) { current.lines.push(line.trim()); continue; }
    current.lines.push(line.trim());
  }
  flush();
  return results;
}
