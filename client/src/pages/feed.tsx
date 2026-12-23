import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { QuestionCard } from "@/components/question-card";
import { FiltersBar } from "@/components/filters-bar";
import { type PaginatedResponse, type QuestionWithVotes } from "@shared/schema";
import { STRINGS } from "@/lib/strings";
import { useSession } from "@/hooks/use-session";

export default function Feed() {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("all");
  const [sortBy, setSortBy] = useState<"trending" | "new">("trending");
  const [cursor, setCursor] = useState<string>();
  const [highlightedId, setHighlightedId] = useState<string>();
  const { hasSession } = useSession();

  // Parse highlight parameter from URL
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1] || '');
    const highlight = params.get('highlight');
    if (highlight) {
      setHighlightedId(highlight);
      // Remove highlight after 5 seconds
      setTimeout(() => setHighlightedId(undefined), 5000);
    }
  }, [location]);

  const queryParams = {
    ...(searchQuery && { q: searchQuery }),
    ...(selectedNeighborhood && selectedNeighborhood !== "all" && { neighborhood: selectedNeighborhood }),
    sort: sortBy,
    limit: "10",
    ...(cursor && { cursor })
  };

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<QuestionWithVotes>>({
    queryKey: ["/api/questions", queryParams],
    enabled: !!hasSession,
    refetchInterval: 3000, // Refresh every 3 seconds for live updates
    refetchOnWindowFocus: true
  });

  // Reset cursor when filters change
  useEffect(() => {
    setCursor(undefined);
  }, [searchQuery, selectedNeighborhood, sortBy]);

  const handleLoadMore = () => {
    if (data?.nextCursor) {
      setCursor(data.nextCursor);
    }
  };

  const allQuestions = data?.data || [];

  return (
    <div className="py-16 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-feed-title">
            {STRINGS.feed.title}
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-feed-subtitle">
            {STRINGS.feed.subtitle}
          </p>
        </div>

        {/* Filters */}
        <FiltersBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedNeighborhood={selectedNeighborhood}
          onNeighborhoodChange={setSelectedNeighborhood}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {/* Questions List */}
        <div className="space-y-4">
          {isLoading && allQuestions.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground">Loading questions...</div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-destructive mb-4">Failed to load questions</div>
              <Button onClick={() => refetch()} variant="outline" data-testid="button-retry">
                Try Again
              </Button>
            </div>
          ) : allQuestions.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground text-lg mb-4">No questions found</div>
              <p className="text-muted-foreground mb-6">
                {searchQuery || selectedNeighborhood 
                  ? "Try adjusting your filters or search terms."
                  : "Be the first to ask a question about your neighborhood!"
                }
              </p>
              <Button onClick={() => window.location.href = "/ask"} data-testid="button-ask-first">
                Ask a Question
              </Button>
            </div>
          ) : (
            <>
              {allQuestions.map((question) => (
                <div
                  key={question.id}
                  className={highlightedId === question.id ? "ring-2 ring-primary rounded-lg" : ""}
                >
                  <QuestionCard question={question} />
                </div>
              ))}

              {/* Load More Button */}
              {data?.hasMore && (
                <div className="text-center pt-8">
                  <Button
                    onClick={handleLoadMore}
                    variant="outline"
                    size="lg"
                    className="font-semibold"
                    data-testid="button-load-more"
                  >
                    {STRINGS.feed.loadMore}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
