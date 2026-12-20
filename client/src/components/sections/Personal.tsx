import { BentoGrid } from "@/components/sections/BentoGrid";

export function Personal() {
  return (
    <section
      id="personal"
      className="py-24 sm:py-32 container max-w-7xl mx-auto px-5 sm:px-6 relative overflow-hidden"
    >
      {/* Clean Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 mb-12 border-b border-border/60">
        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[0.94] text-foreground">
          About<span className="text-blue-500">.</span>
        </h2>

        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          I build maintainable full-stack and AI products with clear architecture, clean implementation, and practical user experience.
        </p>
      </div>

      <div className="grid gap-10 lg:gap-12 lg:grid-cols-12 items-stretch">
        {/* Left: Open Editorial About, Core Stack & Tools (8 cols — zero card boxes) */}
        <div className="lg:col-span-8">
          <BentoGrid />
        </div>

        {/* Right: Full-height Lanyard Rail reaching Tools + 3D Chip docked directly underneath */}
        <div className="lg:col-span-4 flex flex-col items-center pointer-events-none">
          <div
            id="personal-lanyard-slot"
            aria-hidden="true"
            className="w-full flex-1 min-h-[480px] sm:min-h-[540px] relative"
          />
          <div
            id="tools-logo-slot"
            aria-hidden="true"
            className="h-14 w-48 sm:w-56 mt-4 mb-2 shrink-0"
          />
        </div>
      </div>
    </section>
  );
}
