import { AlertTriangle, X } from "lucide-react";

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4 animate-rise">
      <div className="flex max-w-md items-start gap-3 rounded-xl border border-coral-500/20 bg-ink-900 px-4 py-3 shadow-lift">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-coral-500" />
        <p className="text-[13px] leading-relaxed text-parchment-100">{message}</p>
        <button onClick={onDismiss} className="ml-1 shrink-0 text-parchment-100/50 hover:text-parchment-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
