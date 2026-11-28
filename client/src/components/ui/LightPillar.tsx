export function LightPillar({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`.trim()}
    >
      {/* Calm vertical electric-blue light beam behind the Hero */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[260px] sm:w-[420px] h-full opacity-55 dark:opacity-75"
        style={{
          background:
            "linear-gradient(180deg, rgba(56,189,248,0.28) 0%, rgba(37,99,235,0.20) 48%, rgba(37,99,235,0) 100%)",
          filter: "blur(52px)",
        }}
      />
      {/* Crisp central core beam */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-[68%] opacity-35 dark:opacity-50"
        style={{
          background:
            "linear-gradient(180deg, rgba(186,230,253,0.9) 0%, rgba(56,189,248,0.35) 55%, transparent 100%)",
        }}
      />
    </div>
  );
}
