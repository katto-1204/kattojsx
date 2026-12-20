import { lazy, Suspense } from "react";
import { Switch, Route } from "wouter";
import { MotionConfig } from "framer-motion";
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

function PageFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/tour-journal" component={TourAndJournal} />
        <Route path="/cebu" component={Cebu} />
        <Route path="/bohol" component={Bohol} />
        <Route path="/incode" component={InCode} />
        <Route path="/beyondcode" component={BeyondCode} />
        <Route path="/cv" component={Resume} />
        <Route path="/bentolio" component={Bentolio} />
        <Route path="/bento" component={Bentolio} />
        <Route path="/win98" component={Win98Bento} />
        <Route path="/works" component={AllWorks} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  const { enabled: animationsEnabled } = useAnimations();

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion={animationsEnabled ? "user" : "always"}>
        <TooltipProvider>
          <CustomCursor />
          <Toaster />
          <Router />
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;
