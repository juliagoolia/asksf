import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ChevronUp } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { STRINGS } from "@/lib/strings";
import { cn } from "@/lib/utils";

interface VoteButtonProps {
  questionId: string;
  score: number;
  hasVoted?: boolean;
  className?: string;
}

export function VoteButton({ questionId, score, hasVoted = false, className }: VoteButtonProps) {
  const [optimisticScore, setOptimisticScore] = useState(score);
  const [optimisticHasVoted, setOptimisticHasVoted] = useState(hasVoted);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const voteMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/votes", { questionId });
      return response.json();
    },
    onMutate: () => {
      // Optimistic update
      setOptimisticScore(prev => prev + 1);
      setOptimisticHasVoted(true);
    },
    onSuccess: (data) => {
      setOptimisticScore(data.newScore);
      toast({
        title: STRINGS.toasts.voteCast,
        variant: "default"
      });
      // Invalidate questions cache
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
    },
    onError: (error: any) => {
      // Revert optimistic update
      setOptimisticScore(score);
      setOptimisticHasVoted(hasVoted);
      
      const message = error.message || "Failed to vote";
      toast({
        title: message,
        variant: "destructive"
      });
    }
  });

  const handleVote = () => {
    if (optimisticHasVoted || voteMutation.isPending) return;
    voteMutation.mutate();
  };

  return (
    <div className={cn("flex sm:flex-col items-center sm:items-start gap-2 sm:gap-1", className)}>
      <Button
        onClick={handleVote}
        disabled={optimisticHasVoted || voteMutation.isPending}
        variant={optimisticHasVoted ? "default" : "outline"}
        size="sm"
        className={cn(
          "p-2 rounded-full transition-colors",
          optimisticHasVoted 
            ? "bg-accent hover:bg-accent/90 text-accent-foreground" 
            : "bg-background hover:bg-accent hover:text-accent-foreground"
        )}
        data-testid={`button-vote-${questionId}`}
      >
        <ChevronUp className="w-4 h-4" />
      </Button>
      <span className="font-bold text-lg text-foreground" data-testid={`text-score-${questionId}`}>
        {optimisticScore}
      </span>
      <span className="text-sm text-muted-foreground sm:hidden">votes</span>
    </div>
  );
}
