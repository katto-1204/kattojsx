import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/components/theme-provider";
import { isAnimationsEnabled } from "@/lib/motion";

interface AppleGreetingProps {
  onComplete: () => void;
}

const ROLES = [
  {
    article: "a",
    text: "Full-Stack Developer.",
    gradient: "from-white via-blue-200 to-blue-400",
  },
  {
    article: "a",
    text: "Visual Designer.",
    gradient: "from-white via-indigo-200 to-blue-400",
  },
  {
    article: "a",
    text: "Creative 3D Builder.",
    gradient: "from-white via-blue-100 to-blue-500",
  },
] as const;

// Smooth single-stroke calligraphic "hello" ribbon (Apple iMac / macOS welcome style)
const HELLO_CURSIVE_PATH =
  "M 44 94 C 66 78, 86 42, 92 22 C 95 13, 81 13, 75 26 C 67 45, 60 88, 56 116 C 63 94, 78 74, 94 74 C 107 74, 109 88, 105 106 C 103 115, 113 118, 126 110 C 143 100, 161 88, 160 79 C 159 71, 144 72, 136 84 C 129 95, 133 114, 149 116 C 166 118, 184 96, 198 64 C 209 39, 214 20, 206 16 C 197 13, 188 34, 183 66 C 179 92, 179 115, 194 116 C 210 117, 229 95, 243 64 C 254 39, 259 20, 251 16 C 242 13, 233 34, 228 66 C 224 92, 225 115, 240 116 C 256 117, 272 104, 282 88 C 289 77, 306 72, 316 82 C 325 91, 321 113, 304 116 C 287 119, 276 105, 280 90 C 284 76, 304 73, 315 84 C 323 92, 336 91, 350 82";

const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

export function AppleGreeting({ onComplete }: AppleGreetingProps) {
  const { palette } = useTheme();
  const [stage, setStage] = useState<"hello" | "intro" | "outro">("hello");
  const [roleIndex, setRoleIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  const finish = useCallback(() => {
    setExiting((prev) => {
      if (prev) return true;
      window.setTimeout(onComplete, 620);
      return true;
    });
  }, [onComplete]);

  useEffect(() => {
    if (!isAnimationsEnabled()) {
      setStage("intro");
      const t = window.setTimeout(finish, 900);
      return () => window.clearTimeout(t);
    }

    const timers: number[] = [];
    // Beat 1: Apple handwritten "hello" stroke draws & breathes (0 -> 1.45s)
    timers.push(window.setTimeout(() => setStage("intro"), 1450));
    // Beat 2: "Hi, I'm Cat, and I'm a ___" cycles smoothly across 3 roles
    timers.push(window.setTimeout(() => setRoleIndex(1), 2750));
    timers.push(window.setTimeout(() => setRoleIndex(2), 3950));
    // Beat 3: Soft Apple welcome beat & unblur reveal into live portfolio
    timers.push(window.setTimeout(() => setStage("outro"), 5150));
    timers.push(window.setTimeout(finish, 6050));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [finish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finish]);

  const activeRole = ROLES[roleIndex];

  return (
    <motion.div
      role="dialog"
      aria-label="Welcome greeting"
      onClick={finish}
      initial={{ opacity: 1 }}
      animate={{
        opacity: exiting ? 0 : 1,
        scale: exiting ? 1.03 : 1,
      }}
      transition={{ duration: 0.62, ease: APPLE_EASE }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 select-none cursor-pointer overflow-hidden ${
        exiting ? "pointer-events-none" : ""
      }`}
      style={{
        backgroundColor: "rgba(3, 6, 14, 0.56)",
        backdropFilter: exiting ? "blur(0px)" : "blur(24px) saturate(160%)",
        WebkitBackdropFilter: exiting ? "blur(0px)" : "blur(24px) saturate(160%)",
        transition: "backdrop-filter 620ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-backdrop-filter 620ms cubic-bezier(0.22, 1, 0.36, 1)",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Manrope", system-ui, sans-serif',
      }}
    >
      {/* Soft Apple Intelligence ambient prism aura behind the greeting (pure radial gradients) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 52% 42% at 50% 48%, rgba(${palette.glowRgb}, 0.22) 0%, rgba(125, 211, 252, 0.08) 42%, transparent 74%)`,
        }}
      />

      {/* Subtle Apple-style edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 48%, rgba(0, 0, 0, 0.52) 100%)",
        }}
      />

      {/* Center Stage */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center justify-center text-center min-h-[240px]">
        <AnimatePresence mode="wait">
          {stage === "hello" && (
            <motion.div
              key="hello-script"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.96 }}
              transition={{ duration: 0.45, ease: APPLE_EASE }}
              className="flex flex-col items-center justify-center"
            >
              <svg
                viewBox="24 6 346 124"
                className="w-[240px] sm:w-[330px] md:w-[400px] h-auto overflow-visible"
                aria-label="hello"
              >
                <defs>
                  <linearGradient id="apple-hello-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor={palette.bright} />
                  </linearGradient>
                </defs>
                <motion.path
                  d={HELLO_CURSIVE_PATH}
                  fill="none"
                  stroke="url(#apple-hello-stroke)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.35 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.05, ease: [0.37, 0, 0.63, 1] }}
                />
              </svg>
            </motion.div>
          )}

          {stage === "intro" && (
            <motion.div
              key="intro-sequence"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.52, ease: APPLE_EASE }}
              className="flex flex-col items-center justify-center gap-2 sm:gap-3"
            >
              {/* Primary Apple Keynote Greeting Line */}
              <h1
                className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.035em] text-white/95 leading-[1.1]"
                style={{
                  fontFamily:
                    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Manrope", system-ui, sans-serif',
                }}
              >
                Hi, I&apos;m <span className="text-white font-bold">Cat</span>,
              </h1>

              {/* Kinetic Role Reveal Line: "and I'm a [____]" */}
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-3.5 text-2xl sm:text-5xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.15]">
                <span className="text-white/55">and I&apos;m {activeRole.article}</span>

                <span className="relative inline-flex items-center justify-center overflow-hidden h-[1.28em] px-1">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeRole.text}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.42, ease: APPLE_EASE }}
                      className={`inline-block bg-gradient-to-r ${activeRole.gradient} bg-clip-text text-transparent font-bold`}
                    >
                      {activeRole.text}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </div>

              {/* Minimal Apple-style progress indicator dots */}
              <div className="mt-6 flex items-center gap-2">
                {ROLES.map((r, idx) => (
                  <span
                    key={r.text}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: idx === roleIndex ? 22 : 6,
                      backgroundColor:
                        idx === roleIndex ? palette.bright : "rgba(255, 255, 255, 0.24)",
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {stage === "outro" && (
            <motion.div
              key="outro-welcome"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.45, ease: APPLE_EASE }}
              className="flex flex-col items-center gap-2"
            >
              <p
                className="text-2xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-white"
                style={{
                  fontFamily:
                    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Manrope", system-ui, sans-serif',
                }}
              >
                Welcome to my portfolio.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Bottom Skip Hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0 : 0.55 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="fixed bottom-7 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-wide text-white/60"
      >
        Click anywhere to enter
      </motion.div>
    </motion.div>
  );
}
