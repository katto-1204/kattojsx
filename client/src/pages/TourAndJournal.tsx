import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft, BookOpen, Plane, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EducationalTour } from "@/components/sections/EducationalTour";
import { Journal } from "@/components/sections/Journal";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { useTheme } from "@/components/theme-provider";

export default function TourAndJournal() {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="rounded-full gap-2 font-bold">
              <ArrowLeft className="w-4 h-4" />
              Back to Portfolio
            </Button>
          </Link>

          <nav className="hidden sm:flex items-center gap-2">
            <a
              href="#tour"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/50 hover:text-blue-500 transition-colors"
            >
              <Plane className="w-3.5 h-3.5 text-blue-500" />
              Educ Tour
            </a>
            <a
              href="#journal"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-border/60 hover:border-blue-500/50 hover:text-blue-500 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-500" />
              Journal
            </a>
          </nav>

          <button
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-9 h-9 rounded-full border border-border/60 flex items-center justify-center hover:bg-muted transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex flex-col w-full overflow-x-clip">
        <ParallaxLayer offset={28}>
          <EducationalTour />
        </ParallaxLayer>
        <ParallaxLayer offset={34}>
          <Journal />
        </ParallaxLayer>
      </main>
    </div>
  );
}
