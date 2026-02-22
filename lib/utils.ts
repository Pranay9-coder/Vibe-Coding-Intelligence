import { Thesis, ScoringResult } from '@/types';

export function scoreCompanyAgainstThesis(
  keywords: string[],
  thesis: Thesis
): ScoringResult {
  const normalizedKeywords = keywords.map(k => k.toLowerCase());
  const normalizedThesisKeywords = thesis.keywords.map(k => k.toLowerCase());

  const matched = normalizedKeywords.filter(nk =>
    normalizedThesisKeywords.some(tk =>
      tk.includes(nk) || nk.includes(tk)
    )
  );

  const score = Math.min(
    100,
    Math.round((matched.length / thesis.keywords.length) * 100)
  );

  const explanation = [
    `Matched ${matched.length} of ${thesis.keywords.length} thesis keywords`,
    score >= 75
      ? 'Strong alignment with thesis'
      : score >= 50
      ? 'Moderate alignment with thesis'
      : 'Limited alignment with thesis',
    matched.length > 0
      ? `Key matches: ${matched.slice(0, 3).join(', ')}`
      : 'No direct keyword matches found'
  ];

  return {
    score,
    explanation,
    matchedKeywords: matched
  };
}

export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname || url;
  } catch {
    return url;
  }
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function parseJSON<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\n\r\t]/g, ' ')
    .trim();
}

export function truncateText(text: string, maxLength: number = 8000): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength);
}
