import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuestionSchema, insertVoteSchema, insertReportSchema, type WordCloudResponse, type QuestionWithVotes, type Question } from "@shared/schema";
import { RateLimiter } from "../client/src/lib/rate-limit";
// Removed content filtering imports as per simplified requirements

const rateLimiter = new RateLimiter();

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Session management
  app.get("/api/session", async (req, res) => {
    try {
      const sessionId = req.cookies.anon_session_id;
      if (!sessionId) {
        return res.json({ hasSession: false });
      }
      
      // Check if session exists in storage
      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.json({ hasSession: false });
      }
      
      res.json({ hasSession: true, sessionId: session.id });
    } catch (error) {
      console.error("Session check error:", error);
      res.json({ hasSession: false, message: "Failed to check session" });
    }
  });

  app.post("/api/session", async (req, res) => {
    try {
      const session = await storage.createSession();
      
      res.cookie("anon_session_id", session.id, {
        httpOnly: true,
        maxAge: 90 * 24 * 60 * 60 * 1000, // 90 days
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production"
      });
      
      res.json({ sessionId: session.id });
    } catch (error) {
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  // Get questions with filtering and pagination
  app.get("/api/questions", async (req, res) => {
    try {
      const { q, neighborhood, sort = "trending", limit = "10", cursor } = req.query;
      const sessionId = req.cookies.anon_session_id;
      
      const questions = await storage.getQuestions({
        search: q as string,
        neighborhood: neighborhood as string,
        sort: sort as "trending" | "new",
        limit: parseInt(limit as string),
        cursor: cursor as string
      });

      // Check if user has voted for each question
      if (sessionId) {
        for (const question of questions.data) {
          const vote = await storage.getVote(question.id, sessionId);
          question.hasVoted = !!vote;
        }
      }

      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  // Submit new question
  app.post("/api/questions", async (req, res) => {
    try {
      const sessionId = "temp-session-" + Math.random().toString(36).slice(2);
      // Temporarily allow questions without session for testing

      const clientIP = req.ip || req.connection.remoteAddress || "unknown";
      
      // Skip rate limits for testing
      // if (!rateLimiter.checkPostingLimit(sessionId, clientIP)) {
      //   return res.status(429).json({ message: "Rate limit exceeded. Please try again later." });
      // }

      // Honeypot check
      if (req.body.website) {
        return res.status(400).json({ message: "Invalid submission" });
      }

      // Validate input
      const validationResult = insertQuestionSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validationResult.error.errors 
        });
      }

      let { text, neighborhood } = validationResult.data;
      
      // Simplified content processing for testing
      const normalizedText = text.toLowerCase().replace(/[^\w\s]/g, "");
      
      // Skip similarity check and session updates for testing
      
      // Create question
      console.log("About to create question:", { text, neighborhood, sessionId });
      const question = await storage.createQuestion({ text, neighborhood }, sessionId);
      console.log("Question created successfully:", question.id);
      
      res.status(201).json({ question, merged: false });
    } catch (error) {
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question", error: error.message });
    }
  });

  // Vote on question
  app.post("/api/votes", async (req, res) => {
    try {
      const sessionId = req.cookies.anon_session_id;
      if (!sessionId) {
        return res.status(401).json({ message: "Session required" });
      }

      const clientIP = req.ip || req.connection.remoteAddress || "unknown";
      
      // Check rate limits
      if (!rateLimiter.checkVotingLimit(sessionId, clientIP)) {
        return res.status(429).json({ message: "Voting rate limit exceeded" });
      }

      const validationResult = insertVoteSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validationResult.error.errors 
        });
      }

      const { questionId } = validationResult.data;

      // Check if already voted
      const existingVote = await storage.getVote(questionId, sessionId);
      if (existingVote) {
        return res.status(400).json({ message: "Already voted on this question" });
      }

      // Check if question exists
      const question = await storage.getQuestion(questionId);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }

      // Create vote
      await storage.createVote({ questionId }, sessionId);
      
      // Update question score
      const newScore = question.score + 1;
      await storage.updateQuestionScore(questionId, newScore);
      
      // Update session
      await storage.updateSessionLastSeen(sessionId);

      res.json({ success: true, newScore });
    } catch (error) {
      res.status(500).json({ message: "Failed to record vote" });
    }
  });

  // Report question
  app.post("/api/report", async (req, res) => {
    try {
      const sessionId = req.cookies.anon_session_id;
      if (!sessionId) {
        return res.status(401).json({ message: "Session required" });
      }

      const validationResult = insertReportSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid input", 
          errors: validationResult.error.errors 
        });
      }

      const { questionId } = validationResult.data;

      // Check if question exists
      const question = await storage.getQuestion(questionId);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }

      // Increment reports
      await storage.incrementQuestionReports(questionId);
      
      // Update session
      await storage.updateSessionLastSeen(sessionId);

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to report question" });
    }
  });

  // Word cloud data
  app.get("/api/wordcloud", async (req, res) => {
    try {
      const questions = await storage.getActiveQuestions();
      const keywords = extractKeywords(questions);
      
      const response: WordCloudResponse = {
        tokens: keywords.slice(0, 40) // Top 40 keywords
      };
      
      res.json(response);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate word cloud" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Content filtering utilities
function filterContent(text: string): boolean {
  const profanityList = ["spam", "scam"]; // Basic profanity list
  const lowerText = text.toLowerCase();
  return !profanityList.some(word => lowerText.includes(word));
}

function stripPII(text: string): string {
  // Remove emails
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL]');
  
  // Remove phone numbers
  text = text.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE]');
  
  return text;
}

// Keyword extraction for word cloud - Top 100+ most common English words
const STOP_WORDS = new Set([
  // Top 100 most common English words
  "the", "of", "and", "a", "to", "in", "is", "you", "that", "it",
  "he", "was", "for", "on", "are", "as", "with", "his", "they", "i",
  "at", "be", "this", "have", "from", "or", "one", "had", "by", "word",
  "but", "not", "what", "all", "were", "we", "when", "your", "can", "said",
  "there", "each", "which", "she", "do", "how", "their", "if", "will", "up",
  "other", "about", "out", "many", "then", "them", "these", "so", "some", "her",
  "would", "make", "like", "into", "him", "has", "two", "more", "go", "no",
  "way", "could", "my", "than", "first", "been", "call", "who", "its", "now",
  "find", "long", "down", "day", "did", "get", "come", "made", "may", "part",
  
  // Question words that dominate SF questions
  "what", "whats", "why", "how", "where", "when", "who", "whose", "whom",
  "wheres", "whys", "hows", "whens", "whos", "anyone", "anybody", "anything",
  "does", "doesnt", "dont", "isnt", "arent", "wasnt", "werent", "hasnt", "havent",
  "didnt", "wont", "wouldnt", "couldnt", "shouldnt", "cant", "cannot",
  
  // Common SF/location terms
  "san", "francisco", "sf", "california", "ca", "bay", "area", "city", 
  "street", "ave", "avenue", "st", "road", "rd", "blvd", "boulevard",
  
  // Common verb forms
  "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "will", "would", "could", "should", "may", "might",
  "must", "shall", "can", "going", "happening", "getting", "taking", "making",
  
  // Common articles, prepositions, conjunctions
  "an", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by",
  "about", "up", "down", "out", "off", "over", "under", "again", "further",
  "then", "once", "here", "there", "all", "any", "both", "each", "few", 
  "more", "most", "other", "some", "such", "no", "nor", "not", "only", 
  "own", "same", "so", "than", "too", "very", "just", "now", "this", "that",
  "these", "those", "they", "them", "their", "theirs", "you", "your", "yours",
  "he", "she", "it", "we", "us", "our", "ours", "i", "me", "my", "mine"
]);

const SF_TERMS = new Set([
  "san", "francisco", "sf", "california", "ca", "bay", "area"
]);

const SF_NEIGHBORHOODS = [
  "Sunset", "Richmond", "Tenderloin", "SoMa", "Mission", "Castro", "Noe Valley",
  "North Beach", "Hayes Valley", "Marina", "Potrero Hill", "Bayview", "Bernal Heights",
  "Pacific Heights", "Financial District", "Presidio", "Haight-Ashbury", "Dogpatch", "Excelsior"
];

function extractKeywords(questions: Question[]): { text: string; weight: number }[] {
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
  
  // Convert to weighted tokens with deduplication
  const candidateTokens: { text: string; weight: number; words: string[] }[] = [];
  
  termFreq.forEach((frequency, term) => {
    // Include single occurrence if it's from a highly upvoted question
    const scoreWeight = termScoreWeight.get(term) || 1;
    const shouldInclude = frequency >= 2 || scoreWeight >= 3; // Include if appears twice OR has high score weight
    
    if (shouldInclude) {
      const recencyBoost = termRecency.get(term) || 1.0;
      // Combined weight: frequency + score weight + recency
      const weight = (frequency * 0.3) + (scoreWeight * 0.5) + (recencyBoost * 0.2);
      candidateTokens.push({ 
        text: term, 
        weight, 
        words: term.split(' ')
      });
    }
  });
  
  // Sort candidates by weight (highest first), but prefer phrases over single words when weights are similar
  candidateTokens.sort((a, b) => {
    const weightDiff = b.weight - a.weight;
    // If weights are very close (within 0.1), prefer phrases (bigrams) over single words
    if (Math.abs(weightDiff) < 0.1) {
      return b.words.length - a.words.length; // Prefer longer phrases
    }
    return weightDiff;
  });
  
  // Select tokens without word overlap, prioritizing higher weights
  const finalTokens: { text: string; weight: number }[] = [];
  const usedWords = new Set<string>();
  
  for (const candidate of candidateTokens) {
    // Check if any word in this candidate has already been used
    const hasOverlap = candidate.words.some(word => usedWords.has(word));
    
    if (!hasOverlap && finalTokens.length < 40) {
      finalTokens.push({ text: candidate.text, weight: candidate.weight });
      // Mark all words in this term as used
      candidate.words.forEach(word => usedWords.add(word));
    }
  }
  
  return finalTokens;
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
         !/^\d+$/.test(token) && // Not just numbers
         !/^(going|happening|getting|taking|making)$/.test(token) && // Common -ing words
         !/^(whats|wheres|hows|whos)$/.test(token); // Question contractions
}

function isValidBigram(token1: string, token2: string): boolean {
  return isValidKeyword(token1) && isValidKeyword(token2);
}
