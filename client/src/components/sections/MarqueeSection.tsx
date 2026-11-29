const marqueeText =
  "A Creative Full Stack Dev - Software - Pubmats - Shirt Layouts - LogoFolio - Team Rosters - Background animation";

export function MarqueeSection() {
  return (
      <section id="marquee" className="relative h-[380px] sm:h-[440px] my-10 flex items-center justify-center overflow-x-clip overflow-y-visible">
        {/* Royal Blue Marquee (Diagonal 1) — pure CSS GPU-composited marquee */}
        <div className="absolute w-[200%] left-1/2 -translate-x-1/2 h-16 bg-blue-600 flex items-center rotate-[-12deg] z-10 shadow-2xl overflow-hidden border-y border-white/25">
          <div
            className="marquee-track whitespace-nowrap"
            style={{ ["--marquee-duration" as string]: "22s" }}
          >
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="text-2xl md:text-4xl font-display font-black text-white px-8 flex items-center uppercase tracking-tighter"
              >
                {marqueeText} <span className="mx-8 text-white/40 text-xl flex items-center">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* Crisp White & Blue Marquee (Diagonal 2) */}
        <div className="absolute w-[200%] left-1/2 -translate-x-1/2 h-16 bg-white flex items-center rotate-[8deg] z-20 shadow-2xl overflow-hidden border-y border-blue-500/30">
          <div
            className="marquee-track-reverse whitespace-nowrap"
            style={{ ["--marquee-duration" as string]: "26s" }}
          >
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="text-2xl md:text-4xl font-display font-black text-blue-600 px-8 flex items-center uppercase tracking-tighter"
              >
                {marqueeText} <span className="mx-8 text-blue-400/50 text-xl flex items-center">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* Center Intersection Glow — lightweight radial gradient */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div
            className="w-80 h-80 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)" }}
          />
        </div>
      </section>
      );
}
