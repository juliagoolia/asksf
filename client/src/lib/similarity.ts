export function calculateSimilarity(text1: string, text2: string): number {
  const tokens1 = tokenize(text1);
  const tokens2 = tokenize(text2);
  
  const vector1 = createTFIDFVector(tokens1, [tokens1, tokens2]);
  const vector2 = createTFIDFVector(tokens2, [tokens1, tokens2]);
  
  return cosineSimilarity(vector1, vector2);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(token => token.length > 2);
}

function createTFIDFVector(tokens: string[], allDocuments: string[][]): Map<string, number> {
  const termFreq = new Map<string, number>();
  const vector = new Map<string, number>();
  
  // Calculate term frequency
  tokens.forEach(token => {
    termFreq.set(token, (termFreq.get(token) || 0) + 1);
  });
  
  // Calculate TF-IDF
  termFreq.forEach((tf, term) => {
    const df = allDocuments.filter(doc => doc.includes(term)).length;
    const idf = Math.log(allDocuments.length / (df + 1));
    vector.set(term, (tf / tokens.length) * idf);
  });
  
  return vector;
}

function cosineSimilarity(vector1: Map<string, number>, vector2: Map<string, number>): number {
  const terms = Array.from(new Set([...Array.from(vector1.keys()), ...Array.from(vector2.keys())]));
  
  let dotProduct = 0;
  let magnitude1 = 0;
  let magnitude2 = 0;
  
  terms.forEach(term => {
    const val1 = vector1.get(term) || 0;
    const val2 = vector2.get(term) || 0;
    
    dotProduct += val1 * val2;
    magnitude1 += val1 * val1;
    magnitude2 += val2 * val2;
  });
  
  if (magnitude1 === 0 || magnitude2 === 0) {
    return 0;
  }
  
  return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
}
