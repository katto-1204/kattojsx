import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const WELCOME_SEEN_KEY = "katto_welcome_seen";

export function WelcomeScreen() {
  const [show, setShow] = useState(() => {
    if (typeof window === "undefined") return false;
    return !sessionStorage.getItem(WELCOME_SEEN_KEY);
  });

  useEffect(() => {
    if (!show) return;

    sessionStorage.setItem(WELCOME_SEEN_KEY, "1");

    let audio: HTMLAudioElement | null = null;
    try {
      audio = new Audio("/sfx/welcomesfx.mp3");
      audio.volume = 0.5;
      audio.play().catch(() => {});
    } catch {
      // ignore if audio fails
    }

    const timer = setTimeout(() => {
      setShow(false);
    }, 1400);

    return () => {
      clearTimeout(timer);
      if (audio) {
        audio.pause();
        audio = null;
      }
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] bg-gradient-to-br from-black via-zinc-950 to-black flex items-center justify-center overflow-hidden cursor-pointer"
          exit={{
            y: "-100%",
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          onClick={() => setShow(false)}
        >
          {/* Lightweight CSS radial glow & grid — zero extra WebGL context on initial load */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(rgba(249, 115, 22, 0.35) 1px, transparent 1px),
                linear-gradient(90deg, rgba(249, 115, 22, 0.35) 1px, transparent 1px)
              `,
              backgroundSize: "50px 50px",
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(249,115,22,0.22) 0%, rgba(220,38,38,0.08) 38%, transparent 72%)",
            }}
          />

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="w-full h-full flex flex-col items-center justify-center relative z-10"
          >
            <motion.div
              className="relative flex flex-col items-center justify-center"
              initial={{ scale: 0.88, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
            >
              {/* Main Logo Card */}
              <div className="relative bg-zinc-950/90 rounded-2xl px-6 py-6 sm:px-10 sm:py-8 md:px-12 md:py-10 border border-orange-500/35 shadow-[0_0_50px_rgba(249,115,22,0.25)] w-[90vw] max-w-xs sm:max-w-md md:max-w-lg overflow-hidden">
                {/* Shimmer Effect */}
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none"
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                />

                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 relative z-10 w-full justify-center">
                  <motion.div
                    className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/40"
                    initial={{ rotate: -90, scale: 0.6 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ delay: 0.15, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                  >
                    <img
                      src="/favicon%20(2).png"
                      alt="Katto Logo"
                      className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 object-contain"
                      draggable="false"
                    />
                  </motion.div>

                  <div className="flex flex-col items-center sm:items-start">
                    <motion.span
                      className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-white"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25, duration: 0.45 }}
                    >
                      KATTO
                    </motion.span>
                    <motion.span
                      className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-orange-500"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.38, duration: 0.45 }}
                    >
                      .JSX
                    </motion.span>
                  </div>
                </div>

                {[
                  { top: 0, left: 0, transform: "rotate(0deg)" },
                  { top: 0, right: 0, transform: "rotate(90deg)" },
                  { bottom: 0, right: 0, transform: "rotate(180deg)" },
                  { bottom: 0, left: 0, transform: "rotate(270deg)" },
                ].map((pos, i) => (
                  <div
                    key={i}
                    className="absolute w-3 h-3 border-t-2 border-l-2 border-orange-500"
                    style={pos}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Loading Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-900">
            <motion.div
              className="h-full bg-gradient-to-r from-orange-500 to-orange-600 origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.3, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
