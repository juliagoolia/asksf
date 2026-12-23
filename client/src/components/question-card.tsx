import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flag, Link as LinkIcon } from "lucide-react";
import { VoteButton } from "./vote-button";
import { NeighborhoodPill } from "./neighborhood-pill";
import { ReportModal } from "./report-modal";
import { type QuestionWithVotes } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { STRINGS } from "@/lib/strings";

interface QuestionCardProps {
  question: QuestionWithVotes;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const [showReportModal, setShowReportModal] = useState(false);
  const { toast } = useToast();

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/feed?highlight=${question.id}`;
      await navigator.clipboard.writeText(url);
      toast({
        title: STRINGS.toasts.linkCopied,
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Failed to copy link",
        variant: "destructive"
      });
    }
  };

  const timeAgo = formatTimeAgo(question.createdAt);

  return (
    <>
      <Card className="hover:shadow-md transition-shadow" data-testid={`card-question-${question.id}`}>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Vote Section */}
            <VoteButton 
              questionId={question.id}
              score={question.score}
              hasVoted={question.hasVoted}
            />

            {/* Question Content */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <NeighborhoodPill neighborhood={question.neighborhood} />
                <span className="text-sm text-muted-foreground" data-testid={`text-time-${question.id}`}>
                  {timeAgo}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-foreground mb-2 leading-relaxed" data-testid={`text-question-${question.id}`}>
                {question.text}
              </h3>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <span data-testid={`text-vote-count-${question.id}`}>
                    {question.score} {STRINGS.feed.votes}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowReportModal(true)}
                    className="hover:text-destructive transition-colors p-0 h-auto font-normal"
                    data-testid={`button-report-${question.id}`}
                  >
                    <Flag className="w-3 h-3 mr-1" />
                    {STRINGS.feed.report}
                  </Button>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyLink}
                  className="text-primary hover:text-primary/80 p-0 h-auto font-medium"
                  data-testid={`button-copy-link-${question.id}`}
                >
                  <LinkIcon className="w-3 h-3 mr-1" />
                  {STRINGS.feed.copyLink}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <ReportModal 
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        questionId={question.id}
      />
    </>
  );
}

function formatTimeAgo(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffInMs = now.getTime() - then.getTime();
  
  const minutes = Math.floor(diffInMs / (1000 * 60));
  const hours = Math.floor(diffInMs / (1000 * 60 * 60));
  const days = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  } else {
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  }
}
