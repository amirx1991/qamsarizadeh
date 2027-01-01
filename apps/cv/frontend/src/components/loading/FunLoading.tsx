const LETTERS = "LOADING".split("");

const MESSAGES = [
  "Brewing coffee ☕",
  "Compiling pixels ⚡",
  "Herding packets 🛸",
  "Polishing the CV ✨",
];

const STICKERS = [
  "🚀",
  "⚡",
  "☕",
  "✨",
  "🎯",
  "🛸",
];

/**
 * Pure CSS animated loading screen — rendered in the static shell so it paints
 * instantly, with zero JavaScript needed before hydration.
 */
export function FunLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fun-loader fixed inset-0 z-[9999] flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 text-foreground"
    >
      <div className="fun-grid" aria-hidden="true" />
      <div className="fun-blob fun-blob-a" aria-hidden="true" />
      <div className="fun-blob fun-blob-b" aria-hidden="true" />

      {STICKERS.map((emoji, index) => (
        <span
          key={emoji}
          className={`fun-sticker fun-sticker-${index + 1}`}
          aria-hidden="true"
        >
          {emoji}
        </span>
      ))}

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        <div className="fun-orbit" aria-hidden="true">
          <span className="fun-orbit-track" />
          <span className="fun-orbit-emoji">🛸</span>
          <span className="fun-orbit-core">⚡</span>
        </div>

        <div className="fun-letters mt-6 flex items-end justify-center font-display text-5xl font-extrabold tracking-tight sm:text-7xl">
          {LETTERS.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className="fun-letter text-gradient inline-block"
              style={{ animationDelay: `${index * 0.09}s` }}
            >
              {letter}
            </span>
          ))}
          <span
            className="fun-letter inline-block text-accent"
            style={{ animationDelay: `${LETTERS.length * 0.09}s` }}
          >
            .
          </span>
        </div>

        <div className="relative mt-5 h-6 w-full">
          {MESSAGES.map((message, index) => (
            <span
              key={message}
              className="fun-message absolute inset-x-0 top-0 font-mono text-[11px] uppercase tracking-[0.24em] text-accent sm:text-xs"
              style={{ animationDelay: `${index * 1.15}s` }}
            >
              {message}
            </span>
          ))}
        </div>

        <div className="fun-bar mt-4 w-full max-w-sm" aria-hidden="true">
          <div className="fun-bar-fill" />
        </div>

        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.32em] text-muted">
          Qamsarizadeh · booting the good stuff
        </p>
      </div>
    </div>
  );
}
