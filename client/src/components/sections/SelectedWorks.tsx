import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Cpu,
  Database,
  Globe,
  ScanEye,
  ShieldCheck,
  Smartphone,
  X,
  Zap,
} from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";
import { useAnimations } from "@/lib/motion";

const ReactMiniIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278z" />
  </svg>
);

const TSMiniIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" />
  </svg>
);

const NextMiniIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M11.5725 0c-.1763 0-.3098.0013-.3584.0067-.0516.0053-.2159.021-.3636.0328-3.4088.3073-6.6017 2.1463-8.624 4.9728C1.1004 6.584.3802 8.3666.1082 10.255c-.0962.659-.108.8537-.108 1.7474s.012 1.0884.108 1.7476c.652 4.506 3.8591 8.2919 8.2087 9.6945.7789.2511 1.6.4223 2.5337.5255.3636.04 1.9354.04 2.299 0 1.6117-.1783 2.9772-.577 4.3237-1.2643.2065-.1056.2464-.1337.2183-.1573-.0188-.0139-.8987-1.1938-1.9543-2.62l-1.919-2.592-2.4047-3.5583c-1.3231-1.9564-2.4117-3.556-2.4211-3.556-.0094-.0026-.0187 1.5787-.0235 3.509-.0067 3.3802-.0093 3.5162-.0516 3.596-.061.115-.108.1618-.2064.2134-.075.0374-.1408.0445-.495.0445h-.406l-.1078-.068a.4383.4383 0 01-.1572-.1712l-.0493-.1056.0053-4.703.0067-4.7054.0726-.0915c.0376-.0493.1174-.1125.1736-.143.0962-.047.1338-.0517.5765-.0517.5765 0 .6258.0187.7948.1547.0516.0423 1.3401 2.0017 2.8648 4.3543 1.5247 2.3527 3.4899 5.3803 4.3695 6.7283l1.5992 2.4514.0808-.053c.7148-.4651 1.4738-1.1259 2.1032-1.8296 1.3351-1.4905 2.2048-3.3238 2.5176-5.3102.0962-.659.108-.8537.108-1.7474s-.012-1.0884-.108-1.7476C23.4537 8.1051 20.2467 4.3191 15.8972 2.9165 15.1169 2.6652 14.2958 2.494 13.3588 2.3909c-.3636-.04-1.909-.043-2.2863 0z" />
  </svg>
);

const DjangoMiniIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M11.146 0h3.924v18.166c-2.013.382-3.491.535-5.096.535-4.791 0-7.288-2.166-7.288-6.32 0-4.002 2.65-6.6 6.753-6.6.637 0 1.121.05 1.707.203zm0 9.143a3.894 3.894 0 00-1.325-.204c-1.988 0-3.134 1.223-3.134 3.365 0 2.09 1.096 3.236 3.109 3.236.433 0 .79-.025 1.35-.102V9.142zM21.314 6.06v9.098c0 3.134-.229 4.638-.917 5.937-.637 1.249-1.478 2.039-3.211 2.905l-3.644-1.733c1.733-.815 2.574-1.53 3.109-2.625.561-1.121.739-2.421.739-5.835V6.059h3.924zM17.39.021h3.924v4.026H17.39z" />
  </svg>
);

const TailwindMiniIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" />
  </svg>
);

function getTechIcon(tag: string): ReactNode {
  const k = tag.toLowerCase();
  if (k.includes("react")) return <ReactMiniIcon />;
  if (k.includes("typescript")) return <TSMiniIcon />;
  if (k.includes("next")) return <NextMiniIcon />;
  if (k.includes("django")) return <DjangoMiniIcon />;
  if (k.includes("tailwind")) return <TailwindMiniIcon />;
  if (k.includes("cnn") || k.includes("vision") || k.includes("ml")) return <ScanEye className="w-4 h-4" />;
  if (k.includes("sqlite") || k.includes("indexeddb") || k.includes("database")) return <Database className="w-4 h-4" />;
  if (k.includes("auth") || k.includes("election")) return <ShieldCheck className="w-4 h-4" />;
  if (k.includes("vite") || k.includes("real-time")) return <Zap className="w-4 h-4" />;
  if (k.includes("pwa") || k.includes("kiosk")) return <Smartphone className="w-4 h-4" />;
  return <Cpu className="w-4 h-4" />;
}

export type WorkCategory =
  | "All"
  | "Academic"
  | "Design Centered"
  | "Contributions"
  | "Commissions"
  | "Personal";

export const WORK_CATEGORIES: WorkCategory[] = [
  "All",
  "Academic",
  "Design Centered",
  "Contributions",
  "Commissions",
  "Personal",
];

export interface WorkProject {
  id: number;
  title: string;
  category: Exclude<WorkCategory, "All">;
  tags: string[];
  year: string;
  image: string;
  link?: string;
  github?: string;
  impact: string;
  description: string;
  caseStudy?: {
    challenge: string;
    architecture: string;
    outcome: string;
  };
}

export const SELECTED_WORKS: WorkProject[] = [
  {
    id: 1,
    title: "TunaEye Kiosk",
    category: "Academic",
    tags: ["CNN", "Computer Vision", "React", "PWA Kiosk"],
    year: "2026",
    image: "https://opengraph.githubassets.com/1/katto-1204/tunaeye-kiosk",
    link: "https://kiosktunaeye.vercel.app",
    github: "https://github.com/katto-1204/tunaeye-kiosk",
    impact: "CNN-based tuna quality grading kiosk",
    description:
      "A CNN-based computer vision kiosk system for automated yellowfin tuna quality assessment and grading in commercial fish landing centers in the Davao Region.",
    caseStudy: {
      challenge: "Manual visual grading at Davao fish ports is subjective, slow under high catch volume, and prone to inconsistent freshness scoring.",
      architecture: "Custom CNN + YOLOv8 eye-ROI detection pipeline paired with a touch-first React PWA kiosk for instant on-site capture and classification.",
      outcome: "Delivers sub-second freshness grading with repeatable confidence scores and structured catch logs for port operators.",
    },
  },
  {
    id: 2,
    title: "Secret Santa",
    category: "Design Centered",
    tags: ["Three.js", "3D Physics", "Canvas 2D", "Interactive"],
    year: "2026",
    image: "https://opengraph.githubassets.com/1/katto-1204/yearendparty-secretsanta",
    link: "https://yepvecelapp.vercel.app",
    github: "https://github.com/katto-1204/yearendparty-secretsanta",
    impact: "Interactive 3D foil-pack & lanyard gift reveal",
    description:
      "Interactive 3D Secret Santa gift exchange web app featuring foil pack tearing, reveal choreography, connected 3D lanyard + ID badge physics, and an organizer dashboard.",
  },
  {
    id: 3,
    title: "CROSSCERT",
    category: "Academic",
    tags: ["Next.js", "Django REST", "TypeScript", "Tailwind CSS"],
    year: "2025",
    image: "/assets/previews/crosscert-preview.svg",
    link: "https://crosscert.vercel.app",
    github:
      "https://github.com/katto-1204/CROSSCERT-A-Web-Based-Event-Management-and-Certificate-Automation-Platform",
    impact: "End-to-end event & certificate automation",
    description:
      "Web-based event management and automated certification platform built for HCDC OVPAA—streamlining registration, attendance tracking, and verified certificate issuance.",
    caseStudy: {
      challenge: "Campus events required manual attendance sheets and weeks of tedious individual certificate formatting and distribution.",
      architecture: "Next.js + TypeScript frontend integrated with Django REST API, QR check-in validation, and automated verified PDF certificate generation.",
      outcome: "Eliminated manual spreadsheet reconciliation and enabled near-instant verified certificate delivery after event check-out.",
    },
  },
  {
    id: 4,
    title: "CETSO OFFICIAL VOTING SYSTEM",
    category: "Contributions",
    tags: ["Auth", "Database", "Real-Time", "Elections"],
    year: "2025",
    image: "/assets/projects/cetsoofficialvoting.webp",
    link: "https://cetso-voting.vercel.app/",
    github: "https://github.com/katto-1204/cetso-voting",
    impact: "500+ verified student ballots · 0 downtime",
    description:
      "Secure, real-time student election platform built for CETSO to eliminate manual ballot delays while guaranteeing one-student-one-vote integrity.",
    caseStudy: {
      challenge: "Paper-based student elections created long voting queues, delayed tallies, and verification overhead for student officers.",
      architecture: "Role-gated voter authentication with single-vote database constraints and real-time ballot tallying dashboard.",
      outcome: "Processed 500+ verified student ballots live with zero downtime and instant auditable election results.",
    },
  },
  {
    id: 5,
    title: "HCDC ITS OFFICIAL WEBSITE",
    category: "Contributions",
    tags: ["React", "Vite", "Framer Motion", "Community"],
    year: "2024",
    image: "/assets/projects/hcdc its official website.webp",
    link: "https://hcdcits.vercel.app/",
    impact: "Central hub for 1,000+ HCDC IT students",
    description:
      "The official digital hub for the HCDC Information Technology Society featuring event registrations, officer directories, and campus tech announcements.",
  },
  {
    id: 6,
    title: "HCDC ARCHIVE",
    category: "Commissions",
    tags: ["Next.js", "Archival API", "RBAC", "Full-Stack"],
    year: "2024",
    image: "",
    link: "https://iarchivehcdc.vercel.app/",
    impact: "Institutional digital archival & fast search",
    description:
      "Commissioned institutional digital archival platform for Holy Cross of Davao College focused on durable document persistence, structured indexing, and role-based access.",
  },
  {
    id: 7,
    title: "CETSO TECHNOFAIR",
    category: "Contributions",
    tags: ["React", "Motion", "Event Microsite", "Frontend"],
    year: "2025",
    image: "/assets/projects/cetso technofair.webp",
    link: "https://empowered-technofair.vercel.app/",
    impact: "Flagship campus technology festival microsite",
    description:
      "High-impact event microsite for the annual CETSO Technofair blending bold visual direction with interactive schedules and festival guides.",
  },
  {
    id: 8,
    title: "U ARE DORMED",
    category: "Academic",
    tags: ["Next.js", "Supabase", "UI/UX", "Booking"],
    year: "2025",
    image: "/assets/projects/URDORMED.webp",
    link: "https://u-are-dormed.vercel.app/",
    impact: "Full student dorm discovery & booking flow",
    description:
      "Comprehensive dorm discovery and management platform bridging students and landlords with campus proximity filtering, booking workflows, and owner dashboards.",
  },
  {
    id: 9,
    title: "FlipKard.io",
    category: "Design Centered",
    tags: ["React 19", "Three.js", "TypeScript", "WebCodecs"],
    year: "2026",
    image: "https://raw.githubusercontent.com/katto-1204/flipkard/main/docs/assets/hero.svg",
    link: "https://flipkardio.vercel.app",
    github: "https://github.com/katto-1204/flipkard",
    impact: "Client-side 3D card studio & video export",
    description:
      "Turn any image or video into an interactive 3D card with physical clearcoat materials, custom motion curves at 60fps, and frame-accurate browser exports.",
  },
  {
    id: 10,
    title: "TunCam",
    category: "Academic",
    tags: ["React", "TypeScript", "ML Dataset", "Offline PWA"],
    year: "2026",
    image: "https://raw.githubusercontent.com/katto-1204/TUNCAM/main/assets/01-masthead.svg",
    link: "https://tuncam.vercel.app",
    github: "https://github.com/katto-1204/TUNCAM",
    impact: "Field camera & dataset labeling PWA for CNN/YOLO",
    description:
      "Offline-capable PWA field capture instrument for assembling labeled tuna datasets with guided framing, bounding-box annotation, IndexedDB storage, and ZIP export.",
    caseStudy: {
      challenge: "Collecting clean, consistently framed ML training data in low-connectivity fish landing centers was slow and error-prone.",
      architecture: "Offline-first React + TypeScript PWA with guided camera framing overlays, touch bounding-box annotation, IndexedDB persistence, and YOLO-ready ZIP export.",
      outcome: "Accelerated field dataset collection and eliminated hours of post-capture desktop relabeling.",
    },
  },
  {
    id: 11,
    title: "cdAlbumShow",
    category: "Design Centered",
    tags: ["Three.js", "React", "Web Audio", "TypeScript"],
    year: "2026",
    image: "https://raw.githubusercontent.com/katto-1204/cdAlbumShowcase/main/docs/hero.gif",
    link: "https://cdshow.vercel.app",
    github: "https://github.com/katto-1204/cdAlbumShowcase",
    impact: "Interactive 3D PBR glass CD jewel case studio",
    description:
      "Ten iridescent 3D CD jewel cases choreographed across 24 scenes with physically-based glass refraction, procedural Web Audio, and studio inspection.",
  },
  {
    id: 12,
    title: "PrepCIT-2026",
    category: "Academic",
    tags: ["TypeScript", "IndexedDB", "SQLite", "Offline PWA"],
    year: "2026",
    image: "/assets/previews/prepcit-preview.svg",
    link: "https://prepcit-2026.netlify.app",
    github: "https://github.com/katto-1204/precit-2026",
    impact: "Personalized 2026 TOPCIT IBT exam simulator",
    description:
      "Offline-first TOPCIT 2026 IBT exam simulator and learning workspace featuring timed mock exams, live SQLite & Python sandboxes, diagram labs, and progressive hints.",
    caseStudy: {
      challenge: "IT students preparing for TOPCIT IBT lacked an authentic offline practice environment combining timed exams with hands-on SQL and Python labs.",
      architecture: "TypeScript PWA powered by browser-native SQLite WASM, IndexedDB attempt persistence, and interactive diagram/coding lab workspaces.",
      outcome: "Enabled zero-latency offline exam prep with instant query/code feedback across all TOPCIT competency domains.",
    },
  },
  {
    id: 13,
    title: "gee pos",
    category: "Commissions",
    tags: ["React 19", "TypeScript", "Vite", "Retail PWA"],
    year: "2026",
    image: "/assets/previews/geepos-preview.svg",
    link: "https://gfrxpos.vercel.app",
    github: "https://github.com/katto-1204/gee-pos",
    impact: "Retail-first jersey POS for Gee Graphics",
    description:
      "Curated point-of-sale PWA built for Gee Graphics with fast jersey catalog filtering, cart checkout, multiple payment modes, customer tracking, and daily revenue insights.",
    caseStudy: {
      challenge: "Gee Graphics needed a fast, clutter-free counter POS tailored specifically for custom jersey orders, variants, and daily sales tracking.",
      architecture: "React 19 + TypeScript + Vite retail PWA with instant catalog filtering, multi-mode payment checkout, and automated daily revenue summaries.",
      outcome: "Streamlined counter checkout flow and replaced manual order notebooks with clean, real-time sales visibility.",
    },
  },
  {
    id: 14,
    title: "hcdc-msps attendance",
    category: "Commissions",
    tags: ["React 19", "TypeScript", "IndexedDB", "Barcode PWA"],
    year: "2026",
    image: "https://opengraph.githubassets.com/1/katto-1204/hcdc-msps-attendance",
    link: "https://hcdcmsps.vercel.app",
    github: "https://github.com/katto-1204/hcdc-msps-attendance",
    impact: "High-volume offline barcode attendance PWA",
    description:
      "Offline-first student attendance workspace supporting manual ID entry, USB barcode scanning, four daily attendance sessions, roster imports, dashboards, and CSV exports.",
  },
  {
    id: 15,
    title: "kiesis",
    category: "Personal",
    tags: ["TypeScript", "Python", "Local-First", "Research"],
    year: "2026",
    image: "https://raw.githubusercontent.com/katto-1204/kiesis/main/frontend/assets/research-desk-1440.webp",
    github: "https://github.com/katto-1204/kiesis",
    impact: "Local-first thesis evidence & audit workspace",
    description:
      "A local research workspace built for retail pork thesis analysis—importing workbooks and documents, verifying calculations and evidence links, and generating reports offline.",
  },
  {
    id: 16,
    title: "GGX Command System",
    category: "Commissions",
    tags: ["React", "TypeScript", "Express", "Drizzle ORM"],
    year: "2026",
    image: "https://opengraph.githubassets.com/1/katto-1204/GGX-Command-System",
    link: "https://quepon.vercel.app/",
    github: "https://github.com/katto-1204/GGX-Command-System",
    impact: "Smart queueing & real-time PC shop management",
    description:
      "Web-based computer shop management platform with a mobile-first player app and desktop admin console—featuring smart PC queueing, wallet top-ups, food ordering, and AI assistance.",
  },
  {
    id: 17,
    title: "identicARd",
    category: "Design Centered",
    tags: ["Three.js", "R3F", "AR / Unity", "Framer Motion"],
    year: "2026",
    image:
      "https://raw.githubusercontent.com/katto-1204/identicARd-CC106/main/ASSETS/CARDS/Card_01_Catherine.jpg",
    link: "https://identicard106.vercel.app",
    github: "https://github.com/katto-1204/identicARd-CC106",
    impact: "Interactive AR 3D character profile & digital IDs",
    description:
      "High-fidelity AR Unity and web 3D character profile experience displaying interactive .glb models, tilted digital identity cards, and bespoke voice lines.",
  },
];

// Curated 6 featured projects displayed on the homepage Selected Works section
export const FEATURED_WORK_IDS = [1, 12, 4, 3, 10, 13] as const;

const FEATURED_WORKS: WorkProject[] = FEATURED_WORK_IDS.map((id) =>
  SELECTED_WORKS.find((p) => p.id === id)
).filter((p): p is WorkProject => Boolean(p));

export function formatUrlHost(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.host}${parsed.pathname === "/" ? "" : parsed.pathname}`;
  } catch {
    return url;
  }
}

export function SelectedWorks({
  onRequestBrief,
}: { onRequestBrief?: (projectTitle: string) => void } = {}) {
  const { palette } = useTheme();
  const { enabled: animationsEnabled } = useAnimations();
  const [hoveredProject, setHoveredProject] = useState<WorkProject | null>(null);
  const [selectedProject, setSelectedProject] = useState<WorkProject | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDesktopStage, setIsDesktopStage] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );

  // GPU-driven cursor-following floating preview (zero React re-renders on mousemove!)
  const runwayRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const lastPointerRef = useRef({ x: -999, y: -999 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0, tilt: 0 });
  const hoveringRef = useRef(false);

  const filteredProjects = FEATURED_WORKS;
  const useStackStage = isDesktopStage && animationsEnabled;

  // Track viewport width + scroll progress through the sticky runway (only updates state when integer index changes!)
  useEffect(() => {
    const updateMedia = () => setIsDesktopStage(window.innerWidth >= 768);
    updateMedia();
    window.addEventListener("resize", updateMedia, { passive: true });
    return () => window.removeEventListener("resize", updateMedia);
  }, []);

  useEffect(() => {
    if (!useStackStage) {
      setActiveIdx(filteredProjects.length);
      return;
    }

    let rafId = 0;
    const syncStage = () => {
      rafId = 0;
      const el = runwayRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      // 0..0.78 -> one-by-one zoomed spotlights (0..5); 0.78..1.0 -> final settled state (6) where ALL 6 unblur & line up normally
      const nextIdx =
        progress >= 0.78
          ? filteredProjects.length
          : Math.min(
              filteredProjects.length - 1,
              Math.floor((progress / 0.78) * filteredProjects.length)
            );
      setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncStage);
    };

    syncStage();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [useStackStage, filteredProjects.length]);

  const jumpToStageIndex = useCallback(
    (idx: number) => {
      if (!useStackStage || !runwayRef.current) return;
      const rect = runwayRef.current.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const targetProgress =
        idx >= filteredProjects.length
          ? 0.88
          : ((idx + 0.35) / filteredProjects.length) * 0.78;
      window.scrollTo({
        top: sectionTop + targetProgress * scrollable,
        behavior: "smooth",
      });
    },
    [useStackStage, filteredProjects.length]
  );

  const clearHover = useCallback(() => {
    if (!hoveringRef.current) return;
    hoveringRef.current = false;
    setHoveredProject(null);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const isInsideList = (x: number, y: number) => {
      const listEl = listRef.current;
      if (!listEl) return false;
      const rect = listEl.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    };

    const tick = () => {
      rafId = 0;
      const el = floatRef.current;
      if (!el) return;
      const cur = currentPosRef.current;
      const tgt = targetPosRef.current;

      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      cur.x += dx * 0.14;
      cur.y += dy * 0.14;
      const targetTilt = Math.max(-5, Math.min(5, dx * 0.045));
      cur.tilt += (targetTilt - cur.tilt) * 0.16;

      el.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) rotate(${cur.tilt.toFixed(2)}deg)`;

      if (hoveringRef.current || Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35 || Math.abs(cur.tilt) > 0.05) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lastPointerRef.current.x = e.clientX;
      lastPointerRef.current.y = e.clientY;

      if (hoveringRef.current && !isInsideList(e.clientX, e.clientY)) {
        clearHover();
        return;
      }

      const previewW = 420;
      const previewH = 236;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const preferRight = e.clientX + 28 + previewW <= vw - 16;
      const rawX = preferRight ? e.clientX + 28 : e.clientX - previewW - 28;
      const rawY = e.clientY - previewH * 0.5;
      const nextX = Math.max(16, Math.min(vw - previewW - 16, rawX));
      const nextY = Math.max(16, Math.min(vh - previewH - 16, rawY));

      if (!hoveringRef.current) {
        currentPosRef.current.x = nextX;
        currentPosRef.current.y = nextY;
      }
      targetPosRef.current.x = nextX;
      targetPosRef.current.y = nextY;
      if (hoveringRef.current) startLoop();
    };

    const onScrollOrWheel = () => {
      if (hoveringRef.current) clearHover();
    };

    const sectionEl = runwayRef.current;
    const io =
      sectionEl && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (!entries[0]?.isIntersecting && hoveringRef.current) {
                clearHover();
              }
            },
            { threshold: 0.02 }
          )
        : null;
    if (io && sectionEl) io.observe(sectionEl);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScrollOrWheel, { passive: true });
    window.addEventListener("wheel", onScrollOrWheel, { passive: true });
    window.addEventListener("blur", clearHover);
    document.addEventListener("mouseleave", clearHover);
    return () => {
      io?.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScrollOrWheel);
      window.removeEventListener("wheel", onScrollOrWheel);
      window.removeEventListener("blur", clearHover);
      document.removeEventListener("mouseleave", clearHover);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [clearHover]);

  const handleRowEnter = (project: WorkProject, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    lastPointerRef.current.x = e.clientX;
    lastPointerRef.current.y = e.clientY;
    const previewW = 420;
    const previewH = 236;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const preferRight = e.clientX + 28 + previewW <= vw - 16;
    const rawX = preferRight ? e.clientX + 28 : e.clientX - previewW - 28;
    const nextX = Math.max(16, Math.min(vw - previewW - 16, rawX));
    const nextY = Math.max(16, Math.min(vh - previewH - 16, e.clientY - previewH * 0.5));
    if (!hoveringRef.current) {
      currentPosRef.current.x = nextX;
      currentPosRef.current.y = nextY;
      currentPosRef.current.tilt = 0;
    }
    targetPosRef.current.x = nextX;
    targetPosRef.current.y = nextY;
    hoveringRef.current = true;
    setHoveredProject(project);
    if (floatRef.current) {
      floatRef.current.style.transform = `translate3d(${currentPosRef.current.x}px, ${currentPosRef.current.y}px, 0) rotate(0deg)`;
    }
  };

  const handleListLeave = () => {
    clearHover();
  };

  const stepModal = useCallback(
    (delta: number) => {
      if (!selectedProject) return;
      const idx = filteredProjects.findIndex((p) => p.id === selectedProject.id);
      if (idx === -1) return;
      setSelectedProject(
        filteredProjects[(idx + delta + filteredProjects.length) % filteredProjects.length]
      );
    },
    [filteredProjects, selectedProject]
  );

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
      else if (e.key === "ArrowRight") stepModal(1);
      else if (e.key === "ArrowLeft") stepModal(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, stepModal]);

  const selectedModalIdx = selectedProject
    ? filteredProjects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const isSettledAll = useStackStage && activeIdx >= filteredProjects.length;

  return (
    <section
      id="works"
      ref={runwayRef}
      className={useStackStage ? "relative md:h-[400svh]" : "py-24 sm:py-32 relative"}
    >
      <div
        className={
          useStackStage
            ? "md:sticky md:top-0 md:min-h-[100svh] flex flex-col justify-center py-20 md:py-12"
            : ""
        }
      >
        <div className="container max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full">
          {/* Clean Minimal Header + Step Indicator */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 sm:pb-5">
            <div className="flex items-baseline gap-3.5">
              <h2 className="font-display text-4xl sm:text-5xl md:text-[3.1rem] font-black uppercase tracking-tight leading-[0.94] text-foreground">
                Selected Works<span style={{ color: palette.bright }}>.</span>
              </h2>
              <span className="font-mono text-xs sm:text-sm text-muted-foreground tabular-nums">
                {useStackStage && !isSettledAll
                  ? `0${activeIdx + 1} / 0${filteredProjects.length}`
                  : `0${filteredProjects.length} / ${SELECTED_WORKS.length}`}
              </span>
            </div>

            <div className="flex items-center gap-5">
              {useStackStage && (
                <div className="hidden sm:flex items-center gap-1.5" aria-label="Featured project progress">
                  {filteredProjects.map((p, i) => {
                    const active = !isSettledAll && i === activeIdx;
                    const revealed = isSettledAll || i <= activeIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => jumpToStageIndex(i)}
                        aria-label={`Jump to ${p.title}`}
                        className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                        style={{
                          width: active ? "22px" : "8px",
                          backgroundColor: active
                            ? palette.bright
                            : revealed
                            ? "rgba(255,255,255,0.42)"
                            : "rgba(255,255,255,0.14)",
                        }}
                      />
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => jumpToStageIndex(filteredProjects.length)}
                    aria-label="View all 6 lined up"
                    className="ml-1 font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border transition-colors cursor-pointer"
                    style={{
                      borderColor: isSettledAll ? palette.bright : "rgba(255,255,255,0.18)",
                      color: isSettledAll ? palette.bright : "rgba(255,255,255,0.5)",
                    }}
                  >
                    all
                  </button>
                </div>
              )}

              <Link
                href="/works"
                className="group inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>view all {SELECTED_WORKS.length} works</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* One-by-One Zoom-In -> Stack & Blur -> Final Clean Lined-Up Editorial List */}
          <div
            ref={listRef}
            onPointerLeave={handleListLeave}
            className="border-y border-border/70 divide-y divide-border/70"
          >
            {filteredProjects.map((project, idx) => {
              const isHovered = hoveredProject?.id === project.id;
              const isFuture = useStackStage && !isSettledAll && idx > activeIdx;
              const isStacked = useStackStage && !isSettledAll && idx < activeIdx;
              const isSpotlight = useStackStage && !isSettledAll && idx === activeIdx;

              if (isFuture) return null;

              return (
                <div
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  onPointerEnter={(e) => handleRowEnter(project, e)}
                  onClick={() => {
                    clearHover();
                    setSelectedProject(project);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  className={`group relative flex flex-col justify-center cursor-pointer origin-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isSpotlight
                      ? "py-6 sm:py-8 lg:py-9 opacity-100 blur-0 scale-[1.025] z-10"
                      : isStacked
                      ? "py-2.5 lg:py-3 opacity-35 blur-[2.5px] scale-[0.975] hover:opacity-100 hover:blur-0 hover:scale-[0.995]"
                      : isSettledAll
                      ? "py-4 sm:py-5 lg:py-5 opacity-100 blur-0 scale-100"
                      : "py-10 sm:py-12 lg:py-14 opacity-100 blur-0 scale-100"
                  }`}
                >
                  {/* Active spotlight subtle accent edge indicator */}
                  {isSpotlight && (
                    <span
                      aria-hidden="true"
                      className="hidden md:block absolute -left-5 top-6 bottom-6 w-[2.5px] rounded-full transition-opacity duration-300"
                      style={{ backgroundColor: palette.bright }}
                    />
                  )}

                  {isStacked ? (
                    /* Stacked compact row (softly blurred until hovered, stacks neatly above the active zoomed-in project) */
                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_210px_140px] lg:grid-cols-[minmax(0,1fr)_240px_156px] gap-4 lg:gap-10 items-center w-full">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="font-mono text-[11px] text-muted-foreground/80 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="font-display text-xl sm:text-2xl lg:text-[1.7rem] font-black uppercase tracking-tight leading-none text-foreground truncate">
                          {project.title}
                        </h3>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-foreground/30 text-[10px] font-mono uppercase tracking-wider text-foreground/75 shrink-0">
                          {project.year}
                        </span>
                      </div>

                      <div className="hidden md:flex items-center gap-3 text-muted-foreground">
                        {project.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                            <span className="shrink-0 opacity-80">{getTechIcon(tag)}</span>
                            <span className="truncate">{tag}</span>
                          </span>
                        ))}
                      </div>

                      <div
                        className="hidden md:flex items-center justify-end gap-3 font-mono text-[11px] uppercase tracking-wider"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.link && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-foreground/80 hover:text-foreground"
                          >
                            <span>site</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                          >
                            <span>git</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ) : isSettledAll ? (
                    /* Final Non-Stacked State — ALL 6 projects BIG, unblurred & lined up cleanly together */
                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_200px_136px] lg:grid-cols-[minmax(0,1fr)_225px_148px] gap-4 lg:gap-7 items-center w-full">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="font-mono text-xs text-muted-foreground/75 tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <h3
                            className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] xl:text-[2.75rem] font-black uppercase tracking-tight leading-[0.98] text-foreground transition-colors duration-200 group-hover:translate-x-1 truncate"
                            style={{ color: isHovered ? palette.bright : undefined }}
                          >
                            {project.title}
                          </h3>
                          <span className="inline-flex items-center px-3 py-0.5 rounded-full border border-foreground/40 text-xs font-mono uppercase tracking-wider text-foreground/85 shrink-0">
                            {project.year}
                          </span>
                        </div>
                        <p className="mt-1.5 pl-7 text-sm sm:text-[15px] text-muted-foreground truncate">
                          {project.impact} — {project.category}
                        </p>
                      </div>

                      <div className="hidden md:flex flex-col items-start gap-2">
                        {project.tags.slice(0, 3).map((tag) => (
                          <div
                            key={tag}
                            className="inline-flex items-center gap-2.5 text-muted-foreground group-hover:text-foreground transition-colors"
                          >
                            <span
                              className="shrink-0 scale-105 transition-colors"
                              style={{ color: isHovered ? palette.bright : undefined }}
                            >
                              {getTechIcon(tag)}
                            </span>
                            <span className="font-mono text-xs uppercase tracking-wider leading-none">
                              {tag}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div
                        className="hidden md:flex flex-col items-end justify-between self-stretch py-1 gap-3 font-mono text-xs sm:text-sm uppercase tracking-wider"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.link ? (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4 font-semibold"
                          >
                            <span>visit site</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4 cursor-pointer font-semibold"
                          >
                            <span>inspect</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        )}

                        {project.github ? (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
                          >
                            <span>github</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <span>details</span>
                            <Globe className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Active Zoomed-In Spotlight Row — silky zoom-in entrance, razor sharp, full editorial scale */
                    <motion.div
                      key={`${project.id}-spotlight`}
                      initial={{ opacity: 0, y: 20, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_210px_140px] lg:grid-cols-[minmax(0,1fr)_240px_156px] gap-6 lg:gap-10 items-center w-full"
                    >
                      {/* 1. Left: Giant Monumental Title + Outlined Year Pill + Crisp Description */}
                      <div className="min-w-0">
                        <div className="font-mono text-xs text-muted-foreground/80 mb-2.5 tabular-nums">
                          {String(idx + 1).padStart(2, "0")} / 0{filteredProjects.length} · {project.category.toLowerCase()}
                        </div>

                        <h3 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] xl:text-[4.15rem] font-black uppercase tracking-tight leading-[0.94] text-foreground drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:translate-x-1">
                          {project.title}
                          <span className="inline-flex items-center align-middle ml-3 sm:ml-4 -translate-y-1 px-3.5 py-1 rounded-full border border-foreground/45 bg-background/50 backdrop-blur-xs text-xs font-mono font-medium uppercase tracking-wider leading-none text-foreground/85">
                            {project.year}
                          </span>
                        </h3>

                        <p className="mt-4 text-sm sm:text-base lg:text-[16.5px] text-foreground/78 leading-relaxed max-w-xl drop-shadow-[0_1px_10px_rgba(0,0,0,0.4)]">
                          {project.description}
                        </p>
                      </div>

                      {/* 2. Middle: Stacked Language / Tech Icons (3 vertical items like wireframe) */}
                      <div className="flex flex-row flex-wrap md:flex-col items-start gap-3.5 md:gap-4">
                        {project.tags.slice(0, 3).map((tag) => (
                          <div
                            key={tag}
                            className="inline-flex items-center gap-2.5 text-muted-foreground group-hover:text-foreground transition-colors"
                          >
                            <span
                              className="shrink-0 scale-110 transition-colors"
                              style={{ color: isHovered ? palette.bright : undefined }}
                            >
                              {getTechIcon(tag)}
                            </span>
                            <span className="font-mono text-xs uppercase tracking-wider leading-none">
                              {tag}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* 3. Right: Stacked Direct Links (VISIT SITE / GITHUB) */}
                      <div
                        className="flex md:flex-col items-center md:items-end justify-between md:self-stretch md:py-3 gap-5 font-mono text-xs sm:text-sm uppercase tracking-wider"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.link ? (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 -mr-2.5 rounded-full bg-background/55 backdrop-blur-xs text-foreground hover:underline underline-offset-4 transition-colors font-semibold"
                          >
                            <span>visit site</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 -mr-2.5 rounded-full bg-background/55 backdrop-blur-xs text-foreground hover:underline underline-offset-4 cursor-pointer font-semibold"
                          >
                            <span>inspect</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        )}

                        {project.github ? (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 -mr-2.5 rounded-full bg-background/45 backdrop-blur-xs text-foreground/75 hover:text-foreground hover:underline underline-offset-4 transition-colors"
                          >
                            <span>github</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 -mr-2.5 rounded-full bg-background/45 backdrop-blur-xs text-foreground/75 hover:text-foreground cursor-pointer"
                          >
                            <span>details</span>
                            <Globe className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Mobile inline preview thumbnail (only shown below md where hover doesn't exist) */}
                  {project.image && (
                    <div className="block md:hidden mt-6 max-w-md aspect-[16/10] w-full rounded-xl overflow-hidden bg-zinc-950 border border-border/50">
                      <img
                        src={project.image}
                        alt={project.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom View All Projects CTA right after the last project */}
          <div className="pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-mono text-xs text-muted-foreground">
              {useStackStage && activeIdx < filteredProjects.length - 1
                ? `Scroll to reveal project 0${activeIdx + 2} of 0${filteredProjects.length}`
                : useStackStage && !isSettledAll
                ? `Scroll once more to view all 0${filteredProjects.length} lined up`
                : `Showing 0${filteredProjects.length} featured of ${SELECTED_WORKS.length} total projects`}
            </p>

            <Link
              href="/works"
              className="group inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full border border-foreground/25 hover:border-foreground/60 bg-background/60 hover:bg-foreground hover:text-background backdrop-blur-xs text-foreground font-mono text-xs sm:text-sm uppercase tracking-wider font-semibold transition-all duration-200"
            >
              <span>View All {SELECTED_WORKS.length} Projects</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Larger Cursor-Following Floating Hover Image (Desktop Portal — GPU smooth, zero lag) */}
      {typeof document !== "undefined" &&
        createPortal(
          <div
            ref={floatRef}
            aria-hidden="true"
            className="hidden md:block fixed top-0 left-0 z-[90] w-[420px] aspect-[16/9] pointer-events-none will-change-transform"
            style={{ transform: "translate3d(-999px, -999px, 0)" }}
          >
            <AnimatePresence mode="wait">
              {hoveredProject && (
                <motion.div
                  key={hoveredProject.id}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full h-full rounded-xl overflow-hidden border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.75)] ${
                    hoveredProject.image?.includes("opengraph.githubassets.com")
                      ? "bg-white"
                      : "bg-zinc-950"
                  }`}
                >
                  {hoveredProject.image ? (
                    <img
                      src={hoveredProject.image}
                      alt={hoveredProject.title}
                      className={
                        hoveredProject.image.includes("opengraph.githubassets.com")
                          ? "w-full h-full object-contain"
                          : "w-full h-full object-cover"
                      }
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#0a0b10] text-white">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                        {hoveredProject.category} · {hoveredProject.year}
                      </span>
                      <span className="mt-1.5 font-display text-2xl font-black uppercase">
                        {hoveredProject.title}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          document.body
        )}

      {/* Minimalist Project Detail Modal (Matches /works) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
                onClick={() => setSelectedProject(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-xl bg-[#0a0a0c] border border-white/[0.09] text-white shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
                >
                  {/* Minimal Top Strip */}
                  <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.07] font-mono text-[11px] text-zinc-500">
                    <span>
                      {selectedProject.category.toLowerCase()} · {selectedProject.year}
                    </span>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => stepModal(-1)}
                          className="hover:text-white transition-colors cursor-pointer"
                        >
                          ← prev
                        </button>
                        <span className="tabular-nums text-zinc-600">
                          {selectedModalIdx + 1}/{filteredProjects.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => stepModal(1)}
                          className="hover:text-white transition-colors cursor-pointer"
                        >
                          next →
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedProject(null)}
                        aria-label="Close modal"
                        className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Clean Project Image */}
                  <div className="aspect-[16/10] w-full bg-black overflow-hidden border-b border-white/[0.07]">
                    {selectedProject.image ? (
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#0c0d12]">
                        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
                          {selectedProject.category} · {selectedProject.year}
                        </span>
                        <h3 className="mt-2 font-display text-3xl font-bold uppercase text-white tracking-tight">
                          {selectedProject.title}
                        </h3>
                      </div>
                    )}
                  </div>

                  {/* Details & Direct Links */}
                  <div className="p-6 sm:p-7 space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                        {selectedProject.title}
                      </h2>
                      <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                        {selectedProject.description}
                      </p>
                      <div className="mt-4 font-mono text-[11px] text-zinc-500">
                        {selectedProject.tags.join("  ·  ")}
                      </div>
                    </div>

                    {/* 1-Click Case Study Snapshot (Challenge -> Architecture -> Outcome) */}
                    {selectedProject.caseStudy && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/[0.07]">
                        <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                            01 · Challenge
                          </span>
                          <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                            {selectedProject.caseStudy.challenge}
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                            02 · Architecture
                          </span>
                          <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                            {selectedProject.caseStudy.architecture}
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
                          <span
                            className="font-mono text-[10px] uppercase tracking-[0.2em]"
                            style={{ color: palette.bright }}
                          >
                            03 · Outcome
                          </span>
                          <p className="mt-1.5 text-xs text-zinc-200 leading-relaxed">
                            {selectedProject.caseStudy.outcome}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-white/[0.07] space-y-2.5">
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        {selectedProject.link && (
                          <a
                            href={selectedProject.link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 h-10 px-4 rounded-md bg-white hover:bg-zinc-200 text-[#09090b] font-mono text-xs font-medium flex items-center justify-between gap-2 transition-colors"
                          >
                            <span className="truncate">
                              {formatUrlHost(selectedProject.link)}
                            </span>
                            <span className="shrink-0">↗</span>
                          </a>
                        )}
                        {selectedProject.github && (
                          <a
                            href={selectedProject.github}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 h-10 px-4 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 hover:text-white font-mono text-xs flex items-center justify-between gap-2 transition-colors"
                          >
                            <span className="truncate">
                              github · {formatUrlHost(selectedProject.github).replace("github.com/", "")}
                            </span>
                            <span className="shrink-0">↗</span>
                          </a>
                        )}
                      </div>

                      {onRequestBrief && (
                        <button
                          type="button"
                          onClick={() => {
                            const title = selectedProject.title;
                            setSelectedProject(null);
                            onRequestBrief(title);
                          }}
                          className="w-full h-9 rounded-md border border-white/[0.08] hover:border-white/25 text-zinc-400 hover:text-white font-mono text-xs transition-colors cursor-pointer"
                        >
                          build something similar ↗
                        </button>
                      )}
                    </div>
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
