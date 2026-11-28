import { useState } from "react";
import { Github, Facebook, Instagram, Check, Copy } from "lucide-react";

export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("g11arnadoc@gmail.com").catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer id="contact" className="bg-slate-950/95 text-white pt-20 pb-28 sm:py-32 relative overflow-hidden border-t border-blue-500/15">
      <div className="container max-w-7xl px-5 sm:px-6 mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center mb-16 sm:mb-24">
          {/* Left: Monumental Headline */}
          <div className="space-y-6 sm:space-y-8 text-center lg:text-left">
            <span className="inline-block text-[11px] font-mono uppercase tracking-[0.3em] text-sky-400">
              [ contact ]
            </span>
            <h2 className="text-5xl sm:text-6xl md:text-8xl xl:text-9xl font-display font-black tracking-tighter leading-[0.85] uppercase">
              LET'S <span className="text-primary-gradient">TALK</span>
              <br />
              SHOP
            </h2>
            <p className="text-base sm:text-xl text-zinc-400 max-w-md mx-auto lg:mx-0 font-medium leading-relaxed">
              Available for full-time opportunities or selective freelance projects.
              Let's build something that breaks the internet.
            </p>
          </div>

          {/* Right: Figma Selection-Box CTA + Direct Line */}
          <div className="flex flex-col items-center lg:items-end">
            {/* Figma Bounding-Box CTA */}
            <div
              className="relative inline-block px-7 py-10 sm:px-14 sm:py-12 border-2 border-blue-500 mb-14 max-w-full"
              style={{
                background:
                  "repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 4px, transparent 4px 12px), rgba(2,6,23,0.65)",
              }}
            >
              {/* 4 Corner Transform Handles */}
              <span className="absolute -left-[8px] -top-[8px] w-3.5 h-3.5 bg-white border-2 border-blue-500 rounded-[3px]" />
              <span className="absolute -right-[8px] -top-[8px] w-3.5 h-3.5 bg-white border-2 border-blue-500 rounded-[3px]" />
              <span className="absolute -left-[8px] -bottom-[8px] w-3.5 h-3.5 bg-white border-2 border-blue-500 rounded-[3px]" />
              <span className="absolute -right-[8px] -bottom-[8px] w-3.5 h-3.5 bg-white border-2 border-blue-500 rounded-[3px]" />

              {/* Top Tag: DIRECT LINE */}
              <span className="absolute left-1/2 -translate-x-1/2 -top-7 px-3 py-1 rounded-lg bg-slate-950 border border-white/25 text-zinc-200 text-[10px] font-extrabold tracking-[0.14em] uppercase whitespace-nowrap">
                DIRECT LINE
              </span>

              {/* Glossy 3D Get in touch Button */}
              <a
                href="mailto:g11arnadoc@gmail.com"
                data-cursor="email me"
                className="inline-flex items-center justify-center gap-2 font-extrabold text-xl sm:text-3xl text-white px-7 py-4 sm:px-9 sm:py-5 rounded-2xl bg-gradient-to-b from-sky-400 via-blue-600 to-blue-700 transition-all duration-300 hover:scale-105 whitespace-nowrap"
                style={{
                  boxShadow:
                    "inset 0 2px 2px rgba(255,255,255,0.5), inset 0 -4px 6px rgba(0,0,0,0.35), 0 10px 30px rgba(37,99,235,0.45)",
                }}
              >
                Get in touch →
              </a>

              {/* Bottom Tag: START HERE */}
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-7 px-3.5 py-1 rounded-lg bg-gradient-to-b from-blue-500 to-blue-700 border border-sky-400/60 text-white text-[10px] font-extrabold tracking-[0.14em] uppercase whitespace-nowrap shadow-md shadow-blue-600/30">
                START HERE
              </span>

              {/* Floating Collaborator Cursor Badge */}
              <div
                aria-hidden="true"
                className="hidden sm:flex items-start pointer-events-none absolute -right-5 top-[44%] translate-x-[42%]"
              >
                <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
                  <path
                    d="M3 3l32 13-13 5-5 14z"
                    fill="#2563eb"
                    stroke="#93c5fd"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mt-7 -ml-1 px-3.5 py-1.5 rounded-full bg-slate-950 border border-white/25 text-white text-xs font-medium whitespace-nowrap shadow-xl">
                  Catherine Arnado
                </span>
              </div>
            </div>

            {/* Direct Contact Details + Copy Email */}
            <div className="text-center lg:text-right space-y-2.5 mb-8 w-full">
              <a
                href="mailto:g11arnadoc@gmail.com"
                className="block text-xl sm:text-3xl hover:text-sky-400 transition-all font-black tracking-tighter break-all"
              >
                g11arnadoc@gmail.com
              </a>
              <a
                href="tel:+639056829865"
                className="block text-base sm:text-lg text-zinc-400 hover:text-white transition-all font-bold"
              >
                +63 905 682 9865
              </a>
              <div className="pt-2 flex justify-center lg:justify-end">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-sky-300 text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Email
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-3.5 sm:gap-4 justify-center lg:justify-end w-full">
              {[
                { icon: Github, label: "GitHub", href: "https://github.com/katto-1204", color: "hover:bg-zinc-800" },
                { icon: Facebook, label: "Facebook", href: "https://facebook.com/katto.jsx", color: "hover:bg-blue-600" },
                { icon: Instagram, label: "Instagram", href: "https://instagram.com/katto.jsx", color: "hover:bg-sky-600" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-white/10 bg-white/[0.03] flex items-center justify-center transition-all duration-300 hover:scale-110 hover:border-blue-500/50 hover:bg-blue-500/10 ${social.color}`}
                >
                  <social.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-10 sm:pt-12 flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8 w-full text-center md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tighter">
              KATTO<span className="text-primary-gradient">.JSX</span>
            </h3>
            <p className="text-zinc-500 text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] mt-2">
              Design Engineer &amp; Creative Developer
            </p>
          </div>
          <div className="md:text-right">
            <p className="text-zinc-500 text-[11px] sm:text-xs font-bold uppercase tracking-widest">
              © 2026 Catherine Arnado. Built with Precision.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Ambient Background */}
      <div
        className="absolute -bottom-48 -right-48 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(56,189,248,0.14) 0%, transparent 70%)" }}
      />
      <div
        className="absolute -top-48 -left-48 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)" }}
      />
    </footer>
  );
}
