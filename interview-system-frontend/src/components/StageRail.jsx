export default function StageRail({ stages, currentIndex }) {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {stages.map((stage, i) => {
        const state = i < currentIndex ? "done" : i === currentIndex ? "active" : "upcoming";
        return (
          <div key={stage} className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <div
                className={[
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-colors duration-300",
                  state === "done" && "bg-violet-600 text-parchment-50",
                  state === "active" && "bg-ember-500 text-parchment-50 shadow-[0_0_0_4px_rgba(232,133,74,0.18)]",
                  state === "upcoming" && "bg-ink-700/10 text-ink-500",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {i + 1}
              </div>
              <span
                className={[
                  "hidden text-[13px] font-medium sm:inline",
                  state === "upcoming" ? "text-ink-500" : "text-ink-900",
                ].join(" ")}
              >
                {stage}
              </span>
            </div>
            {i < stages.length - 1 && (
              <div className={`h-px w-6 sm:w-10 ${i < currentIndex ? "bg-violet-500" : "bg-ink-700/15"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
