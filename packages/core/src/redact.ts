const RULES: [RegExp, string][] = [
  [/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu, '[EMAIL]'],
  [/\b(?:https?:\/\/|www\.)\S+/gi, '[LINK]'],
  [/\b(?:[a-z0-9-]+\.)+(?:com|vn|net|org|info|xyz|top|vip|cc|io|me|ly|app|online|site|shop|example|test)\b(?:\/\S*)?/gi, '[LINK]'],
  [/(?<![\d+])(?:\+?84|0)(?:[\s().-]{0,2}\d){9}(?!\d)/g, '[SĐT]'],
  [/(?<!\d)\d(?:[\s.-]?\d){5,18}(?!\d)/g, '[STK]'],
];

/** Replaces e-mails, links, phone and account numbers in free text (SM-044 AC3). */
export function redact(text: string): string {
  return RULES.reduce((out, [pattern, label]) => out.replace(pattern, label), text);
}
