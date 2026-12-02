import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowUpRight, Building2, Camera, Calendar, MapPin, Utensils } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

interface Company {
  name: string;
  colors: string;
  location: "cebu" | "bohol";
  tag: string;
  logo?: string;
}

const companies: Company[] = [
  {
    name: "WorldTech Information Solutions",
    colors: "from-blue-600 to-white",
    location: "cebu",
    tag: "Cybersecurity & IT",
    logo: "/assets/companylogo/WORLDTECH INFORMATION SOLUTIONS.webp",
  },
  {
    name: "Rivan IT Cebu",
    colors: "from-sky-400 to-blue-800",
    location: "cebu",
    tag: "Networking & VoIP",
    logo: "/assets/companylogo/RIVAN IT CEBU.webp",
  },
  {
    name: "CodeChum",
    colors: "from-blue-500 to-white",
    location: "cebu",
    tag: "EdTech & AI",
    logo: "/assets/companylogo/codechum.webp",
  },
  {
    name: "Mata Technologies Inc",
    colors: "from-white to-slate-800",
    location: "cebu",
    tag: "3D & VR Mapping",
    logo: "/assets/companylogo/MATA TECHNOLOGIES INC.webp",
  },
  {
    name: "Tagbilaran 911",
    colors: "from-sky-400 to-blue-700",
    location: "bohol",
    tag: "Emergency Tech",
    logo: "/assets/companylogo/CDRRMO.webp",
  },
];

type Org = {
  name: string;
  colors: string;
  logo?: string;
};

const mainOrgs: Org[] = [
  {
    name: "HCDC",
    colors: "from-blue-600 to-sky-300",
    logo: "/assets/companylogo/Copy of HCDC Logo (PNG).webp",
  },
  {
    name: "BSIT",
    colors: "from-blue-500 to-cyan-400",
    logo: "/assets/companylogo/[BLACK] ITS LOGO.webp",
  },
  {
    name: "WATT",
    colors: "from-sky-500 to-blue-700",
    logo: "/assets/companylogo/watt.webp",
  },
];

const DESTINATIONS = [
  {
    id: "cebu" as const,
    name: "Cebu",
    daysLabel: "Days 1 – 3 • Nov 19 – 21, 2025",
    hotel: "BAI Hotel, Cebu City",
    photos: 53,
    visits: "4 Tech Companies",
    dining: "Somac, Buffet 101, Café Bai, Vikings",
    cover: "/assets/cebubohol/day1/image copy 2.webp",
    thumbs: [
      "/assets/cebubohol/day1/image copy 4.webp",
      "/assets/cebubohol/day2/image copy 5.webp",
      "/assets/cebubohol/day3/image copy 8.webp",
    ],
  },
  {
    id: "bohol" as const,
    name: "Bohol",
    daysLabel: "Day 4 • Nov 22, 2025",
    hotel: "Vista Suites Panglao, Bohol",
    photos: 17,
    visits: "Tagbilaran 911 Command Center",
    dining: "Tagbilaran & Panglao Resort Buffets",
    cover: "/assets/cebubohol/day4/image copy 4.webp",
    thumbs: [
      "/assets/cebubohol/day4/image copy 8.webp",
      "/assets/cebubohol/day4/image copy 9.webp",
      "/assets/cebubohol/day4/image copy 12.webp",
    ],
  },
];

const TOUR_STATS = [
  { icon: Calendar, value: "4 Days", label: "Nov 19 – 22, 2025" },
  { icon: MapPin, value: "2 Islands", label: "Cebu & Bohol" },
  { icon: Building2, value: "5 Visits", label: "Tech & Gov Hubs" },
  { icon: Camera, value: "70 Photos", label: "Curated Archive" },
];

export function EducationalTour() {
  const [activeLocation, setActiveLocation] = useState<"cebu" | "bohol">("cebu");
  const [, setLocation] = useLocation();
  const { palette } = useTheme();

  const filteredCompanies = companies.filter((c) => c.location === activeLocation);

  const handleNavigate = (loc: "cebu" | "bohol") => {
    window.scrollTo({ top: 0 });
    setLocation(`/${loc}`);
  };

  return (
    <section id="tour" className="py-16 sm:py-24 px-5 sm:px-6 relative z-[20] bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 sm:mb-12 text-center"
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold uppercase tracking-tight mb-3">
            Educational Tour 2025
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Exploring tech companies, real-world engineering teams, and coastal cities across Cebu &amp; Bohol.
          </p>
        </motion.div>

        {/* Hardware-Glass Location Switcher */}
        <div className="flex justify-center mb-12">
          <div className="btn-hw-dock">
            {(
              [
                { id: "cebu", label: "Cebu", count: 4 },
                { id: "bohol", label: "Bohol", count: 1 },
              ] as const
            ).map((tab) => {
              const active = activeLocation === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveLocation(tab.id)}
                  className={
                    active
                      ? "inline-flex items-center gap-2 h-9 px-5 rounded-full bg-primary-gradient btn-hw-primary text-white text-[11px] font-mono font-bold uppercase tracking-[0.16em] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                      : "inline-flex items-center gap-2 h-9 px-5 rounded-full btn-hw-secondary text-foreground/75 dark:text-white/75 hover:text-foreground dark:hover:text-white text-[11px] font-mono font-bold uppercase tracking-[0.16em] transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                  }
                  style={
                    active
                      ? {
                          boxShadow: `inset 0 1px 1px rgba(255,255,255,0.42), 0 6px 18px rgba(${palette.glowRgb}, 0.36)`,
                        }
                      : undefined
                  }
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-foreground/10 dark:bg-white/10"
                    }`}
                  >
                    0{tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Signature Minimal Tilted Gradient-Bordered Cards */}
        <div className="space-y-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLocation}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-wrap justify-center gap-4 sm:gap-6"
            >
              {filteredCompanies.map((company, index) => (
                <motion.div
                  key={company.name}
                  initial={{ opacity: 0, y: 20, rotate: -4 }}
                  animate={{ opacity: 1, y: 0, rotate: index % 2 === 0 ? -3 : 3 }}
                  transition={{ delay: index * 0.06 }}
                  whileHover={{ scale: 1.05, rotate: 0, y: -10 }}
                  className={`w-[152px] h-[215px] sm:w-52 sm:h-68 md:w-56 md:h-72 rounded-2xl bg-gradient-to-br ${company.colors} p-[2px] cursor-pointer shadow-xl group`}
                  onClick={() => handleNavigate(activeLocation)}
                >
                  <div className="w-full h-full bg-background/92 backdrop-blur-sm rounded-[14px] flex flex-col items-center justify-between p-4 sm:p-6">
                    <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-blue-500 opacity-85 text-center">
                      {company.tag}
                    </span>
                    <div className="flex-1 flex items-center justify-center">
                      {company.logo && (
                        <img
                          src={company.logo}
                          alt={company.name}
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-12 sm:w-16 sm:h-16 object-contain rounded-xl bg-white/95 p-1.5 shadow-sm"
                        />
                      )}
                    </div>
                    <div className="text-center space-y-1">
                      <h3 className="font-display font-bold text-xs sm:text-sm leading-snug">
                        {company.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        Open Gallery <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Main Orgs Row (HCDC, BSIT, WATT) */}
          <div className="pt-4">
            <div className="mb-6 text-center">
              <span className="text-xs font-mono uppercase tracking-[0.28em] text-blue-500 font-bold">
                Our School, Program, and Agency
              </span>
            </div>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              {mainOrgs.map((org, index) => (
                <motion.div
                  key={org.name}
                  initial={{ opacity: 0, y: 20, rotate: -4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: index % 2 === 0 ? -3 : 3 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  whileHover={{ scale: 1.05, rotate: 0, y: -10 }}
                  className={`w-[152px] h-[215px] sm:w-52 sm:h-68 md:w-56 md:h-72 rounded-2xl bg-gradient-to-br ${org.colors} p-[2px] shadow-xl`}
                >
                  <div className="w-full h-full bg-background/92 backdrop-blur-sm rounded-[14px] flex flex-col items-center justify-end p-4 sm:p-6">
                    <div className="flex-1 flex items-center justify-center">
                      {org.logo && (
                        <img
                          src={org.logo}
                          alt={org.name}
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-12 sm:w-16 sm:h-16 object-contain rounded-xl bg-white/95 p-1.5 shadow-sm"
                        />
                      )}
                    </div>
                    <h3 className="text-center font-display font-bold text-xs sm:text-sm">
                      {org.name}
                    </h3>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* REDESIGNED POST-CARDS SECTION: Tour Stats + Visual Destination & Stay Showcase */}
        <div className="mt-24 pt-16 border-t border-border/50 space-y-12">
          {/* Compact Tour Snapshot Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {TOUR_STATS.map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-2xl p-5 flex items-center gap-4 border border-border/60"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shrink-0">
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl font-display font-black leading-none">{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Destination & Hotel Showcase Cards */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-blue-500">
                  Destinations, Stays &amp; Photo Archives
                </span>
                <h3 className="text-3xl md:text-4xl font-display font-black uppercase tracking-tight mt-1">
                  Explore the Tour Stops
                </h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Click a destination to open its day-by-day gallery, buffets, and company stops.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {DESTINATIONS.map((dest) => (
                <motion.div
                  key={dest.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -6 }}
                  onClick={() => handleNavigate(dest.id)}
                  className="group cursor-pointer rounded-3xl overflow-hidden border border-border/70 bg-card shadow-xl hover:border-blue-500/60 hover:shadow-blue-500/10 transition-all flex flex-col"
                >
                  {/* Visual Photo Header */}
                  <div className="relative h-64 overflow-hidden bg-slate-900">
                    <img
                      src={dest.cover}
                      alt={`${dest.name} Tour`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                      <span className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow">
                        {dest.daysLabel}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 text-white text-[10px] font-mono uppercase">
                        {dest.photos} Photos
                      </span>
                    </div>

                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-white">
                      <div>
                        <h4 className="text-4xl md:text-5xl font-display font-black uppercase tracking-tighter leading-none">
                          {dest.name}
                        </h4>
                        <p className="text-xs text-sky-300 font-mono uppercase tracking-widest mt-1.5">
                          {dest.visits}
                        </p>
                      </div>
                      <span className="w-11 h-11 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <ArrowUpRight className="w-5 h-5" />
                      </span>
                    </div>
                  </div>

                  {/* Body: Stay, Dining & Mini Filmstrip */}
                  <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.04] p-3.5 border border-black/10 dark:border-white/10">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-blue-500 mb-1">
                          <Building2 className="w-3.5 h-3.5" /> Hotel Stay
                        </div>
                        <div className="font-bold text-foreground">{dest.hotel}</div>
                      </div>
                      <div className="rounded-xl bg-black/[0.04] dark:bg-white/[0.04] p-3.5 border border-black/10 dark:border-white/10">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-blue-500 mb-1">
                          <Utensils className="w-3.5 h-3.5" /> Buffets &amp; Food
                        </div>
                        <div className="font-semibold text-foreground/75 text-xs leading-relaxed">
                          {dest.dining}
                        </div>
                      </div>
                    </div>

                    {/* 3-Photo Preview Strip */}
                    <div className="grid grid-cols-3 gap-2.5">
                      {dest.thumbs.map((thumb, idx) => (
                        <div
                          key={thumb}
                          className="aspect-[16/10] rounded-xl overflow-hidden bg-muted border border-border/40"
                        >
                          <img
                            src={thumb}
                            alt={`${dest.name} snapshot ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
