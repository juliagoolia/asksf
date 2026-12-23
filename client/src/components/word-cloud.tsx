import { useQuery } from "@tanstack/react-query";
import { type WordCloudResponse } from "@shared/schema";
import { cn } from "@/lib/utils";

interface WordCloudProps {
  autoRefresh?: boolean;
  className?: string;
}

export function WordCloud({ autoRefresh = false, className }: WordCloudProps) {
  const { data, isLoading, error } = useQuery<WordCloudResponse>({
    queryKey: ["/api/wordcloud"],
    refetchInterval: autoRefresh ? 10000 : false, // 10 seconds
    refetchOnWindowFocus: autoRefresh
  });

  if (isLoading) {
    return (
      <div className={cn("flex flex-wrap justify-center items-center gap-2 min-h-[200px]", className)}>
        <div className="text-muted-foreground">Loading trending topics...</div>
      </div>
    );
  }

  if (error || !data?.tokens?.length) {
    return (
      <div className={cn("flex flex-wrap justify-center items-center gap-2 min-h-[200px]", className)}>
        <div className="text-muted-foreground">No trending topics available</div>
      </div>
    );
  }

  const maxWeight = Math.max(...data.tokens.map(token => token.weight));
  const minWeight = Math.min(...data.tokens.map(token => token.weight));

  const getTextSize = (weight: number) => {
    const normalized = (weight - minWeight) / (maxWeight - minWeight || 1);
    const sizes = ["text-sm", "text-base", "text-lg", "text-xl", "text-2xl", "text-3xl"];
    const index = Math.floor(normalized * (sizes.length - 1));
    return sizes[index];
  };

  const getTextColor = (weight: number) => {
    const normalized = (weight - minWeight) / (maxWeight - minWeight || 1);
    if (normalized > 0.8) return "text-accent";
    if (normalized > 0.6) return "text-primary";
    if (normalized > 0.4) return "text-primary/80";
    return "text-muted-foreground";
  };

  return (
    <div className={cn("flex flex-wrap justify-center items-center gap-2 min-h-[200px]", className)} data-testid="word-cloud">
      {data.tokens.map((token, index) => (
        <span
          key={`${token.text}-${index}`}
          className={cn(
            "inline-block px-3 py-1 font-medium hover:scale-110 cursor-pointer transition-all duration-200",
            getTextSize(token.weight),
            getTextColor(token.weight)
          )}
          title={`${token.text} (${Math.round(token.weight)} mentions)`}
          data-testid={`word-cloud-token-${token.text.replace(/\s+/g, '-')}`}
        >
          {token.text}
        </span>
      ))}
    </div>
  );
}
