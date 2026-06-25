import { useEffect, useState } from "react";
import { getHealth } from "../lib/api";

export default function HealthPill() {
  const [state, setState] = useState("checking"); // checking | ok | degraded | down

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const data = await getHealth();
        if (cancelled) return;
        setState(data.status === "ok" ? "ok" : "degraded");
      } catch {
        if (!cancelled) setState("down");
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const config = {
    checking: { color: "bg-ink-500", label: "Checking…" },
    ok: { color: "bg-signal-500", label: "System online" },
    degraded: { color: "bg-ember-500", label: "Degraded" },
    down: { color: "bg-coral-500", label: "Offline" },
  }[state];

  return (
    <div className="flex items-center gap-1.5 rounded-full border border-ink-700/10 bg-parchment-50 px-2.5 py-1">
      <span className={`h-1.5 w-1.5 rounded-full ${config.color} ${state === "ok" ? "animate-pulse-ring" : ""}`} />
      <span className="text-[11px] font-medium text-ink-600">{config.label}</span>
    </div>
  );
}
