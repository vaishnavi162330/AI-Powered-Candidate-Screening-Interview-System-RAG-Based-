import { useEffect, useState } from "react";
import { Loader2, RotateCcw, FileText, ChevronDown, ChevronUp, BookOpen, AlertCircle } from "lucide-react";
import { getReport, ApiError } from "../lib/api";
import { roleMeta } from "../lib/roles";
import ScoreRing from "../components/ScoreRing";

function QnACard({ item, index }) {
  const [open, setOpen] = useState(index === 0);
  const scoreColor = item.score >= 7 ? "text-signal-600" : item.score >= 4 ? "text-ember-600" : "text-coral-600";
  const barColor = item.score >= 7 ? "bg-signal-500" : item.score >= 4 ? "bg-ember-500" : "bg-coral-500";

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-700/10 bg-parchment-50 shadow-card">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-ink-900/[0.015]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-900/[0.05] font-mono text-[11px] font-semibold text-ink-700">
            {item.question_number}
          </span>
          <p className="truncate text-[13px] font-medium text-ink-900">{item.question}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {item.score != null && <span className={`font-mono text-sm font-semibold ${scoreColor}`}>{item.score.toFixed(1)}</span>}
          {open ? <ChevronUp className="h-4 w-4 text-ink-500" /> : <ChevronDown className="h-4 w-4 text-ink-500" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-ink-700/10 px-5 py-4 animate-rise">
          {item.score != null && (
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-ink-700/10">
              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${(item.score / 10) * 100}%` }} />
            </div>
          )}

          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-500">Candidate's answer</p>
          <p className="mb-4 text-[13px] leading-relaxed text-ink-700">{item.answer}</p>

          {item.feedback && (
            <div className="mb-4 rounded-xl bg-violet-600/[0.06] p-3.5">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-violet-700">Feedback</p>
              <p className="text-[13px] leading-relaxed text-violet-900/80">{item.feedback}</p>
            </div>
          )}

          {item.source_chunks?.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                <BookOpen className="h-3 w-3" /> Grounded in
              </p>
              <div className="flex flex-wrap gap-1.5">
                {item.source_chunks.map((src, i) => (
                  <span key={i} className="rounded-md bg-ink-900/[0.04] px-2 py-1 font-mono text-[10.5px] text-ink-600">
                    {src}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ReportScreen({ sessionId, onRestart }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    const fetchReport = async () => {
      try {
        const data = await getReport(sessionId);
        if (cancelled) return;
        // average_score/summary are written right after the final answer scores —
        // poll briefly in case this request lands a beat before that write completes.
        if (data.average_score == null && attempts < 6) {
          attempts += 1;
          setTimeout(fetchReport, 700);
          return;
        }
        setReport(data);
        setLoading(false);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof ApiError ? e.message : "Couldn't load the report.");
        setLoading(false);
      }
    };
    fetchReport();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6">
        <Loader2 className="h-5 w-5 animate-spin text-ember-600" />
        <p className="font-mono text-[13px] text-ink-600">Compiling your report…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <AlertCircle className="h-6 w-6 text-coral-600" />
        <p className="text-sm text-ink-700">{error}</p>
        <button
          onClick={onRestart}
          className="flex items-center gap-2 rounded-full bg-ink-900 px-5 py-2.5 text-sm font-semibold text-parchment-50 hover:bg-ember-600"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Start over
        </button>
      </div>
    );
  }

  const meta = roleMeta(report.role);
  const avg = report.average_score ?? 0;
  const verdict = avg >= 7 ? "Strong showing" : avg >= 4.5 ? "Solid, with gaps" : "Needs development";

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 pb-20 pt-10 sm:px-10">
      <div className="mb-10 animate-rise text-center">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-violet-600">{meta.label}</span>
        <h1 className="font-display mt-2 text-3xl font-medium text-ink-900">Interview complete</h1>
      </div>

      {/* Summary card */}
      <div className="mb-8 flex flex-col items-center gap-6 rounded-2xl border border-ink-700/10 bg-parchment-50 p-8 text-center shadow-lift animate-rise sm:flex-row sm:text-left">
        <ScoreRing score={avg} size={92} strokeWidth={7} animate />
        <div className="flex-1">
          <p className="font-display text-xl text-ink-900">{verdict}</p>
          <p className="mt-1 text-[13px] text-ink-500">
            Average across {report.qna.length} question{report.qna.length !== 1 ? "s" : ""}
          </p>
          {report.summary && <p className="mt-3 text-[13px] leading-relaxed text-ink-700">{report.summary}</p>}
        </div>
      </div>

      {/* Per-question breakdown */}
      <div className="mb-3 flex items-center gap-2 animate-rise" style={{ animationDelay: "80ms" }}>
        <FileText className="h-3.5 w-3.5 text-ink-500" />
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-500">Question-by-question</h2>
      </div>
      <div className="space-y-2.5 animate-rise" style={{ animationDelay: "120ms" }}>
        {report.qna.map((item, i) => (
          <QnACard key={item.question_number} item={item} index={i} />
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <button
          onClick={onRestart}
          className="flex items-center gap-2 rounded-full border border-ink-700/15 bg-parchment-50 px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:border-ember-500 hover:text-ember-600"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Run another interview
        </button>
      </div>
    </div>
  );
}
