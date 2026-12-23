import { WordCloud } from "@/components/word-cloud";

export default function EmbedWordCloud() {
  return (
    <div className="py-8 bg-background min-h-screen">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-6">
          <h1 className="text-lg font-semibold text-foreground mb-2" data-testid="text-embed-title">
            AskSF Community - Live Topics
          </h1>
          <p className="text-sm text-muted-foreground" data-testid="text-embed-subtitle">
            Real-time view of what San Francisco neighborhoods are discussing
          </p>
        </div>
        
        {/* Word cloud for embedding */}
        <div className="bg-card rounded-lg p-6 shadow-sm">
          <WordCloud autoRefresh className="min-h-[150px]" />
        </div>
        
        <div className="text-center mt-4">
          <p className="text-xs text-muted-foreground" data-testid="text-embed-attribution">
            Powered by AskSF • Auto-refresh: 10s
          </p>
        </div>
      </div>
    </div>
  );
}
