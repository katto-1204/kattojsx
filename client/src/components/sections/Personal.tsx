import { motion } from "framer-motion";
import { BentoGrid } from "@/components/sections/BentoGrid";
import TechText from "@/components/ui/TechText";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { BlurText } from "@/components/ui/BlurText";

export function Personal() {
  return (
    <section id="personal" className="py-20 sm:py-28 container max-w-7xl mx-auto px-5 sm:px-6 relative overflow-hidden">
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14"
      >
        <div className="flex-1 min-w-0">
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-blue-600 dark:text-sky-400 mb-1">
            <DecryptedText text="[ about me ]" />
          </span>
          <h1 className="w-full h-[76px] sm:h-[96px] md:h-[110px] text-foreground">
            <TechText
              text="PERSONAL PROFILE"
              fontFamily="'Syne', sans-serif"
              fontWeight={800}
              fontSize={72}
              align="left"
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
        </div>

        <p className="text-sm sm:text-base text-muted-foreground max-w-md font-medium leading-relaxed">
          <BlurText text="Developer by architecture, visual designer by instinct — shipping expressive interfaces and scalable full-stack products from Davao City." />
        </p>
      </motion.div>

      <div className="grid gap-6 lg:gap-7 lg:grid-cols-12 items-stretch">
        {/* Left: Upgraded Bento Grid (8 cols) */}
        <div className="lg:col-span-8 flex flex-col">
          <BentoGrid />
        </div>

        {/* Right: Invisible Lanyard Dock Slot (4 cols) — holds space for the 3D lanyard with zero box or text behind it */}
        <div
          id="personal-lanyard-slot"
          aria-hidden="true"
          className="lg:col-span-4 min-h-[420px] sm:min-h-[480px] relative pointer-events-none"
        />
      </div>
    </section>
  );
}
