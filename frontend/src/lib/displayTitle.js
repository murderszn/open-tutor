const EMOJI_SEQUENCE_RE = /(?:[0-9#*]\uFE0F?\u20E3|[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\u{E0020}-\u{E007F}\uFE0E\uFE0F\u200D]+)/gu;

/**
 * Remove decorative Unicode pictographic emojis and variation/joiner codepoints
 * from assignment, task, and resource titles while preserving clean typography.
 */
export function stripTitleEmojis(value) {
  const cleaned = String(value ?? '')
    .replace(EMOJI_SEQUENCE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[·•\-–—:|]+\s+/, '')
    .trim();
  return cleaned;
}
