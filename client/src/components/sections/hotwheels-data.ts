export type RarityTier = "RLC" | "STH" | "TH" | "MAINLINE";

export interface HotWheelsCasting {
  id: string;
  uid: string;
  number: string;
  name: string;
  series: string;
  subtitle: string;
  rarity: RarityTier;
  creator: string;
  thumb: string;
  year: string;
  paint: string;
  accent: string;
  topSpeed: string;
  scale: string;
}

export const RARITY_META: Record<
  RarityTier,
  { label: string; short: string; badgeClass: string; dotColor: string; desc: string }
> = {
  RLC: {
    label: "RLC Grail",
    short: "RLC",
    badgeClass:
      "border-red-500/50 bg-gradient-to-r from-red-600/25 to-amber-500/20 text-amber-300",
    dotColor: "#ef4444",
    desc: "Red Line Club · Ultra-limited numbered editions",
  },
  STH: {
    label: "Super TH",
    short: "STH",
    badgeClass:
      "border-amber-400/55 bg-gradient-to-r from-amber-500/25 to-yellow-400/15 text-amber-300",
    dotColor: "#f59e0b",
    desc: "Super Treasure Hunt · Spectraflame + Real Riders",
  },
  TH: {
    label: "Treasure Hunt",
    short: "TH",
    badgeClass: "border-sky-400/50 bg-sky-500/20 text-sky-300",
    dotColor: "#38bdf8",
    desc: "Silver Flame Logo · Rare chase castings",
  },
  MAINLINE: {
    label: "Mainline",
    short: "1:64",
    badgeClass: "border-white/20 bg-white/10 text-white/80",
    dotColor: "#94a3b8",
    desc: "Classic 1:64 Blue-Card Collector Series",
  },
};

export const HOTWHEELS_CASTINGS: HotWheelsCasting[] = [
  // RLC GRAIL (2)
  {
    id: "bone-shaker",
    uid: "b588c6619ea34d85a3fb8a23f95fc583",
    number: "01/12",
    name: "Bone Shaker",
    series: "HW Legends",
    subtitle: "RLC GRAIL · OBSIDIAN CHROME",
    rarity: "RLC",
    creator: "JUSTGAME",
    thumb:
      "https://media.sketchfab.com/models/b588c6619ea34d85a3fb8a23f95fc583/thumbnails/891a678487f34cbca9de814a443487ae/abd624a8135e466195acc019c2242938.jpeg",
    year: "2026",
    paint: "#18181b",
    accent: "#f59e0b",
    topSpeed: "310 KM/H",
    scale: "1:64",
  },
  {
    id: "bttf-time-machine",
    uid: "da366d7b640f4bcb97ed8a913c494e59",
    number: "02/12",
    name: "BTTF Time Machine",
    series: "HW Screen Time",
    subtitle: "RLC GRAIL · BRUSHED STEEL",
    rarity: "RLC",
    creator: "Zorg_Sinister",
    thumb:
      "https://media.sketchfab.com/models/da366d7b640f4bcb97ed8a913c494e59/thumbnails/c3264ae12d8845cca834100e2300740a/7126eb3b7d1a4620897f258bde367264.jpeg",
    year: "2026",
    paint: "#94a3b8",
    accent: "#38bdf8",
    topSpeed: "142 KM/H",
    scale: "1:64",
  },

  // SUPER TREASURE HUNT (3)
  {
    id: "twin-mill",
    uid: "f252cc96058c4f8984294c8a3fad5ff4",
    number: "03/12",
    name: "Twin Mill",
    series: "Original 16",
    subtitle: "SUPER TH · SPECTRAFLAME EMERALD",
    rarity: "STH",
    creator: "Willie Garnarbles",
    thumb:
      "https://media.sketchfab.com/models/f252cc96058c4f8984294c8a3fad5ff4/thumbnails/743bc36fce19407bbc4f5cd902019e6b/a94529aed90640ed846c923869afba66.jpeg",
    year: "2025",
    paint: "#059669",
    accent: "#34d399",
    topSpeed: "340 KM/H",
    scale: "1:64",
  },
  {
    id: "lamborghini-terzo",
    uid: "3f699c7ce86c4ba1bad62a350766556f",
    number: "04/12",
    name: "Cyberpunk Lambo Terzo",
    series: "HW Exotics",
    subtitle: "SUPER TH · SPECTRAFLAME BLUE",
    rarity: "STH",
    creator: "lucidluke",
    thumb:
      "https://media.sketchfab.com/models/3f699c7ce86c4ba1bad62a350766556f/thumbnails/fe50e6536b674345b17f22fa0cb34e02/1121185642d94eeeb6b2188ef83d58a9.jpeg",
    year: "2026",
    paint: "#1d4ed8",
    accent: "#38bdf8",
    topSpeed: "355 KM/H",
    scale: "1:64",
  },
  {
    id: "bmw-m4-gt3",
    uid: "1892c7991b1c4715849f35014b512e33",
    number: "05/12",
    name: "BMW M4 GT3",
    series: "HW Race Day",
    subtitle: "SUPER TH · MOTORSPORT RED",
    rarity: "STH",
    creator: "Sim3D",
    thumb:
      "https://media.sketchfab.com/models/1892c7991b1c4715849f35014b512e33/thumbnails/6d419c2cbbf448fc85bd89a7f7da0784/16b6a9b846db4b33bfffac021517c372.jpeg",
    year: "2026",
    paint: "#b91c1c",
    accent: "#f87171",
    topSpeed: "312 KM/H",
    scale: "1:64",
  },

  // TREASURE HUNT (3)
  {
    id: "jack-hammer",
    uid: "64b589fd0eb54eae87805edd3b3164d0",
    number: "06/12",
    name: "Jack Hammer",
    series: "AcceleRacers",
    subtitle: "TREASURE HUNT · METAL MANIACS",
    rarity: "TH",
    creator: "Oguz Guzel",
    thumb:
      "https://media.sketchfab.com/models/64b589fd0eb54eae87805edd3b3164d0/thumbnails/4c266f02d8fd4a7995f78e9776638a0f/622c325d2aef4a68b047455b94b6df76.jpeg",
    year: "2025",
    paint: "#dc2626",
    accent: "#fbbf24",
    topSpeed: "305 KM/H",
    scale: "1:64",
  },
  {
    id: "manga-tuner",
    uid: "c1070aaa921340afaad1ba7f1939992c",
    number: "07/12",
    name: "Manga Tuner",
    series: "HW J-Imports",
    subtitle: "TREASURE HUNT · BOSOZOKU SPEC",
    rarity: "TH",
    creator: "AHarmlessPotato",
    thumb:
      "https://media.sketchfab.com/models/c1070aaa921340afaad1ba7f1939992c/thumbnails/60902bb7b3434232860c9ca31106a90b/be7da53d7361451cb21d28a48582d7a9.jpeg",
    year: "2025",
    paint: "#7c3aed",
    accent: "#c084fc",
    topSpeed: "285 KM/H",
    scale: "1:64",
  },
  {
    id: "chicane",
    uid: "44f5cfc2720e45629f5db26206a21cce",
    number: "08/12",
    name: "Chicane",
    series: "AcceleRacers",
    subtitle: "TREASURE HUNT · TEKU ELECTRIC",
    rarity: "TH",
    creator: "Willie Garnarbles",
    thumb:
      "https://media.sketchfab.com/models/44f5cfc2720e45629f5db26206a21cce/thumbnails/42c84b3ccf0c44caa25e46ecf79ab979/1f0b62216eae4bb88bc0f60252750aa8.jpeg",
    year: "2025",
    paint: "#0284c7",
    accent: "#38bdf8",
    topSpeed: "318 KM/H",
    scale: "1:64",
  },

  // MAINLINE (4)
  {
    id: "mach-speeder",
    uid: "f4d72ec86ebd4a66ba5defd713d44782",
    number: "09/12",
    name: "Mach Speeder",
    series: "HW Turbo",
    subtitle: "MAINLINE · TRACK EDITION",
    rarity: "MAINLINE",
    creator: "KOMODOZ",
    thumb:
      "https://media.sketchfab.com/models/f4d72ec86ebd4a66ba5defd713d44782/thumbnails/f943feab05b14e248a9308ffdb6d6204/dad2b0ecc05142b0b33dc8cfc92643e5.jpeg",
    year: "2024",
    paint: "#ea580c",
    accent: "#fb923c",
    topSpeed: "320 KM/H",
    scale: "1:64",
  },
  {
    id: "splittin-image-2",
    uid: "a44b48c1d4064d8eb94bc1f1d179ffcf",
    number: "10/12",
    name: "Splittin' Image 2",
    series: "HW Dream Garage",
    subtitle: "MAINLINE · TWIN COCKPIT",
    rarity: "MAINLINE",
    creator: "Robstar01",
    thumb:
      "https://media.sketchfab.com/models/a44b48c1d4064d8eb94bc1f1d179ffcf/thumbnails/ef6002fdd6984d72b90fb5b6ddbb1672/ae6cb128f92342128f111bc0c514553e.jpeg",
    year: "2024",
    paint: "#0891b2",
    accent: "#22d3ee",
    topSpeed: "300 KM/H",
    scale: "1:64",
  },
  {
    id: "ballistik",
    uid: "6fc8b04d84654a18ac8a9fda8c779d81",
    number: "11/12",
    name: "Ballistik",
    series: "Highway 35",
    subtitle: "MAINLINE · WORLD RACE",
    rarity: "MAINLINE",
    creator: "vecarz",
    thumb:
      "https://media.sketchfab.com/models/6fc8b04d84654a18ac8a9fda8c779d81/thumbnails/66d095a497074d0194c428613d687252/66d742d23b6c4e0da4bb41a2869474bc.jpeg",
    year: "2024",
    paint: "#65a30d",
    accent: "#a3e635",
    topSpeed: "315 KM/H",
    scale: "1:64",
  },
  {
    id: "dodge-charger",
    uid: "d091b514a63140bcad0267fe2b571747",
    number: "12/12",
    name: "Dodge Charger",
    series: "HW Muscle Mania",
    subtitle: "MAINLINE · STREET MUSCLE",
    rarity: "MAINLINE",
    creator: "Renafox",
    thumb:
      "https://media.sketchfab.com/models/d091b514a63140bcad0267fe2b571747/thumbnails/ce17b31a0aa64d65906c770571f89460/640x360.jpeg",
    year: "2024",
    paint: "#e11d48",
    accent: "#fb7185",
    topSpeed: "295 KM/H",
    scale: "1:64",
  },
];
