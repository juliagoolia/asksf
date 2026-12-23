import { type Question, type InsertQuestion, type Vote, type InsertVote, type Session, type QuestionWithVotes, type PaginatedResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Session management
  getSession(id: string): Promise<Session | undefined>;
  createSession(): Promise<Session>;
  updateSessionLastSeen(id: string): Promise<void>;
  
  // Question management
  getQuestion(id: string): Promise<Question | undefined>;
  getQuestions(params: {
    search?: string;
    neighborhood?: string;
    sort?: "trending" | "new";
    limit?: number;
    cursor?: string;
  }): Promise<PaginatedResponse<QuestionWithVotes>>;
  createQuestion(question: InsertQuestion, sessionId: string): Promise<Question>;
  updateQuestionScore(id: string, score: number): Promise<void>;
  incrementQuestionReports(id: string): Promise<void>;
  
  // Vote management
  getVote(questionId: string, sessionId: string): Promise<Vote | undefined>;
  createVote(vote: InsertVote, sessionId: string): Promise<Vote>;
  getVoteCountForQuestion(questionId: string): Promise<number>;
  
  // Word cloud
  getActiveQuestions(): Promise<Question[]>;
  
  // Similarity search
  findSimilarQuestions(normalizedText: string, threshold: number): Promise<Question[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private questions: Map<string, Question>;
  private votes: Map<string, Vote>;

  constructor() {
    this.sessions = new Map();
    this.questions = new Map();
    this.votes = new Map();
    
    // Seed with some example questions
    this.seedData();
  }

  private seedData() {
    const neighborhoods = ["Mission", "Castro", "SoMa", "Richmond", "Sunset", "Hayes Valley"];
    const sampleQuestions = [
      "Why are there so many construction crews working on 24th Street lately?",
      "What's the timeline for the new bike lanes on Market Street?",
      "When will the park renovation be completed?",
      "Why were sirens on 19th Ave last night?",
      "What's causing all the noise complaints in the neighborhood?",
      "Are there any updates on the street light repairs?"
    ];

    sampleQuestions.forEach((text, index) => {
      const id = randomUUID();
      const question: Question = {
        id,
        text,
        normalizedText: text.toLowerCase().replace(/[^\w\s]/g, ""),
        neighborhood: neighborhoods[index % neighborhoods.length],
        topicTags: [],
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        editedAt: null,
        score: Math.floor(Math.random() * 100),
        reports: 0,
        status: "active"
      };
      this.questions.set(id, question);
    });
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async createSession(): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      id,
      createdAt: new Date(),
      lastSeenAt: new Date(),
    };
    this.sessions.set(id, session);
    return session;
  }

  async updateSessionLastSeen(id: string): Promise<void> {
    const session = this.sessions.get(id);
    if (session) {
      session.lastSeenAt = new Date();
      this.sessions.set(id, session);
    }
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async getQuestions(params: {
    search?: string;
    neighborhood?: string;
    sort?: "trending" | "new";
    limit?: number;
    cursor?: string;
  }): Promise<PaginatedResponse<QuestionWithVotes>> {
    const limit = params.limit || 10;
    let filteredQuestions = Array.from(this.questions.values())
      .filter(q => q.status === "active");

    // Apply search filter
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filteredQuestions = filteredQuestions.filter(q => 
        q.text.toLowerCase().includes(searchLower) ||
        q.neighborhood.toLowerCase().includes(searchLower)
      );
    }

    // Apply neighborhood filter
    if (params.neighborhood) {
      filteredQuestions = filteredQuestions.filter(q => 
        q.neighborhood.toLowerCase() === params.neighborhood?.toLowerCase()
      );
    }

    // Apply sorting
    if (params.sort === "trending") {
      filteredQuestions.sort((a, b) => {
        const aTrending = a.score / Math.pow((Date.now() - a.createdAt.getTime()) / (1000 * 60 * 60) + 2, 1.5);
        const bTrending = b.score / Math.pow((Date.now() - b.createdAt.getTime()) / (1000 * 60 * 60) + 2, 1.5);
        return bTrending - aTrending;
      });
    } else {
      filteredQuestions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    // Apply pagination
    let startIndex = 0;
    if (params.cursor) {
      const cursorIndex = filteredQuestions.findIndex(q => q.id === params.cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    const paginatedQuestions = filteredQuestions.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < filteredQuestions.length;
    const nextCursor = hasMore ? paginatedQuestions[paginatedQuestions.length - 1]?.id : undefined;

    const questionsWithVotes: QuestionWithVotes[] = paginatedQuestions.map(q => ({
      ...q,
      hasVoted: false, // Will be set by the route handler based on session
      trendingScore: q.score / Math.pow((Date.now() - q.createdAt.getTime()) / (1000 * 60 * 60) + 2, 1.5)
    }));

    return {
      data: questionsWithVotes,
      nextCursor,
      hasMore
    };
  }

  async createQuestion(insertQuestion: InsertQuestion, sessionId: string): Promise<Question> {
    const id = randomUUID();
    const question: Question = {
      id,
      text: insertQuestion.text,
      normalizedText: insertQuestion.text.toLowerCase().replace(/[^\w\s]/g, ""),
      neighborhood: insertQuestion.neighborhood,
      topicTags: [],
      createdAt: new Date(),
      editedAt: null,
      score: 0,
      reports: 0,
      status: "active"
    };
    this.questions.set(id, question);
    return question;
  }

  async updateQuestionScore(id: string, score: number): Promise<void> {
    const question = this.questions.get(id);
    if (question) {
      question.score = score;
      this.questions.set(id, question);
    }
  }

  async incrementQuestionReports(id: string): Promise<void> {
    const question = this.questions.get(id);
    if (question) {
      question.reports += 1;
      this.questions.set(id, question);
    }
  }

  async getVote(questionId: string, sessionId: string): Promise<Vote | undefined> {
    return Array.from(this.votes.values()).find(v => 
      v.questionId === questionId && v.sessionId === sessionId
    );
  }

  async createVote(insertVote: InsertVote, sessionId: string): Promise<Vote> {
    const id = randomUUID();
    const vote: Vote = {
      id,
      questionId: insertVote.questionId,
      sessionId,
      createdAt: new Date()
    };
    this.votes.set(id, vote);
    return vote;
  }

  async getVoteCountForQuestion(questionId: string): Promise<number> {
    return Array.from(this.votes.values()).filter(v => v.questionId === questionId).length;
  }

  async getActiveQuestions(): Promise<Question[]> {
    return Array.from(this.questions.values()).filter(q => q.status === "active");
  }

  async findSimilarQuestions(normalizedText: string, threshold: number): Promise<Question[]> {
    const activeQuestions = await this.getActiveQuestions();
    // This is a simplified similarity check - in production would use proper TF-IDF
    return activeQuestions.filter(q => {
      const similarity = this.simpleSimilarity(normalizedText, q.normalizedText);
      return similarity >= threshold;
    });
  }

  private simpleSimilarity(text1: string, text2: string): number {
    const words1 = text1.split(' ');
    const words2 = text2.split(' ');
    const intersection = words1.filter(word => words2.includes(word));
    const union = Array.from(new Set([...words1, ...words2]));
    return intersection.length / union.length;
  }
}

export const storage = new MemStorage();
