import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import TechText from "@/components/ui/TechText";
import { BlurText } from "@/components/ui/BlurText";

type Variant = "square" | "landscape" | "portrait";

const PUBMAT_IMAGES: string[] = [
  "/assets/pubmats/_nipah virus_k.santos p dvm 5b.webp",
  "/assets/pubmats/cbj.webp",
  "/assets/pubmats/cetso birthday pubmat.webp",
  "/assets/pubmats/cetso media team.webp",
  "/assets/pubmats/dp blast.webp",
  "/assets/pubmats/equine rotaviral diarrhea_k.santos.webp",
  "/assets/pubmats/FINAL PROJECT PITCHING CET.webp",
  "/assets/pubmats/front.webp",
  "/assets/pubmats/gee pub.webp",
  "/assets/pubmats/gigi 23rd.webp",
  "/assets/pubmats/hello world.webp",
  "/assets/pubmats/image.webp",
  "/assets/pubmats/ITS TEACHERS DAY.webp",
  "/assets/pubmats/its.head.webp",
  "/assets/pubmats/its.pub.webp",
];

const MERCH_IMAGES: string[] = [
  "/assets/merch/CIPHERS.webp",
  "/assets/merch/entry 5 (red).webp",
  "/assets/merch/entry 6 (black).webp",
  "/assets/merch/entry 7 (black center).webp",
  "/assets/merch/image copy 2.webp",
  "/assets/merch/image copy 3.webp",
  "/assets/merch/image copy 4.webp",
  "/assets/merch/image copy 5.webp",
  "/assets/merch/image copy 6.webp",
  "/assets/merch/image copy 7.webp",
  "/assets/merch/image copy 8.webp",
  "/assets/merch/image copy 9.webp",
  "/assets/merch/image copy 10.webp",
  "/assets/merch/image copy 11.webp",
  "/assets/merch/image copy 12.webp",
  "/assets/merch/image copy.webp",
  "/assets/merch/image.webp",
  "/assets/merch/merch1.webp",
  "/assets/merch/merch2.webp",
  "/assets/merch/merch3.webp",
  "/assets/merch/merch4.webp",
  "/assets/merch/merch5.webp",
  "/assets/merch/merch7.webp",
  "/assets/merch/merch8.webp",
  "/assets/merch/merch9.webp",
  "/assets/merch/merch10.webp",
  "/assets/merch/merch12.webp",
  "/assets/merch/merch13.webp",
  "/assets/merch/merch14.webp",
];

const LOGO_IMAGES: string[] = [
  "/assets/logos/image copy 2.webp",
  "/assets/logos/image copy.webp",
  "/assets/logos/image.webp",
  "/assets/logos/logo1.webp",
  "/assets/logos/logo2.webp",
  "/assets/logos/logo3.webp",
  "/assets/logos/logo4.webp",
];

const TEAM_ROSTER_IMAGES: string[] = [
  "/assets/teamrosters/ban1.webp",
  "/assets/teamrosters/ban2.webp",
  "/assets/teamrosters/ban3.webp",
  "/assets/teamrosters/ban4.webp",
  "/assets/teamrosters/ban5.webp",
  "/assets/teamrosters/redzone (anothr banner).webp",
  "/assets/teamrosters/redzone (banner).webp",
  "/assets/teamrosters/ros1.webp",
  "/assets/teamrosters/ros2.webp",
  "/assets/teamrosters/ros3.webp",
];

const BACK_ANIM_MEDIA: string[] = [
  "/assets/backanim/backanim1.mp4",
  "/assets/backanim/backanim2.mp4",
  "/assets/backanim/backanim3.mp4",
  "/assets/backanim/BSIT ORIENTATION.mp4",
];

const categories: {
  title: string;
  desc: string;
  images: string[];
  variant: Variant;
  rows: 1 | 2;
}[] = [
  {
    title: "PUBMATS",
    desc: "Digital marketing, event promotions, and digital campaigns",
    images: PUBMAT_IMAGES,
    variant: "portrait",
    rows: 2,
  },
  {
    title: "SHIRT DESIGNS/MERCH",
    desc: "Apparel graphics and merchandise branding",
    images: MERCH_IMAGES,
    variant: "landscape",
    rows: 2,
  },
  {
    title: "LOGOFOLIO",
    desc: "Brand identity marks and logotypes",
    images: LOGO_IMAGES,
    variant: "square",
    rows: 1,
  },
  {
    title: "TEAM ROSTERS/BANNERS",
    desc: "Esports layouts and social headers",
    images: TEAM_ROSTER_IMAGES,
    variant: "landscape",
    rows: 2,
  },
  {
    title: "BACKGROUND ANIMATION",
    desc: "Motion graphics and loops",
    images: BACK_ANIM_MEDIA,
    variant: "landscape",
    rows: 1,
  },
];

// Only plays MP4 video loops while the row is visible in the viewport (0% CPU/GPU offscreen)
const LazyVideo = memo(({ src }: { src: string }) => {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "150px" }
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      className="w-full h-full object-cover"
      loop
      muted
      playsInline
      preload="metadata"
    />
  );
});
LazyVideo.displayName = "LazyVideo";

const VisualCard = memo(
  ({
    image,
    index,
    variant,
    onSelect,
  }: {
    image: string;
    index: number;
    variant: Variant;
    onSelect: (src: string) => void;
  }) => {
    const baseClasses =
      variant === "square"
        ? "w-[165px] h-[165px] sm:w-[220px] sm:h-[220px] md:w-[260px] md:h-[260px]"
        : variant === "portrait"
        ? "w-[155px] h-[220px] sm:w-[200px] sm:h-[280px] md:w-[230px] md:h-[320px]"
        : "w-[220px] h-[145px] sm:w-[280px] sm:h-[180px] md:w-[340px] md:h-[220px]";

    return (
      <div
        className={`group/card relative rounded-xl overflow-hidden shrink-0 cursor-pointer transition-[transform,opacity,box-shadow] duration-300 ease-out hover:scale-105 hover:-rotate-2 hover:z-30 hover:shadow-[0_20px_40px_rgba(0,0,0,0.35)] bg-zinc-900/40 ${baseClasses}`}
        onClick={() => onSelect(image)}
      >
        {image.endsWith(".mp4") ? (
          <LazyVideo src={image} />
        ) : (
          <img
            src={image}
            alt={`Artwork ${index + 1}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="absolute bottom-4 left-4">
            <span className="text-primary font-bold text-xs uppercase tracking-widest">
              {image.endsWith(".mp4") ? "MOTION" : "ARTWORK"}
            </span>
            <h4 className="text-white font-bold text-lg">NO. {index + 1}</h4>
          </div>
        </div>
      </div>
    );
  }
);
VisualCard.displayName = "VisualCard";

// Pure-CSS GPU-composited marquee — pauses smoothly on hover without jumping back to 0%
const MarqueeRow = memo(
  ({
    images,
    direction = "left",
    speed = 35,
    variant,
    onSelect,
  }: {
    images: string[];
    direction?: "left" | "right";
    speed?: number;
    variant: Variant;
    onSelect: (src: string) => void;
  }) => {
    const doubled = useMemo(() => [...images, ...images], [images]);

    return (
      <div className="overflow-hidden py-4 px-4 md:px-8 marquee-hover-pause">
        <div
          className={`gap-4 ${direction === "left" ? "marquee-track" : "marquee-track-reverse"}`}
          style={{ ["--marquee-duration" as string]: `${speed}s` }}
        >
          {doubled.map((img, i) => (
            <VisualCard
              key={`${i}-${img}`}
              image={img}
              index={i % images.length}
              variant={variant}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    );
  }
);
MarqueeRow.displayName = "MarqueeRow";

export function VisualPortfolio() {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxSrc(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxSrc]);

  return (
    <section id="visual" className="py-24 overflow-hidden relative">
      {/* Background Text */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full text-center pointer-events-none select-none overflow-hidden z-0 opacity-[0.03] dark:opacity-10">
        <span className="text-[18vw] font-black text-stroke uppercase leading-none inline-block whitespace-nowrap">
          VISUAL PORTFOLIO
        </span>
      </div>

      <div className="container mx-auto px-6 md:px-12 mb-20 text-center relative z-10">
        <h1 className="w-full h-[76px] sm:h-[96px] md:h-[112px] mb-2 text-foreground">
          <TechText
            text="VISUAL PORTFOLIO"
            fontFamily="'Brier', sans-serif"
            fontWeight={800}
            fontSize={72}
            align="center"
            accentColor="#38bdf8"
            reveal="letter"
            dashLength={4}
            dashGap={2}
            specks={15}
            intro="none"
            clickKick
            guides={false}
          />
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          <BlurText text="A curated collection of my graphic design works, ranging from digital marketing materials to brand identities." />
        </p>
      </div>

      <div className="space-y-24">
        {categories.map((cat, i) => {
          const baseDuration = Math.max(24, cat.images.length * 3.2);
          return (
            <div key={cat.title} className="relative">
              <div className="container mx-auto px-4 sm:px-6 md:px-12 mb-6 sm:mb-8 flex items-end justify-between z-30 relative">
                <div>
                  <h3 className="text-2xl sm:text-4xl md:text-5xl font-extrabold font-display uppercase tracking-tight drop-shadow-lg">
                    {cat.title}
                  </h3>
                  <p className="text-sm sm:text-lg md:text-xl text-muted-foreground font-semibold drop-shadow">
                    {cat.desc}
                  </p>
                </div>
                <span className="text-base md:text-lg font-mono border border-border px-4 py-2 rounded hidden md:block bg-background/80 z-40">
                  {cat.images.length} ITEMS
                </span>
              </div>

              <div className="pointer-events-none">
                <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-background via-background/60 to-transparent z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-background via-background/60 to-transparent z-10" />
              </div>

              <MarqueeRow
                images={cat.images}
                direction="left"
                speed={baseDuration + i * 2}
                variant={cat.variant}
                onSelect={setLightboxSrc}
              />

              {cat.rows === 2 && (
                <div className="mt-4">
                  <MarqueeRow
                    images={[...cat.images].reverse()}
                    direction="right"
                    speed={baseDuration + 6 + i * 2}
                    variant={cat.variant}
                    onSelect={setLightboxSrc}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Lightbox viewer — portaled to document.body so it always centers on the full viewport */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {lightboxSrc && (
          <motion.div
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxSrc(null)}
          >
            <motion.div
              className="relative max-w-5xl w-full"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setLightboxSrc(null)}
                className="absolute -top-10 right-0 text-white/80 hover:text-white text-sm uppercase tracking-[0.2em]"
              >
                Close
              </button>
              <div className="overflow-hidden rounded-3xl shadow-2xl border border-white/10 bg-black">
                {lightboxSrc.endsWith(".mp4") ? (
                  <video
                    src={lightboxSrc}
                    className="w-full h-full object-contain max-h-[80vh]"
                    autoPlay
                    loop
                    controls
                    playsInline
                  />
                ) : (
                  <img
                    src={lightboxSrc}
                    alt="Artwork preview"
                    className="w-full h-full object-contain max-h-[80vh]"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
