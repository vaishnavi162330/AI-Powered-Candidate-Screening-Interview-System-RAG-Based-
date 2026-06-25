function colorForScore(score) {
  if (score >= 7) return "var(--color-signal-500)";
  if (score >= 4) return "var(--color-ember-500)";
  return "var(--color-coral-500)";
}

export default function ScoreRing({ score, size = 64, strokeWidth = 6, label, animate = true }) {
  const max = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, score / max));
  const offset = circumference * (1 - pct);
  const color = colorForScore(score);

  return (
    <div className="relative inline-flex flex-col items-center justify-center" style={{ width: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-ink-700)"
          strokeOpacity={0.08}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animate ? offset : offset}
          style={{
            transition: animate ? "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1)" : "none",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-sm font-semibold text-ink-900" style={{ fontSize: size * 0.26 }}>
          {score.toFixed(1)}
        </span>
      </div>
      {label && <span className="mt-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-500">{label}</span>}
    </div>
  );
}
