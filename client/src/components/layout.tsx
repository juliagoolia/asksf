import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import logoUrl from "@/assets/logo.png";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
              <img src={logoUrl} alt="AskSF Logo" className="h-8 w-8" />
              <h1 className="font-bold text-xl text-foreground">AskSF</h1>
            </Link>
            
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/" data-testid="link-home-nav">
                <span className={`hover:text-primary transition-colors font-medium ${location === "/" ? "text-primary" : "text-muted-foreground"}`}>
                  Home
                </span>
              </Link>
              <Link href="/feed" data-testid="link-feed">
                <span className={`hover:text-primary transition-colors font-medium ${location === "/feed" ? "text-primary" : "text-muted-foreground"}`}>
                  All Questions
                </span>
              </Link>
              <Link href="/ask" data-testid="link-ask">
                <Button className="font-medium" data-testid="button-ask-question">
                  Ask Question
                </Button>
              </Link>
            </nav>

            {/* Mobile menu button */}
            <button className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent" data-testid="button-mobile-menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <img src={logoUrl} alt="AskSF Logo" className="h-6 w-6" />
                <h3 className="font-bold text-xl">AskSF</h3>
              </div>
              <p className="text-secondary-foreground/80 leading-relaxed">
                Connecting San Francisco neighborhoods through community-driven questions and civic engagement.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
              <ul className="space-y-2 text-secondary-foreground/80">
                <li><Link href="/" className="hover:text-secondary-foreground transition-colors" data-testid="link-footer-home">Home</Link></li>
                <li><Link href="/ask" className="hover:text-secondary-foreground transition-colors" data-testid="link-footer-ask">Ask Question</Link></li>
                <li><Link href="/feed" className="hover:text-secondary-foreground transition-colors" data-testid="link-footer-feed">Browse Questions</Link></li>
                <li><Link href="/embed/wordcloud" className="hover:text-secondary-foreground transition-colors" data-testid="link-footer-embed">Embed Word Cloud</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Community Guidelines</h4>
              <ul className="space-y-2 text-secondary-foreground/80 text-sm">
                <li>• Keep questions neighborhood-focused</li>
                <li>• Be respectful and constructive</li>
                <li>• No personal information</li>
                <li>• Report inappropriate content</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-secondary-foreground/20 mt-8 pt-8 text-center">
            <p className="text-secondary-foreground/60 text-sm">
              © 2024 AskSF. Made for San Francisco neighborhoods with ❤️
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
