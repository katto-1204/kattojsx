import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";

const buffets = [
  { name: "Local Buffet Spot", location: "Tagbilaran City" },
  { name: "Resort Buffet", location: "Panglao" },
];

const companies = [
  {
    name: "Tagbilaran 911",
    color: "from-green-500 to-emerald-300",
    logo: "/assets/companylogo/CDRRMO.webp",
  },
];

const boholGalleryDay4: string[] = [
  "/assets/cebubohol/day4/image copy 2.webp",
  "/assets/cebubohol/day4/image copy 3.webp",
  "/assets/cebubohol/day4/image copy 4.webp",
  "/assets/cebubohol/day4/image copy 5.webp",
  "/assets/cebubohol/day4/image copy 6.webp",
  "/assets/cebubohol/day4/image copy 7.webp",
  "/assets/cebubohol/day4/image copy 8.webp",
  "/assets/cebubohol/day4/image copy 9.webp",
  "/assets/cebubohol/day4/image copy 10.webp",
  "/assets/cebubohol/day4/image copy 11.webp",
  "/assets/cebubohol/day4/image copy 12.webp",
  "/assets/cebubohol/day4/image copy 13.webp",
  "/assets/cebubohol/day4/image copy 14.webp",
  "/assets/cebubohol/day4/image copy 15.webp",
  "/assets/cebubohol/day4/image copy 16.webp",
  "/assets/cebubohol/day4/image copy.webp",
  "/assets/cebubohol/day4/image.webp",
];

const reversedBoholGallery = [...boholGalleryDay4].reverse();

const boholDays = [
  {
    day: 4,
    dateLabel: "November 22, 2025",
    photoCount: boholGalleryDay4.length,
  },
];

const BoholPage = () => {
  const [, setLocation] = useLocation();
  const [showLoading, setShowLoading] = useState(false);
  const [loadingDay, setLoadingDay] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedImage && selectedDay === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedImage) setSelectedImage(null);
        else setSelectedDay(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedImage, selectedDay]);

  const openDayGallery = (day: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setLoadingDay(day);
    setShowLoading(true);
    timerRef.current = window.setTimeout(() => {
      setShowLoading(false);
      setSelectedDay(day);
    }, 550);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* DAY loading screen */}
      <AnimatePresence>
        {showLoading && loadingDay !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <h1 className="text-8xl md:text-9xl font-display font-black gradient-text">
                DAY {loadingDay}
              </h1>
              <div className="mt-8 w-48 h-1 bg-border mx-auto rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full origin-left"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Overlay */}
      <AnimatePresence>
        {selectedDay !== null && (
          <motion.div
            className="fixed inset-0 z-40 bg-background/95 backdrop-blur-md overflow-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="min-h-screen py-10 px-6">
              <div className="max-w-7xl mx-auto">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-5xl md:text-6xl font-display font-black text-orange-500 drop-shadow-[0_0_20px_rgba(249,115,22,0.5)]">
                      DAY {selectedDay}
                    </h2>
                    <p className="mt-2 text-sm uppercase tracking-[0.3em] text-muted-foreground">
                      Bohol Tour Gallery
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => openDayGallery(4)}
                        className="px-4 py-1 rounded-full text-xs font-mono border bg-primary text-primary-foreground border-primary"
                      >
                        Day 4
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedDay(null)}
                    aria-label="Close gallery"
                    className="p-2 rounded-full border border-border hover:bg-muted"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Seamless pure-CSS GPU-composited marquees */}
                <div className="space-y-8 overflow-hidden pt-4">
                  <div className="overflow-hidden marquee-hover-pause">
                    <div className="marquee-track gap-6" style={{ ["--marquee-duration" as string]: "48s" }}>
                      {[...boholGalleryDay4, ...boholGalleryDay4].map((img, idx) => (
                        <div
                          key={`top-${idx}`}
                          className="flex-shrink-0 w-[320px] h-[220px] md:w-[420px] md:h-[280px] rounded-2xl overflow-hidden glass cursor-pointer transition-transform duration-300 hover:scale-105"
                          onClick={() => setSelectedImage(img)}
                        >
                          <img src={img} alt="Bohol Day 4" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-hidden marquee-hover-pause">
                    <div className="marquee-track-reverse gap-6" style={{ ["--marquee-duration" as string]: "54s" }}>
                      {[...reversedBoholGallery, ...reversedBoholGallery].map((img, idx) => (
                        <div
                          key={`bottom-${idx}`}
                          className="flex-shrink-0 w-[280px] h-[190px] md:w-[360px] md:h-[240px] rounded-2xl overflow-hidden glass cursor-pointer transition-transform duration-300 hover:scale-105"
                          onClick={() => setSelectedImage(img)}
                        >
                          <img src={img} alt="Bohol Day 4" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 25% 40%, rgba(249,115,22,0.18) 0%, transparent 50%), radial-gradient(circle at 78% 65%, rgba(220,38,38,0.14) 0%, transparent 50%)",
          }}
        />
        <div className="relative z-10 text-center px-6">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="text-7xl md:text-9xl font-display font-black mb-4 text-orange-500 drop-shadow-[0_0_24px_rgba(249,115,22,0.5)]"
          >
            BOHOL
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-xl text-muted-foreground"
          >
            November 22, 2025
          </motion.p>
          <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
            <motion.button
              onClick={() => setLocation("/tour-journal")}
              className="px-6 py-3 glass rounded-full hover:bg-primary/20 transition-colors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              whileHover={{ scale: 1.05 }}
            >
              Back to Tour &amp; Journal
            </motion.button>
            <motion.button
              onClick={() => setLocation("/")}
              className="px-6 py-3 glass rounded-full hover:bg-primary/20 transition-colors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              whileHover={{ scale: 1.05 }}
            >
              Portfolio Home
            </motion.button>
          </div>
        </div>
      </section>

      {/* Vertical Timeline with Days */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="text-4xl font-display font-bold gradient-text mb-16 text-center"
          >
            Our Journey
          </motion.h2>

          <div className="flex gap-12">
            <div className="hidden md:flex flex-col items-center">
              <div className="relative h-[220px] w-1 bg-primary rounded-full">
                <div className="absolute left-1/2 -translate-x-1/2 top-0 w-6 h-6 rounded-full border-2 bg-primary border-primary" />
              </div>
            </div>

            <div className="flex-1 space-y-8">
              {boholDays.map((dayData, index) => (
                <motion.div
                  key={dayData.day}
                  initial={{ opacity: 0, x: 40, scale: 0.96 }}
                  whileInView={{ opacity: 1, x: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08, duration: 0.45, ease: "easeOut" }}
                  className="glass rounded-2xl p-8 cursor-pointer hover:glow-subtle transition-all"
                  whileHover={{ scale: 1.02, x: 8, transition: { duration: 0.25 } }}
                  onClick={() => openDayGallery(dayData.day)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="pill-solid mb-2 inline-block">Day {dayData.day}</span>
                      <h3 className="text-2xl font-display font-bold">{dayData.dateLabel}</h3>
                      <p className="text-muted-foreground mt-2">{dayData.photoCount} photos captured</p>
                    </div>
                    <div className="w-16 h-16 glass rounded-xl flex items-center justify-center">
                      <span className="text-3xl font-display font-black text-primary">D{dayData.day}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Buffets Section */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent to-primary/5 relative overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="text-4xl font-display font-bold gradient-text mb-12 text-center"
          >
            Buffets
          </motion.h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {buffets.map((buffet, index) => (
              <motion.div
                key={buffet.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.45 }}
                className="glass rounded-xl p-6 hover:glow-subtle transition-all"
                whileHover={{ scale: 1.04, y: -4, transition: { duration: 0.25 } }}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary-foreground">
                    <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3" />
                  </svg>
                </div>
                <h3 className="text-lg font-display font-bold mb-1">{buffet.name}</h3>
                <p className="text-muted-foreground text-sm">{buffet.location}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Companies Section */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="text-4xl font-display font-bold gradient-text mb-12 text-center"
          >
            Companies Visited
          </motion.h2>

          <div className="grid md:grid-cols-2 gap-6">
            {companies.map((company, index) => (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.45 }}
                className={`rounded-2xl bg-gradient-to-br ${company.color} p-1`}
                whileHover={{ scale: 1.03, y: -6, transition: { duration: 0.25 } }}
              >
                <div className="bg-background/90 rounded-xl p-8 h-full">
                  <div className="w-16 h-16 rounded-xl bg-background flex items-center justify-center mb-4 overflow-hidden">
                    <img
                      src={company.logo}
                      alt={company.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h3 className="text-xl font-display font-bold">{company.name}</h3>
                  <span className="mt-4 inline-block pill-outline text-sm">Bohol</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Image Viewer */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full"
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -top-10 right-0 text-white/80 hover:text-white text-sm uppercase tracking-[0.2em]"
              >
                Close
              </button>
              <div className="overflow-hidden rounded-3xl shadow-2xl border border-white/10">
                <img src={selectedImage} alt="Bohol tour photo" className="w-full h-full object-contain max-h-[80vh]" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BoholPage;
