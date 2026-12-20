import { lazy, Suspense, useEffect, useState } from "react";
import { Switch, Route, useLocation } from "wouter";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { useAnimations } from "@/lib/motion";
import Home from "@/pages/Home";

const Cebu = lazy(() => import("@/pages/Cebu"));
const Bohol = lazy(() => import("@/pages/Bohol"));
const InCode = lazy(() => import("@/pages/InCode"));
const BeyondCode = lazy(() => import("@/pages/BeyondCode"));
const TourAndJournal = lazy(() => import("@/pages/TourAndJournal"));
const Resume = lazy(() => import("@/pages/Resume"));
const Bentolio = lazy(() => import("@/pages/Bentolio"));
const Win98Bento = lazy(() => import("@/pages/Win98Bento"));
const AllWorks = lazy(() => import("@/pages/AllWorks"));
const NotFound = lazy(() => import("@/pages/not-found"));

const ROUTE_TITLES: Record<string, string> = {
  "/": "Katto.jsx — Catherine Arnado | Full-Stack & AI Engineer",
  "/works": "All Works — Katto.jsx",
  "/bentolio": "Bentolio — Katto.jsx",
  "/bento": "Bentolio — Katto.jsx",
  "/win98": "Katto98.exe — Retro Desktop",
  "/cv": "Resume / CV — Catherine Arnado",
  "/resume": "Resume / CV — Catherine Arnado",
  "/tour-journal": "Educ Tour & Journal — Katto.jsx",
  "/cebu": "Cebu Journal — Katto.jsx",
  "/bohol": "Bohol Journal — Katto.jsx",
  "/incode": "In Code — Katto.jsx",
  "/beyondcode": "Beyond Code — Katto.jsx",
};

function PageFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

function Router() {
  const [location] = useLocation();
  const [crtFlash, setCrtFlash] = useState(false);

  useEffect(() => {
    document.title = ROUTE_TITLES[location] || "Katto.jsx — Catherine Arnado";
    if (location === "/win98") {
      setCrtFlash(true);
      const id = window.setTimeout(() => setCrtFlash(false), 320);
      return () => clearTimeout(id);
    }
  }, [location]);

  return (
    <>
      {/* Nostalgic CRT flicker curtain when entering /win98 */}
      {crtFlash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[260] pointer-events-none bg-black/80"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 3px)",
          }}
        />
      )}
      <Suspense fallback={<PageFallback />}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Switch location={location}>
              <Route path="/" component={Home} />
              <Route path="/tour-journal" component={TourAndJournal} />
              <Route path="/cebu" component={Cebu} />
              <Route path="/bohol" component={Bohol} />
              <Route path="/incode" component={InCode} />
              <Route path="/beyondcode" component={BeyondCode} />
              <Route path="/cv" component={Resume} />
              <Route path="/resume" component={Resume} />
              <Route path="/bentolio" component={Bentolio} />
              <Route path="/bento" component={Bentolio} />
              <Route path="/win98" component={Win98Bento} />
              <Route path="/works" component={AllWorks} />
              <Route component={NotFound} />
            </Switch>
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </>
  );
}

function LiveRegionAnnouncer() {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const onAnnounce = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setMsg(detail);
    };
    window.addEventListener("katto-announce", onAnnounce);
    return () => window.removeEventListener("katto-announce", onAnnounce);
  }, []);
  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {msg}
    </div>
  );
}

function App() {
  const { enabled: animationsEnabled } = useAnimations();

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion={animationsEnabled ? "user" : "always"}>
        <TooltipProvider>
          <LiveRegionAnnouncer />
          <CustomCursor />
          <Toaster />
          <Router />
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;
