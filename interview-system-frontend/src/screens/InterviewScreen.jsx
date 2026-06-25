import { useEffect, useRef, useState } from "react";
import { Send, Loader2, ChevronDown, ChevronUp, Quote } from "lucide-react";
import { startInterview, submitAnswer, ApiError } from "../lib/api";
import { roleMeta } from "../lib/roles";

const LOADING_LINES = [
  "Retrieving grounded context…",
  "Cross-checking against your resume…",
  "Drafting a question…",
];

function GeneratingState() {
  const [lineIdx, setLineIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLineIdx((i) => (i + 1) % LOADING_LINES.length), 1100);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink-700/10 bg-parchment-50 px-5 py-4">
      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-ember-600" />
      <span className="font-mono text-[13px] text-ink-600">{LOADING_LINES[lineIdx]}</span>
    </div>
  );
}

function TranscriptItem({ item }) {
  const [open, setOpen] = useState(false);
  const scoreColor = item.score >= 7 ? "text-signal-600" : item.score >= 4 ? "text-ember-600" : "text-coral-600";

  return (
    <div className="rounded-xl border border-ink-700/10 bg-parchment-50/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium leading-relaxed text-ink-700">
          <span className="mr-1.5 font-mono text-[11px] text-ink-500">Q{item.question_number}</span>
          {item.question}
        </p>
        {item.score != null && (
          <span className={`shrink-0 font-mono text-sm font-semibold ${scoreColor}`}>{item.score.toFixed(1)}</span>
        )}
      </div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="mt-2 flex items-center gap-1 text-[11px] font-medium text-ink-500 hover:text-ink-900"
      >
        {open ? "Hide your answer" : "View your answer"}
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>
      {open && (
        <div className="mt-2 space-y-2 border-t border-ink-700/10 pt-2.5">
          <p className="text-[13px] leading-relaxed text-ink-600">{item.answer}</p>
          {item.feedback && (
            <p className="flex items-start gap-1.5 text-[12px] italic leading-relaxed text-violet-700">
              <Quote className="mt-0.5 h-3 w-3 shrink-0" />
              {item.feedback}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function InterviewScreen({ resumeId, role, onComplete, onError }) {
  const [sessionId, setSessionId] = useState(null);
  const [question, setQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answer, setAnswer] = useState("");
  const [transcript, setTranscript] = useState([]);
  const [phase, setPhase] = useState("starting"); // starting | answering | submitting | done
  const textareaRef = useRef(null);
  const meta = roleMeta(role);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await startInterview(resumeId, role);
        if (cancelled) return;
        setSessionId(res.session_id);
        setQuestion(res.question);
        setQuestionNumber(res.question_number);
        setTotalQuestions(res.total_questions);
        setPhase("answering");
      } catch (e) {
        onError(e instanceof ApiError ? e.message : "Couldn't start the interview. Is the backend running?");
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "answering" && textareaRef.current) textareaRef.current.focus();
  }, [phase, questionNumber]);

  const handleSubmit = async () => {
    if (!answer.trim() || phase !== "answering") return;
    setPhase("submitting");
    const pendingQ = question;
    const pendingNum = questionNumber;
    const pendingAnswer = answer;

    try {
      const res = await submitAnswer(sessionId, pendingAnswer);

      // We don't get the score back inline from /answer (it scores the *previous* answer
      // server-side and returns the *next* question) — so reflect that we answered, then
      // when complete, the full scored transcript comes from /report.
      setTranscript((t) => [
        ...t,
        { question_number: pendingNum, question: pendingQ, answer: pendingAnswer, score: null, feedback: null },
      ]);
      setAnswer("");

      if (res.is_complete) {
        setPhase("done");
        onComplete(sessionId);
      } else {
        setQuestion(res.question);
        setQuestionNumber(res.question_number);
        setTotalQuestions(res.total_questions);
        setPhase("answering");
      }
    } catch (e) {
      setPhase("answering");
      onError(e instanceof ApiError ? e.message : "Couldn't submit your answer. Try again.");
    }
  };

  const onKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const progressPct = totalQuestions ? (Math.max(questionNumber - 1, 0) / totalQuestions) * 100 : 0;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 pb-16 pt-10 sm:px-10">
      {/* Progress header */}
      <div className="mb-10 animate-rise">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-violet-600">{meta.label}</span>
          <span className="font-mono text-xs text-ink-500">
            {phase === "starting" ? "—" : `${questionNumber} / ${totalQuestions}`}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-ember-500 transition-all duration-700 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Past Q&A */}
      {transcript.length > 0 && (
        <div className="mb-6 space-y-2.5">
          {transcript.map((item) => (
            <TranscriptItem key={item.question_number} item={item} />
          ))}
        </div>
      )}

      {/* Current question / loading */}
      <div className="flex-1">
        {phase === "starting" && <GeneratingState />}

        {(phase === "answering" || phase === "submitting") && question && (
          <div className="animate-rise space-y-5">
            <div className="rounded-2xl border border-ink-700/10 bg-parchment-50 p-6 shadow-card">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ember-500 font-mono text-[10px] font-semibold text-parchment-50">
                  {questionNumber}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Interview question
                </span>
              </div>
              <p className="font-display text-xl leading-snug text-ink-900">{question}</p>
            </div>

            <div>
              <textarea
                ref={textareaRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={onKeyDown}
                disabled={phase === "submitting"}
                placeholder="Type your answer — be specific, the system favors substance over length."
                maxLength={6000}
                rows={6}
                className="w-full resize-none rounded-2xl border border-ink-700/15 bg-parchment-50 p-5 text-[14px] leading-relaxed text-ink-900 placeholder:text-ink-500/60 transition-colors focus:border-ember-500 focus:outline-none disabled:opacity-60"
              />
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-[11px] text-ink-500">{answer.length} / 6000</span>
                <button
                  onClick={handleSubmit}
                  disabled={!answer.trim() || phase === "submitting"}
                  className={[
                    "flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200",
                    answer.trim() && phase !== "submitting"
                      ? "bg-ink-900 text-parchment-50 hover:bg-ember-600"
                      : "cursor-not-allowed bg-ink-700/10 text-ink-500",
                  ].join(" ")}
                >
                  {phase === "submitting" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Scoring &amp; generating next…
                    </>
                  ) : (
                    <>
                      Submit answer
                      <Send className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-ink-500">
                Tip: <kbd className="rounded bg-ink-900/5 px-1 py-0.5 font-mono">⌘/Ctrl + Enter</kbd> to submit
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
