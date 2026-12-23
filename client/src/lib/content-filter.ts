const PROFANITY_LIST = [
  "spam", "scam", "hate", "offensive"
];

export function filterContent(text: string): boolean {
  const lowerText = text.toLowerCase();
  return !PROFANITY_LIST.some(word => lowerText.includes(word));
}

export function stripPII(text: string): string {
  // Remove emails
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]');
  
  // Remove phone numbers
  text = text.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE]');
  
  return text;
}
