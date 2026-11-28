import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Stack from "@/components/ui/Stack";
import { BookOpen, X, MapPin, Quote, ArrowRight, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";

const journalEntries = [
  {
    id: 1,
    image: "/assets/journal/2worldtech.webp",
    company: "WORLDTECH INFORMATION SOLUTIONS",
    observation: "Despite the small office space, the learnings we got filled the whole room. The discussion was still informative and engaging, especially when it came to real-world experiences in the IT industry. However, we did wish that the facilitator focused more on concrete insights, practical tips, and guidance on what truly matters in the field, particularly regarding how to obtain and prepare for prestigious certifications. While her personal experiences were relevant and not an issue, we hoped for a deeper dive into actionable steps and career-oriented advice that we could directly apply as students.",
    learning: "Everything is vulnerable. Even the biggest, most advanced, and high-budget websites are at risk of cyberattacks. This includes institutions we often assume are secure, such as our own school. Security is never absolute, and continuous improvement, awareness, and vigilance are essential in the digital world.",
    date: "Day 1 - Cebu City",
  },
  {
    id: 2,
    image: "/assets/journal/3codechum.webp",
    company: "CODECHUM",
    observation: "We genuinely loved the experience at CIT-U, where CODECHUM is based. The environment itself was inspiring, and it was refreshing to see people who are truly passionate about what they do, especially considering how young and driven they are. They were very encouraging and open about the use of AI, emphasizing moderation and responsibility rather than outright restriction. They even shared practical tools that they personally use, which could also be helpful for us as students. Overall, the session felt motivating and relatable. Gwapo si Kuya Xavier.",
    learning: "There is no shame in using AI as long as it is used responsibly. When handled properly, AI can be a powerful tool that enhances productivity, learning, and creativity rather than replacing critical thinking.",
    date: "Day 2 - Cebu IT Park",
  },
  {
    id: 3,
    image: "/assets/journal/4rivanit.webp",
    company: "RIVAN IT CEBU",
    observation: "So far, this company provided one of the most educational experiences because of the hands-on activities. The practical approach made the concepts much easier to understand, especially for our networking subject. Instead of just listening, we were able to actively participate, which made the learning more meaningful and memorable.",
    learning: "We learned how to connect and configure two telephones so that they can communicate with each other by properly setting up their ports. This gave us a clearer understanding of how networking concepts are applied in real-life scenarios.",
    date: "Day 2 - Hands-on Session",
  },
  {
    id: 4,
    image: "/assets/journal/6mata.webp",
    company: "MATA TECHNOLOGIES INC",
    observation: "Out of all the companies we visited, this one made me feel the most seen and appreciated. Everything they do aligns closely with the expertise I am currently building, which made the experience even more exciting. I love 3D, and seeing it applied professionally made me appreciate the field even more. I was also able to answer some of their questions confidently, which surprised me and boosted my confidence. They truly listened and engaged with us. They even mentioned the possibility of an internship, and although it might have been partly casual, Sir Owen did say that OJT could be done here and even fully remote.",
    learning: "VR is an incredibly powerful and exciting technology in this timeline, especially when used for simulations. It opens many possibilities for training, visualization, and immersive learning experiences across different industries.",
    date: "Day 3 - Innovation Hub",
  },
  {
    id: 5,
    image: "/assets/journal/5tarsier.webp",
    company: "TAGBILARAN 911",
    observation: "Although we were not able to visit TARSIER 117, we did get the chance to visit TAGBILARAN 911. It was interesting to see how an emergency response system operates behind the scenes. The facilities were modern and well-maintained, and their technology is clearly up to date. One notable feature was their high-resolution security cameras, which allow for detailed zooming and better monitoring.",
    learning: "Investing in good technology can save lives in many ways. Efficient systems, reliable equipment, and modern infrastructure play a critical role in emergency response and public safety.",
    date: "Day 4 - Public Safety",
  },
  {
    id: 6,
    image: "/assets/journal/1.webp",
    company: "CEBU–BOHOL TOUR JOURNAL",
    observation: "Four days across Cebu and Bohol brought classroom concepts to life — from cybersecurity and responsible AI to hands-on VoIP networking, 3D/VR mapping, and emergency response systems. Meeting real engineers and founders showed what building in the industry actually looks like.",
    learning: "The future of tech is hands-on, hybrid, and immersive. Combining strong engineering fundamentals with 3D/VR and design craft opens doors anywhere.",
    date: "Nov 19 – 22, 2025 • Cover",
  },
];

export function Journal() {
  const [topIndex, setTopIndex] = useState(journalEntries.length - 1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const currentEntry = journalEntries[topIndex] ?? journalEntries[0];

  useEffect(() => {
    if (!isModalOpen && !isZoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomed) setIsZoomed(false);
        else setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, isZoomed]);

  const stackCards = useMemo(
    () =>
      journalEntries.map((entry, i) => (
        <div
          key={entry.id}
          className="w-full h-full group/card relative overflow-hidden bg-zinc-900 rounded-[2rem]"
        >
          <img
            src={entry.image}
            alt={`journal-${i}`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="card-image group-hover/card:scale-105 transition-transform duration-700 object-cover w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-end p-8 text-center">
            <span className="text-[10px] font-black tracking-[0.4em] text-blue-500 mb-2 uppercase">
              {entry.date}
            </span>
            <h4 className="text-white font-black text-2xl mb-5 leading-tight uppercase tracking-tight">
              {entry.company}
            </h4>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(true);
              }}
              className="flex items-center gap-3 px-7 py-3.5 rounded-full bg-primary-gradient text-white font-black text-xs tracking-widest shadow-2xl hover:scale-105 transition-transform"
            >
              <BookOpen className="w-4 h-4" /> OPEN JOURNAL
            </button>
          </div>
        </div>
      )),
    []
  );

  return (
    <section id="journal" className="py-32 bg-background relative overflow-hidden">
      {/* Background Text */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full text-center pointer-events-none select-none overflow-hidden z-0 opacity-[0.05] dark:opacity-10">
        <span className="text-[18vw] font-black text-stroke uppercase leading-none inline-block whitespace-nowrap">
          JOURNAL
        </span>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 md:mb-16 text-center lg:text-left"
        >
          <h2 className="text-4xl md:text-6xl font-display font-black text-primary-gradient mb-4">
            Journal
          </h2>
          <p className="text-muted-foreground text-lg">
            Memories and reflections from the tour — Drag or tap cards to shuffle, click button to read
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center">
          {/* LEFT COLUMN: Responsive Stacked Cards */}
          <div className="flex items-center justify-center min-h-[390px] sm:min-h-[480px] lg:min-h-[560px] lg:justify-start">
            <div className="w-[270px] h-[340px] sm:w-[360px] sm:h-[450px] md:w-[420px] md:h-[520px] relative group/stack">
              <Stack
                randomRotation={false}
                sensitivity={120}
                sendToBackOnClick={true}
                onTopCardChange={setTopIndex}
                cards={stackCards}
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Content */}
          <div className="w-full">
            <div className="glass-strong rounded-3xl sm:rounded-[3rem] p-6 sm:p-10 md:p-14 border border-primary/10 relative overflow-hidden group min-h-[420px] sm:min-h-[520px] flex flex-col justify-center shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
              <div
                className="absolute -top-20 -right-20 w-80 h-80 rounded-full -z-10 pointer-events-none"
                style={{ background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)" }}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentEntry.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="space-y-7 sm:space-y-10"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-3 sm:mb-4">
                      <div className="w-8 h-px bg-primary/50" />
                      <span className="text-xs sm:text-sm font-black text-primary tracking-[0.25em] sm:tracking-[0.3em] uppercase">
                        {currentEntry.date}
                      </span>
                    </div>
                    <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-black leading-tight text-primary-gradient tracking-tighter uppercase break-words">
                      {currentEntry.company}
                    </h3>
                  </div>

                  <div className="space-y-6 sm:space-y-8">
                    <div className="relative">
                      <Quote className="absolute -top-8 -left-6 w-16 h-16 text-primary/5 -z-10" />
                      <h4 className="font-black text-xs tracking-widest text-muted-foreground uppercase mb-3">
                        Observation
                      </h4>
                      <p className="text-base sm:text-lg text-foreground/80 line-clamp-6 leading-relaxed font-medium">
                        {currentEntry.observation}
                      </p>
                    </div>

                    <div className="p-6 sm:p-8 rounded-2xl sm:rounded-[2rem] bg-primary/5 border border-primary/10 relative overflow-hidden group/learning">
                      <div className="absolute inset-0 bg-primary-gradient opacity-0 group-hover/learning:opacity-[0.03] transition-opacity" />
                      <h4 className="font-black text-xs tracking-widest text-primary uppercase mb-3">
                        Core Learning
                      </h4>
                      <p className="text-lg sm:text-xl text-foreground font-bold leading-relaxed italic tracking-tight">
                        "{currentEntry.learning}"
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="link"
                    className="p-0 text-primary hover:text-sky-400 font-black flex items-center gap-3 mt-2 text-lg sm:text-xl tracking-tighter"
                    onClick={() => setIsModalOpen(true)}
                  >
                    READ FULL ENTRY <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                  </Button>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* FULL ENTRY MODAL */}
      {createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/90 backdrop-blur-md"
                onClick={() => setIsModalOpen(false)}
              />

              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 16 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 16 }}
                className="relative w-full max-w-6xl bg-background border border-border rounded-[2rem] overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] z-10"
              >
                <button
                  onClick={() => {
                    setIsZoomed(false);
                    setIsModalOpen(false);
                  }}
                  aria-label="Close journal modal"
                  className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-black/60 border border-white/15 flex items-center justify-center text-white hover:bg-blue-600 transition-colors"
                >
                  <X size={20} />
                </button>

                {/* Full uncropped handwritten journal sheet viewer — no dark shadow overlay */}
                <div className="w-full md:w-[48%] bg-slate-950/90 border-b md:border-b-0 md:border-r border-border/50 p-4 sm:p-6 flex items-center justify-center relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsZoomed(true)}
                    className="group relative w-full h-full max-h-[42vh] md:max-h-[82vh] flex items-center justify-center cursor-zoom-in"
                    aria-label="Zoom journal sheet"
                  >
                    <img
                      src={currentEntry.image}
                      alt={currentEntry.company}
                      className="max-w-full max-h-[40vh] md:max-h-[80vh] w-auto h-auto object-contain rounded-xl shadow-2xl"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 border border-white/15 text-white text-[11px] font-mono uppercase tracking-wider opacity-85 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-3.5 h-3.5 text-sky-400" /> Zoom Sheet
                    </span>
                  </button>
                </div>

                {/* Readable full text column */}
                <div className="w-full md:w-[52%] p-6 sm:p-8 md:p-10 overflow-y-auto">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin size={16} className="text-primary shrink-0" />
                    <span className="text-xs sm:text-sm font-mono text-primary tracking-widest uppercase">
                      {currentEntry.date}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-primary-gradient mb-6 leading-tight pr-12 break-words">
                    {currentEntry.company}
                  </h3>

                  <div className="space-y-6 pb-4">
                    <div>
                      <h4 className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2.5">
                        Observations
                      </h4>
                      <p className="text-foreground/90 leading-relaxed text-base sm:text-lg">
                        {currentEntry.observation}
                      </p>
                    </div>

                    <div className="p-6 sm:p-7 rounded-3xl bg-primary/8 border border-primary/20">
                      <h4 className="text-xs font-black tracking-widest text-primary uppercase mb-2.5">
                        Core Learning
                      </h4>
                      <p className="text-foreground text-lg sm:text-xl font-medium leading-relaxed italic">
                        "{currentEntry.learning}"
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Fullscreen Zoomed Sheet Viewer */}
              {isZoomed && (
                <div
                  onClick={() => setIsZoomed(false)}
                  className="fixed inset-0 z-[10000] bg-black/95 flex items-center justify-center p-4 cursor-zoom-out"
                >
                  <button
                    onClick={() => setIsZoomed(false)}
                    aria-label="Close zoomed sheet"
                    className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
                  >
                    <X size={22} />
                  </button>
                  <img
                    src={currentEntry.image}
                    alt={`${currentEntry.company} full sheet`}
                    className="max-w-[95vw] max-h-[92vh] object-contain rounded-2xl shadow-2xl"
                  />
                </div>
              )}
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}
