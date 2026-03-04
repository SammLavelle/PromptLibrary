/* =============================================
   metadata.js — Metadata tracking for prompt journal
   Provides: trackModel, updateTimestamps, estimateTokens
   ============================================= */

/**
 * Validate that a string is a round-trip-stable ISO 8601 timestamp.
 * Re-parses via Date to catch any format variants that aren't exact.
 * @param {string} dateStr
 * @returns {boolean}
 */
function isValidISO8601(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const d = new Date(dateStr);
  /* toISOString() always produces the canonical Z-suffix form,
     so equality check confirms both parse success and exact format */
  return !isNaN(d.getTime()) && d.toISOString() === dateStr;
}

/**
 * Estimate token count for a text string.
 *
 * Formula:
 *   min = 0.75 × word_count   (words tend to be short → fewer tokens)
 *   max = 0.25 × char_count   (characters are an upper-bound proxy)
 *
 * Code multiplier: both bounds × 1.3 when isCode=true, because
 * code identifiers and symbols tokenise less efficiently than prose.
 *
 * @param {string}  text
 * @param {boolean} isCode
 * @returns {{ min: number, max: number, confidence: 'high'|'medium'|'low' }}
 */
function estimateTokens(text, isCode) {
  if (typeof text !== 'string') {
    throw new Error('estimateTokens: text must be a string');
  }

  /* Split on any whitespace run; filter removes empty strings from leading/trailing space */
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const charCount = text.length;

  let min = 0.75 * wordCount;
  let max = 0.25 * charCount;

  if (isCode) {
    min *= 1.3;
    max *= 1.3;
  }

  /* Round to whole tokens — fractional tokens are not meaningful for display */
  min = Math.round(min);
  max = Math.round(max);

  /* Confidence band: upper bound (max) used as the conservative guide */
  let confidence;
  if (max < 1000)       confidence = 'high';
  else if (max <= 5000) confidence = 'medium';
  else                  confidence = 'low';

  return { min, max, confidence };
}

/**
 * Create a metadata object for a new prompt.
 * Both createdAt and updatedAt are set to the same instant on creation.
 *
 * @param {string} modelName  — AI model identifier (non-empty, max 100 chars)
 * @param {string} content    — Prompt text, used to estimate token cost
 * @returns {{ model: string, createdAt: string, updatedAt: string, tokenEstimate: object }}
 */
function trackModel(modelName, content) {
  /* --- Validate modelName --- */
  if (typeof modelName !== 'string' || modelName.trim() === '') {
    throw new Error('trackModel: modelName must be a non-empty string');
  }
  if (modelName.trim().length > 100) {
    throw new Error('trackModel: modelName must not exceed 100 characters');
  }

  const now = new Date().toISOString(); /* canonical ISO 8601 with ms and Z suffix */

  return {
    model:         modelName.trim(),
    createdAt:     now,
    updatedAt:     now,          /* identical at creation; diverges on subsequent edits */
    tokenEstimate: estimateTokens(content, false),
  };
}

/**
 * Stamp the updatedAt field on an existing metadata object.
 * Returns a new object — does not mutate the argument.
 *
 * @param {{ model: string, createdAt: string, updatedAt: string, tokenEstimate: object }} metadata
 * @returns {object} Shallow copy of metadata with a fresh updatedAt
 */
function updateTimestamps(metadata) {
  if (!metadata || typeof metadata !== 'object') {
    throw new Error('updateTimestamps: metadata must be an object');
  }
  if (!isValidISO8601(metadata.createdAt)) {
    throw new Error('updateTimestamps: createdAt must be a valid ISO 8601 string');
  }

  const updatedAt = new Date().toISOString();

  /* Guard against pathological clock skew or corrupted data */
  if (new Date(updatedAt) < new Date(metadata.createdAt)) {
    throw new Error('updateTimestamps: updatedAt cannot be earlier than createdAt');
  }

  return { ...metadata, updatedAt };
}
