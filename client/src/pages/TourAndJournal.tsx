import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ArrowRight, BookOpen, Plane, PlaneLanding, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EducationalTour } from "@/components/sections/EducationalTour";
import { Journal } from "@/components/sections/Journal";
import { ParallaxLayer } from "@/components/ui/ParallaxLayer";
import { useTheme } from "@/components/theme-provider";
import BoardingPass from "@/components/pinui/BoardingPass";
import type { Flight } from "@/components/pinui/boarding-pass-layout";

const BOARDED_SESSION_KEY = "katto-tour-boarded";

const DEPARTURE_FLIGHT: Flight = {
  from: {
    code: "DVO",
    city: "Davao City",
    airport: "Francisco Bangoy Intl",
    time: "06:30 AM",
    date: "Nov 19, Wed",
  },
  to: {
    code: "CEB",
    city: "Cebu & Bohol",
    airport: "Mactan-Cebu Intl",
    time: "07:45 AM",
    date: "Nov 19, Wed",
  },
  duration: "1 hour 15 minutes",
  stops: "Direct",
  boarding: "06:00 AM",
  terminal: "T1",
  gate: "G04",
  flight: "5J596",
  passenger: "Catherine Arnado",
  seat: "12A",
  cabin: "BSIT Tour",
};

const RETURN_FLIGHT: Flight = {
  from: {
    code: "TAG",
    city: "Bohol & Cebu",
    airport: "Panglao / Mactan Intl",
    time: "08:15 PM",
    date: "Nov 22, Sat",
  },
  to: {
    code: "DVO",
    city: "Davao City",
    airport: "Davao Intl Airport",
    time: "09:30 PM",
    date: "Nov 22, Sat",
  },
  duration: "1 hour 15 minutes",
  stops: "Direct",
  boarding: "07:45 PM",
  terminal: "T1",
  gate: "B02",
  flight: "5J599",
  passenger: "Catherine Arnado",
  seat: "12A",
  cabin: "BSIT Tour",
};

type TourStage = "boarding" | "arrived-tour" | "tour" | "returning" | "touchdown";

export default function TourAndJournal() {
  const { theme, setTheme, palette } = useTheme();
  const [, setLocation] = useLocation();
  const resolvedTheme: "light" | "dark" = theme === "light" ? "light" : "dark";
  const timerRef = useRef<number | null>(null);

  const [stage, setStage] = useState<TourStage>(() => {
    if (typeof window === "undefined") return "boarding";
    try {
      return window.sessionStorage.getItem(BOARDED_SESSION_KEY) === "1" ? "tour" : "boarding";
    } catch {
      return "boarding";
    }
  });

  useEffect(() => {
    window.scrollTo({ top: 0 });
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const enterTourImmediately = useCallback(() => {
    try {
      window.sessionStorage.setItem(BOARDED_SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setStage("tour");
    window.scrollTo({ top: 0 });
  }, []);

  const exitToPortfolioImmediately = useCallback(() => {
    try {
      window.sessionStorage.removeItem(BOARDED_SESSION_KEY);
    } catch {
      // ignore
    }
    setLocation("/");
  }, [setLocation]);

  const handleDepartureComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(BOARDED_SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setStage("arrived-tour");
    timerRef.current = window.setTimeout(() => {
      setStage("tour");
      window.scrollTo({ top: 0 });
    }, 1150);
  }, []);

  const handleReturnComplete = useCallback(() => {
    setStage("touchdown");
    try {
      window.sessionStorage.removeItem(BOARDED_SESSION_KEY);
    } catch {
      // ignore
    }
    timerRef.current = window.setTimeout(() => {
      setLocation("/");
    }, 1800);
  }, [setLocation]);

  // 1. DEPARTURE GATE (before entering Cebu & Bohol Educational Tour)
  if (stage === "boarding" || stage === "arrived-tour") {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={exitToPortfolioImmediately}
            className="rounded-full gap-2 font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolio
          </Button>

          <button
            type="button"
            onClick={enterTourImmediately}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <span>Skip Boarding</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </header>

        {/* Center Boarding Pass Stage */}
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-8">
          <AnimatePresence mode="wait">
            {stage === "boarding" ? (
              <motion.div
                key="departure-pass"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center text-center w-full max-w-xl"
              >
                <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mb-2">
                  BOARD YOUR FLIGHT
                </h1>
                <p className="text-sm text-muted-foreground max-w-md mb-8">
                  Pull and release the perforated stub below to launch the plane and enter the Cebu &amp; Bohol Educational Tour.
                </p>

                <BoardingPass
                  flight={DEPARTURE_FLIGHT}
                  theme={resolvedTheme}
                  sound={true}
                  hintText="Pull & release the stub to launch to Cebu & Bohol"
                  doneText="5J596 in the air · Arriving in Cebu & Bohol"
                  hideReprint
                  onFlightComplete={handleDepartureComplete}
                />
              </motion.div>
            ) : (
              <motion.div
                key="arrived-cebu"
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center text-center"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-5 border border-white/15"
                  style={{
                    backgroundColor: `rgba(${palette.glowRgb}, 0.12)`,
                    boxShadow: `0 0 14px rgba(${palette.glowRgb}, 0.14)`,
                  }}
                >
                  <PlaneLanding className="w-8 h-8" style={{ color: palette.bright }} />
                </div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-muted-foreground mb-2">
                  MACTAN-CEBU INTERNATIONAL AIRPORT
                </span>
                <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight">
                  WELCOME TO CEBU &amp; BOHOL
                </h2>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <div className="h-8" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStage("returning")}
            className="rounded-full gap-2 font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolio
          </Button>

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
            className="w-9 h-9 rounded-full border border-border/60 flex items-center justify-center hover:bg-muted transition-colors cursor-pointer"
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

      {/* 2. RETURN FLIGHT & TOUCHDOWN DAVAO AIRPORT OVERLAY */}
      <AnimatePresence>
        {(stage === "returning" || stage === "touchdown") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-background/96 backdrop-blur-2xl flex flex-col justify-between overflow-y-auto"
          >
            <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between gap-4">
              {stage === "returning" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStage("tour")}
                  className="rounded-full gap-2 font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Stay in Tour
                </Button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={exitToPortfolioImmediately}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <span>Skip Flight</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </header>

            <div className="flex-1 flex flex-col items-center justify-center px-5 py-8">
              <AnimatePresence mode="wait">
                {stage === "returning" ? (
                  <motion.div
                    key="return-pass"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35 }}
                    className="flex flex-col items-center text-center w-full max-w-xl"
                  >
                    <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mb-2">
                      FLY BACK TO DAVAO
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-md mb-8">
                      Tear and release the return pass to fly home to Davao International Airport.
                    </p>

                    <BoardingPass
                      flight={RETURN_FLIGHT}
                      theme={resolvedTheme}
                      sound={true}
                      mode="landing"
                      hintText="Pull & release the stub to fly back to Davao"
                      doneText="TOUCHDOWN · DAVAO AIRPORT"
                      hideReprint
                      onFlightComplete={handleReturnComplete}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="touchdown-davao"
                    initial={{ opacity: 0, scale: 0.92, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center text-center max-w-2xl"
                  >
                    <div
                      className="w-18 h-18 rounded-full flex items-center justify-center mb-6 border border-white/15"
                      style={{
                        backgroundColor: `rgba(${palette.glowRgb}, 0.14)`,
                        boxShadow: `0 0 16px rgba(${palette.glowRgb}, 0.16)`,
                      }}
                    >
                      <PlaneLanding className="w-9 h-9" style={{ color: palette.bright }} />
                    </div>
                    <span
                      className="font-mono text-xs font-bold uppercase tracking-[0.3em] mb-3"
                      style={{ color: palette.bright }}
                    >
                      FLIGHT 5J599 · DVO ARRIVED
                    </span>
                    <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-none">
                      TOUCHDOWN DAVAO AIRPORT
                    </h2>
                    <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Francisco Bangoy International Airport · Returning to Portfolio
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="h-8" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
