import { type Question, type WordCloudToken } from "@shared/schema";
import { SF_NEIGHBORHOODS } from "./neighborhoods";

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
  "by", "about", "up", "down", "out", "off", "over", "under", "again", "further",
  "then", "once", "here", "there", "when", "where", "why", "how", "all", "any",
  "both", "each", "few", "more", "most", "other", "some", "such", "no", "nor",
  "not", "only", "own", "same", "so", "than", "too", "very", "can", "will",
  "just", "should", "now", "san", "francisco", "sf", "city", "street", "ave",
  "avenue", "st", "road", "rd", "blvd", "boulevard", "is", "are", "was", "were",
  "be", "been", "being", "have", "has", "had", "do", "does", "did", "will", "would",
  "could", "should", "may", "might", "must", "shall", "can", "what", "who", "which"
]);

const SF_TERMS = new Set([
  "san", "francisco", "sf", "california", "ca", "bay", "area"
]);

export function extractKeywords(questions: Question[]): WordCloudToken[] {
  const termFreq = new Map<string, number>();
  const termScoreWeight = new Map<string, number>();
  const termRecency = new Map<string, number>();
  const now = Date.now();
  const recentThreshold = 72 * 60 * 60 * 1000; // 72 hours
  
  questions.forEach(question => {
    const tokens = tokenize(question.text);
    const isRecent = now - question.createdAt.getTime() < recentThreshold;
    const recencyBoost = isRecent ? 1.5 : 1.0;
    
    // Score boost: questions with higher scores contribute more weight
    // Minimum weight of 1 for questions with 0 score, plus logarithmic scaling for higher scores
    const scoreWeight = 1 + Math.log(question.score + 1) * 0.5;
    
    // Process unigrams
    tokens.forEach(token => {
      if (isValidKeyword(token)) {
        termFreq.set(token, (termFreq.get(token) || 0) + 1);
        termScoreWeight.set(token, (termScoreWeight.get(token) || 0) + scoreWeight);
        termRecency.set(token, Math.max(termRecency.get(token) || 0, recencyBoost));
      }
    });
    
    // Process bigrams
    for (let i = 0; i < tokens.length - 1; i++) {
      const bigram = `${tokens[i]} ${tokens[i + 1]}`;
      if (isValidBigram(tokens[i], tokens[i + 1])) {
        termFreq.set(bigram, (termFreq.get(bigram) || 0) + 1);
        termScoreWeight.set(bigram, (termScoreWeight.get(bigram) || 0) + scoreWeight);
        termRecency.set(bigram, Math.max(termRecency.get(bigram) || 0, recencyBoost));
      }
    }
  });
  
  // Convert to weighted tokens
  const weightedTokens: WordCloudToken[] = [];
  
  termFreq.forEach((frequency, term) => {
    // Include single occurrence if it's from a highly upvoted question
    const scoreWeight = termScoreWeight.get(term) || 1;
    const shouldInclude = frequency >= 2 || scoreWeight >= 3; // Include if appears twice OR has high score weight
    
    if (shouldInclude) {
      const recencyBoost = termRecency.get(term) || 1.0;
      // Combined weight: frequency + score weight + recency
      const weight = (frequency * 0.3) + (scoreWeight * 0.5) + (recencyBoost * 0.2);
      weightedTokens.push({ text: term, weight });
    }
  });
  
  // Sort by weight and return top keywords
  return weightedTokens
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 40);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(token => token.length > 2);
}

function isValidKeyword(token: string): boolean {
  return !STOP_WORDS.has(token) && 
         !SF_TERMS.has(token) && 
         !SF_NEIGHBORHOODS.map(n => n.toLowerCase()).includes(token) &&
         token.length > 2 &&
         !/^\d+$/.test(token); // Not just numbers
}

function isValidBigram(token1: string, token2: string): boolean {
  return isValidKeyword(token1) && isValidKeyword(token2);
}
