import { useCallback, useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  X,
  ArrowRight,
  BrainCircuit,
  ChartScatter,
  ServerCog,
  Sigma,
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { ROLE_CATALOG } from "../lib/roles";
import { uploadResume, getRoles, ApiError } from "../lib/api";

const ICONS = { BrainCircuit, ChartScatter, ServerCog, Sigma, Sparkles };

export default function LandingScreen({ onReady }) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [role, setRole] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | uploading | uploaded | error
  const [error, setError] = useState("");
  const [resumeResult, setResumeResult] = useState(null);
  const [availableRoles, setAvailableRoles] = useState(null);
  const inputRef = useRef(null);

  const checkAvailableRoles = useCallback(async () => {
    try {
      const data = await getRoles();
      setAvailableRoles(new Set(data.roles || []));
    } catch {
      setAvailableRoles(null); // backend not ready yet — don't block UI on this
    }
  }, []);

  useEffect(() => {
    checkAvailableRoles();
  }, [checkAvailableRoles]);

  const handleFile = async (selected) => {
    if (!selected) return;
    const validExt = /\.(pdf|txt)$/i.test(selected.name);
    if (!validExt) {
      setError("Please upload a .pdf or .txt file.");
      setStatus("error");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError("File exceeds the 10MB limit.");
      setStatus("error");
      return;
    }

    setFile(selected);
    setStatus("uploading");
    setError("");

    try {
      const result = await uploadResume(selected);
      setResumeResult(result);
      setStatus("uploaded");
    } catch (e) {
      setStatus("error");
      setError(e instanceof ApiError ? e.message : "Couldn't reach the server. Is the backend running?");
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const reset = () => {
    setFile(null);
    setResumeResult(null);
    setStatus("idle");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const canProceed = status === "uploaded" && role && resumeResult;

  return (
    <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 pb-20 pt-10 sm:px-10">
      {/* Hero */}
      <header className="mb-14 animate-rise">
        <div className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-violet-600">
          <span className="h-1.5 w-1.5 rounded-full bg-signal-500 animate-pulse-ring" />
          Role-grounded technical screening
        </div>
        <h1 className="font-display max-w-3xl text-balance text-5xl font-medium leading-[1.05] tracking-tight text-ink-900 sm:text-6xl">
          An interview that reads your resume
          <span className="italic text-ember-600"> before it asks a single question.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-600">
          Upload a resume, pick a role, and the system builds each question live from a
          grounded knowledge base — scoped to what you actually claim to know.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Upload card */}
        <div className="lg:col-span-3 animate-rise" style={{ animationDelay: "80ms" }}>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-900 font-mono text-[10px] font-semibold text-parchment-50">
              1
            </span>
            <h2 className="text-sm font-semibold text-ink-900">Upload your resume</h2>
          </div>

          {!file || status === "error" ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={[
                "group relative flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-8 py-10 text-center transition-all duration-200",
                dragActive
                  ? "border-ember-500 bg-ember-500/5 scale-[1.01]"
                  : "border-ink-700/15 bg-parchment-50 hover:border-ember-400 hover:bg-ember-500/[0.03]",
              ].join(" ")}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.txt"
                className="sr-only"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ink-900/[0.04] text-ink-700 transition-colors group-hover:bg-ember-500/10 group-hover:text-ember-600">
                <UploadCloud className="h-6 w-6" strokeWidth={1.6} />
              </div>
              <p className="text-[15px] font-medium text-ink-900">
                Drop your resume here, or <span className="text-ember-600 underline underline-offset-2">browse</span>
              </p>
              <p className="mt-1.5 text-xs text-ink-500">PDF or TXT &middot; up to 10MB</p>
              {status === "error" && (
                <div className="mt-5 flex items-center gap-2 rounded-lg bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {error}
                </div>
              )}
            </label>
          ) : (
            <div className="rounded-2xl border border-ink-700/10 bg-parchment-50 p-6 shadow-card animate-rise">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-900/[0.04] text-ink-700">
                    <FileText className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink-900 break-all">{file.name}</p>
                    <p className="mt-0.5 text-xs text-ink-500">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                </div>
                <button
                  onClick={reset}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
                  aria-label="Remove file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {status === "uploading" && (
                <div className="mt-5 flex items-center gap-2.5 text-sm text-ink-600">
                  <Loader2 className="h-4 w-4 animate-spin text-ember-600" />
                  Extracting skills &amp; domains&hellip;
                </div>
              )}

              {status === "uploaded" && resumeResult && (
                <div className="mt-5 border-t border-ink-700/10 pt-5">
                  <div className="mb-3 flex items-center gap-2 text-sm font-medium text-signal-600">
                    <CheckCircle2 className="h-4 w-4" />
                    Parsed successfully
                  </div>
                  {resumeResult.extracted_skills?.length > 0 && (
                    <div className="mb-3">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                        Detected skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {resumeResult.extracted_skills.slice(0, 12).map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-violet-600/8 px-2 py-1 font-mono text-[11px] font-medium text-violet-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {resumeResult.extracted_domains?.length > 0 && (
                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-500">
                        Domain exposure
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {resumeResult.extracted_domains.slice(0, 8).map((d) => (
                          <span
                            key={d}
                            className="rounded-md bg-ember-500/10 px-2 py-1 font-mono text-[11px] font-medium text-ember-700"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Role select */}
        <div className="lg:col-span-2 animate-rise" style={{ animationDelay: "140ms" }}>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-900 font-mono text-[10px] font-semibold text-parchment-50">
              2
            </span>
            <h2 className="text-sm font-semibold text-ink-900">Choose a role</h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {ROLE_CATALOG.map((r) => {
              const Icon = ICONS[r.icon] || Sparkles;
              const selected = role === r.slug;
              const ingested = availableRoles ? availableRoles.has(r.slug) : true;
              return (
                <button
                  key={r.slug}
                  onClick={() => setRole(r.slug)}
                  className={[
                    "group flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-150",
                    selected
                      ? "border-ember-500 bg-ember-500/[0.06] shadow-card"
                      : "border-ink-700/10 bg-parchment-50 hover:border-ink-700/25",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      selected ? "bg-ember-500 text-parchment-50" : "bg-ink-900/[0.04] text-ink-700",
                    ].join(" ")}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.7} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-ink-900">{r.label}</p>
                      {availableRoles && !ingested && (
                        <span className="rounded-full bg-ink-700/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-500">
                          Not ingested
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{r.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-10 flex items-center justify-between gap-4 animate-rise" style={{ animationDelay: "200ms" }}>
        <p className="text-xs text-ink-500">
          {!file && "Start by adding a resume."}
          {file && status === "uploaded" && !role && "Now pick the role you're screening for."}
          {canProceed && "Ready — your first question is generated live."}
        </p>
        <button
          disabled={!canProceed}
          onClick={() => onReady({ resumeId: resumeResult.resume_id, role })}
          className={[
            "group flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200",
            canProceed
              ? "bg-ink-900 text-parchment-50 shadow-lift hover:bg-ember-600 hover:shadow-[0_8px_30px_-6px_rgba(232,133,74,0.5)]"
              : "cursor-not-allowed bg-ink-700/10 text-ink-500",
          ].join(" ")}
        >
          Begin interview
          <ArrowRight className={`h-4 w-4 transition-transform ${canProceed ? "group-hover:translate-x-0.5" : ""}`} />
        </button>
      </div>
    </div>
  );
}
