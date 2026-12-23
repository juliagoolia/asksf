import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { WordCloud } from "@/components/word-cloud";
import { STRINGS } from "@/lib/strings";
import { Plus, List, TrendingUp, Users, MessageSquare } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Trending Topics Section - Now at the top */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-primary/5 py-12 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <TrendingUp className="w-4 h-4" />
              Live from the city
            </div>
            <h1 className="text-3xl lg:text-5xl font-bold text-foreground mb-4 leading-tight" data-testid="text-trending-title">
              {STRINGS.hero.title}
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="text-trending-subtitle">
              See what San Francisco is curious about right now
            </p>
          </div>

          <div className="bg-background rounded-2xl p-6 lg:p-8 shadow-lg border border-border/50">
            <WordCloud autoRefresh />
            
            <div className="text-center mt-6">
              <p className="text-sm text-muted-foreground">
                {STRINGS.wordCloud.refreshNote} • 
                <Link href="/embed/wordcloud" className="text-primary hover:text-primary/80 font-medium ml-1" data-testid="link-embed-wordcloud">
                  {STRINGS.wordCloud.embedNote}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section - Now simplified */}
      <section className="py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-2xl lg:text-4xl font-bold text-foreground mb-4 leading-tight" data-testid="text-hero-title">
              Join the conversation
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed" data-testid="text-hero-subtitle">
              {STRINGS.hero.subtitle}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link href="/ask">
                <Button size="lg" className="font-semibold text-lg shadow-md hover:shadow-lg transition-shadow" data-testid="button-ask-question">
                  <Plus className="w-5 h-5 mr-2" />
                  {STRINGS.hero.askButton}
                </Button>
              </Link>
              <Link href="/feed">
                <Button variant="outline" size="lg" className="font-semibold text-lg transition-all duration-200" data-testid="button-see-questions">
                  <List className="w-5 h-5 mr-2" />
                  {STRINGS.hero.seeButton}
                </Button>
              </Link>
            </div>

            {/* Stats Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center" data-testid="stat-questions">
                <div className="text-3xl font-bold text-primary mb-2">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                  247
                </div>
                <div className="text-muted-foreground font-medium">Questions Asked</div>
              </div>
              <div className="text-center" data-testid="stat-votes">
                <div className="text-3xl font-bold text-primary mb-2">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                  1,892
                </div>
                <div className="text-muted-foreground font-medium">Community Votes</div>
              </div>
              <div className="text-center" data-testid="stat-neighborhoods">
                <div className="text-3xl font-bold text-primary mb-2">
                  <Users className="w-8 h-8 mx-auto mb-2" />
                  12
                </div>
                <div className="text-muted-foreground font-medium">Active Neighborhoods</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
