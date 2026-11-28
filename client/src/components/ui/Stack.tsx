import { motion, useMotionValue, useTransform } from "framer-motion";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import "./Stack.css";

function CardRotate({
  children,
  onSendToBack,
  sensitivity,
  disableDrag = false,
}: {
  children: React.ReactNode;
  onSendToBack: () => void;
  sensitivity: number;
  disableDrag?: boolean;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [45, -45]);
  const rotateY = useTransform(x, [-100, 100], [-45, 45]);

  function handleDragEnd(_: any, info: any) {
    if (Math.abs(info.offset.x) > sensitivity || Math.abs(info.offset.y) > sensitivity) {
      x.set(0);
      y.set(0);
      onSendToBack();
    } else {
      x.set(0);
      y.set(0);
    }
  }

  if (disableDrag) {
    return (
      <motion.div className="card-rotate-disabled" style={{ x: 0, y: 0 }}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className="card-rotate"
      style={{ x, y, rotateX, rotateY }}
      drag
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={0.6}
      whileTap={{ cursor: "grabbing" }}
      onDragEnd={handleDragEnd}
    >
      {children}
    </motion.div>
  );
}

export default function Stack({
  randomRotation = false,
  sensitivity = 200,
  cards = [],
  animationConfig = { stiffness: 260, damping: 20 },
  sendToBackOnClick = false,
  autoplay = false,
  autoplayDelay = 3000,
  pauseOnHover = false,
  mobileClickOnly = false,
  mobileBreakpoint = 768,
  onTopCardChange,
}: {
  randomRotation?: boolean;
  sensitivity?: number;
  cards?: React.ReactNode[];
  animationConfig?: { stiffness: number; damping: number };
  sendToBackOnClick?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
  mobileClickOnly?: boolean;
  mobileBreakpoint?: number;
  onTopCardChange?: (index: number) => void;
}) {
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const onTopCardChangeRef = useRef(onTopCardChange);
  onTopCardChangeRef.current = onTopCardChange;

  // Store only the ordering of original card indices so re-renders never wipe shuffle state!
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));

  useEffect(() => {
    setOrder((prev) => (prev.length === cards.length ? prev : cards.map((_, i) => i)));
  }, [cards.length]);

  // Deterministic per-card jitter instead of Math.random() inside render
  const randomOffsets = useMemo(
    () => cards.map((_, i) => (randomRotation ? ((i * 37) % 11) - 5 : 0)),
    [cards.length, randomRotation]
  );

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < mobileBreakpoint);
    checkMobile();
    window.addEventListener("resize", checkMobile, { passive: true });
    return () => window.removeEventListener("resize", checkMobile);
  }, [mobileBreakpoint]);

  const shouldDisableDrag = mobileClickOnly && isMobile;
  const shouldEnableClick = sendToBackOnClick || shouldDisableDrag;

  const sendToBack = useCallback((cardIndex: number) => {
    setOrder((prev) => {
      const pos = prev.indexOf(cardIndex);
      if (pos === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(pos, 1);
      next.unshift(moved);
      return next;
    });
  }, []);

  // Notify parent AFTER state updates (never inside setState updater)
  const topCardIndex = order.length ? order[order.length - 1] : -1;
  useEffect(() => {
    if (topCardIndex >= 0) {
      onTopCardChangeRef.current?.(topCardIndex);
    }
  }, [topCardIndex]);

  useEffect(() => {
    if (autoplay && order.length > 1 && !isPaused) {
      const interval = setInterval(() => {
        setOrder((prev) => {
          if (prev.length < 2) return prev;
          const next = [...prev];
          const top = next.pop()!;
          next.unshift(top);
          return next;
        });
      }, autoplayDelay);
      return () => clearInterval(interval);
    }
  }, [autoplay, autoplayDelay, order.length, isPaused]);

  return (
    <div
      className="stack-container"
      onMouseEnter={() => pauseOnHover && setIsPaused(true)}
      onMouseLeave={() => pauseOnHover && setIsPaused(false)}
    >
      {order.map((cardIdx, stackPos) => {
        const content = cards[cardIdx];
        if (content === undefined) return null;
        return (
          <CardRotate
            key={cardIdx}
            onSendToBack={() => sendToBack(cardIdx)}
            sensitivity={sensitivity}
            disableDrag={shouldDisableDrag}
          >
            <motion.div
              className="stack-card"
              onClick={() => shouldEnableClick && sendToBack(cardIdx)}
              animate={{
                rotateZ: (order.length - stackPos - 1) * 4 + (randomOffsets[cardIdx] ?? 0),
                scale: 1 + stackPos * 0.06 - order.length * 0.06,
                transformOrigin: "90% 90%",
              }}
              initial={false}
              transition={{
                type: "spring",
                stiffness: animationConfig.stiffness,
                damping: animationConfig.damping,
              }}
            >
              {content}
            </motion.div>
          </CardRotate>
        );
      })}
    </div>
  );
}
