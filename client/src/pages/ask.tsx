import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { insertQuestionSchema, type InsertQuestion, type Question } from "@shared/schema";
import { SF_NEIGHBORHOODS } from "@/lib/neighborhoods";
import { STRINGS } from "@/lib/strings";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "@/hooks/use-session";
import { calculateSimilarity } from "@/lib/similarity";
import { NotebookPen, X } from "lucide-react";

export default function Ask() {
  const [, setLocation] = useLocation();
  const [similarQuestions, setSimilarQuestions] = useState<Question[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { hasSession } = useSession();

  const form = useForm<InsertQuestion>({
    resolver: zodResolver(insertQuestionSchema),
    defaultValues: {
      text: "",
      neighborhood: "",
    },
  });

  const watchedText = form.watch("text");

  // Fetch questions for similarity checking
  const { data: questionsData } = useQuery({
    queryKey: ["/api/questions", { limit: "50" }],
    enabled: !!hasSession
  });

  // Simplified version without similarity detection
  useEffect(() => {
    setSimilarQuestions([]);
  }, [watchedText]);

  const submitMutation = useMutation({
    mutationFn: async (data: InsertQuestion) => {
      const response = await apiRequest("POST", "/api/questions", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.merged) {
        toast({
          title: STRINGS.toasts.questionMerged,
          variant: "default"
        });
        setLocation(`/feed?highlight=${data.question.id}`);
      } else {
        toast({
          title: STRINGS.toasts.questionSubmitted,
          variant: "default"
        });
        setLocation("/feed");
      }
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
    },
    onError: (error: any) => {
      toast({
        title: error.message || "Failed to submit question",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: InsertQuestion) => {
    // Temporarily allow submission without session check for testing
    submitMutation.mutate(data);
  };

  const handleSimilarQuestionClick = (questionId: string) => {
    setLocation(`/feed?highlight=${questionId}`);
  };

  const characterCount = watchedText.length;

  return (
    <div className="py-16 bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-ask-title">
            {STRINGS.ask.title}
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-ask-subtitle">
            {STRINGS.ask.subtitle}
          </p>
        </div>

        <Card className="shadow-md">
          <CardContent className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Honeypot field */}
                <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
                
                {/* Question Text Input */}
                <FormField
                  control={form.control}
                  name="text"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">Your Question</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={4}
                          className="resize-none"
                          placeholder={STRINGS.ask.placeholder}
                          maxLength={240}
                          data-testid="input-question-text"
                        />
                      </FormControl>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">{STRINGS.ask.characterHelper}</span>
                        <span className="text-muted-foreground" data-testid="text-character-count">
                          {characterCount}/240
                        </span>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Neighborhood Selection */}
                <FormField
                  control={form.control}
                  name="neighborhood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">{STRINGS.ask.neighborhoodLabel}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-neighborhood">
                            <SelectValue placeholder={STRINGS.ask.neighborhoodPlaceholder} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SF_NEIGHBORHOODS.map((neighborhood) => (
                            <SelectItem key={neighborhood} value={neighborhood}>
                              {neighborhood}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Similar Questions Suggestions */}
                {similarQuestions.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{STRINGS.ask.similarQuestionsLabel}</Label>
                    <div className="bg-muted rounded-lg p-4 space-y-2">
                      <p className="text-sm text-muted-foreground mb-3">{STRINGS.ask.similarQuestionsHelper}</p>
                      <div className="space-y-2">
                        {similarQuestions.map((question) => (
                          <button
                            key={question.id}
                            type="button"
                            onClick={() => handleSimilarQuestionClick(question.id)}
                            className="w-full text-left p-3 bg-background rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors"
                            data-testid={`button-similar-${question.id}`}
                          >
                            <div className="font-medium text-foreground">{question.text}</div>
                            <div className="text-sm text-muted-foreground">
                              {question.neighborhood} • {question.score} votes
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending}
                    className="flex-1 font-semibold"
                    data-testid="button-submit-question"
                  >
                    <NotebookPen className="w-4 h-4 mr-2" />
                    {STRINGS.ask.submitButton}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/")}
                    className="flex-1 font-semibold"
                    data-testid="button-cancel"
                  >
                    <X className="w-4 h-4 mr-2" />
                    {STRINGS.ask.cancelButton}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
