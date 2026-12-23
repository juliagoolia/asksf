interface RateLimitEntry {
  count: number;
  lastReset: number;
}

export class RateLimiter {
  private postingLimits: Map<string, RateLimitEntry> = new Map();
  private votingLimits: Map<string, RateLimitEntry> = new Map();
  private ipLimits: Map<string, RateLimitEntry> = new Map();

  private isWithinLimit(
    limitsMap: Map<string, RateLimitEntry>,
    key: string,
    maxCount: number,
    windowMs: number
  ): boolean {
    const now = Date.now();
    const entry = limitsMap.get(key);

    if (!entry || now - entry.lastReset > windowMs) {
      limitsMap.set(key, { count: 1, lastReset: now });
      return true;
    }

    if (entry.count >= maxCount) {
      return false;
    }

    entry.count++;
    return true;
  }

  checkPostingLimit(sessionId: string, clientIP: string): boolean {
    const now = Date.now();
    
    // 3 posts per minute per session
    const perMinute = this.isWithinLimit(this.postingLimits, `${sessionId}:minute`, 3, 60 * 1000);
    
    // 20 posts per day per session
    const perDay = this.isWithinLimit(this.postingLimits, `${sessionId}:day`, 20, 24 * 60 * 60 * 1000);
    
    // Basic IP limiting
    const ipLimit = this.isWithinLimit(this.ipLimits, clientIP, 100, 60 * 60 * 1000);
    
    return perMinute && perDay && ipLimit;
  }

  checkVotingLimit(sessionId: string, clientIP: string): boolean {
    // 15 votes per minute per session
    const perMinute = this.isWithinLimit(this.votingLimits, sessionId, 15, 60 * 1000);
    
    // Basic IP limiting
    const ipLimit = this.isWithinLimit(this.ipLimits, clientIP, 200, 60 * 60 * 1000);
    
    return perMinute && ipLimit;
  }
}
