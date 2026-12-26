"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ClipboardList,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SAMPLE_PROFILE_LABEL, SAMPLE_RESULT } from "@/lib/data";
import type { ResearchResult, Status } from "@/lib/types";
import { API_URL, LEVELS, STATES } from "@/lib/types";
import { ResultCard, STATUS_META } from "@/components/scheme-card";

const AGENT_STEPS = [
  { name: "Planner", detail: "Planning sources for your state + central NSP" },
  { name: "Researcher", detail: "Running eligibility rules on all 27 schemes" },
  { name: "Critic", detail: "Verifying official sources and dates" },
  { name: "Writer", detail: "Writing your cited report and checklist" },
];

type Phase = "idle" | "loading" | "done" | "error";

const inputCls =
  "w-full rounded-xl border border-line bg-paper/60 px-4 py-3 text-[15px] font-medium text-ink transition hover:border-navy-200 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-600/15";
const labelCls =
  "mb-2 block text-[11px] font-bold uppercase tracking-[0.16em] text-slate-ink";

const DONUT_COLORS: Record<Status, string> = {
  eligible: "#14a38e",
  possibly_eligible: "#c98a1b",
  not_eligible: "#c3d2e6",
};

function Donut({ counts }: { counts: Record<Status, number> }) {
  const total = Math.max(
    counts.eligible + counts.possibly_eligible + counts.not_eligible,
    1
  );
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const segments = (Object.keys(DONUT_COLORS) as Status[]).map((s) => {
    const frac = counts[s] / total;
    const seg = { status: s, dash: frac * c, offset: -offset * c };
    offset += frac;
    return seg;
  });
  return (
    <div className="relative h-[148px] w-[148px] shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" role="img"
        aria-label={`${counts.eligible} eligible, ${counts.possibly_eligible} possibly eligible, ${counts.not_eligible} not eligible`}>
        <circle cx="64" cy="64" r={r} fill="none" stroke="#eef3fa" strokeWidth="15" />
        {segments.map((seg) => (
          <circle
            key={seg.status}
            className="donut-seg"
            cx="64"
            cy="64"
            r={r}
            fill="none"
            stroke={DONUT_COLORS[seg.status]}
            strokeWidth="15"
            strokeDasharray={`${Math.max(seg.dash - 2, 0)} ${c}`}
            strokeDashoffset={seg.offset}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="numeral text-4xl font-black text-navy-900">{total}</span>
        <span className="text-center text-[9px] font-bold uppercase leading-tight tracking-[0.14em] text-slate-ink">
          schemes
          <br />
          checked
        </span>
      </div>
    </div>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const frac = total ? done / total : 0;
  return (
    <div className="relative h-[68px] w-[68px] shrink-0">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" role="progressbar"
        aria-valuenow={done} aria-valuemax={total} aria-label="Documents ready">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#eef3fa" strokeWidth="7" />
        <circle
          cx="32" cy="32" r={r} fill="none" stroke="#14a38e" strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${frac * c} ${c}`}
          style={{ transition: "stroke-dasharray 0.6s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <span className="numeral absolute inset-0 flex items-center justify-center text-sm font-black text-navy-900">
        {done}/{total}
      </span>
    </div>
  );
}

function ResearchInner() {
  const params = useSearchParams();
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Status>("eligible");
  const [checkedDocs, setCheckedDocs] = useState<Set<string>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    state: "AP",
    education_level: "undergraduate",
    category: "OBC",
    family_income_inr: "180000",
    gender: "",
    minority: false,
    disability: false,
  });

  function showResult(data: ResearchResult, sample: boolean, scroll = true) {
    setResult(data);
    setIsSample(sample);
    setTab(data.counts.eligible > 0 ? "eligible" : "possibly_eligible");
    setCheckedDocs(new Set());
    setPhase("done");
    if (scroll)
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      );
  }

  useEffect(() => {
    if (params.get("sample") === "1") showResult(SAMPLE_RESULT, true, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPhase("loading");
    setStep(0);
    setError("");
    const timer = setInterval(
      () => setStep((s) => Math.min(s + 1, AGENT_STEPS.length - 1)),
      650
    );
    try {
      const res = await fetch(`${API_URL}/research`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: form.state,
          education_level: form.education_level,
          category: form.category,
          family_income_inr: form.family_income_inr
            ? Number(form.family_income_inr)
            : null,
          gender: form.gender || null,
          minority: form.minority,
          disability: form.disability,
        }),
      });
      if (!res.ok) throw new Error(`API responded ${res.status}`);
      const data = (await res.json()) as ResearchResult;
      await new Promise((r) => setTimeout(r, 900));
      showResult(data, false);
    } catch {
      setError(
        "The AURA backend could not be reached, so no results were generated. " +
          "We will not invent eligibility answers. Start the FastAPI service " +
          `(${API_URL}) and try again, or view the labelled sample report.`
      );
      setPhase("error");
    } finally {
      clearInterval(timer);
    }
  }

  const verification = result?.verification?.deadline_not_recorded;

  return (
    <div className="blueprint bg-paper">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
        <div className="rise max-w-3xl">
          <p className="eyebrow text-teal-700">Eligibility research</p>
          <h1 className="display mt-5 text-4xl text-navy-900 sm:text-6xl">
            Which scholarships do you{" "}
            <span className="serif-accent text-teal-600">qualify</span> for?
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-ink">
            Tell AURA about yourself. Four agents research 27 central and state
            schemes and explain every result — reasons, documents, official links.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[400px_1fr]">
          {/* ── Form ─────────────────────────────────────────── */}
          <form
            onSubmit={submit}
            className="card-shadow-lg overflow-hidden rounded-3xl border border-line bg-white lg:sticky lg:top-24"
            aria-label="Student profile"
          >
            <div className="relative overflow-hidden bg-navy-950 px-7 py-6 text-white">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="eyebrow text-teal-400">Step 01</p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight">Your profile</h2>
                </div>
                <span className="numeral text-5xl font-black text-white/10" aria-hidden>
                  01
                </span>
              </div>
            </div>

            <div className="space-y-5 p-7">
              <div>
                <label htmlFor="state" className={labelCls}>State</label>
                <select id="state" className={inputCls} value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}>
                  {Object.entries(STATES).map(([k, v]) => (
                    <option key={k} value={k}>{v} ({k})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="level" className={labelCls}>Education level</label>
                <select id="level" className={inputCls} value={form.education_level}
                  onChange={(e) => setForm({ ...form, education_level: e.target.value })}>
                  {Object.entries(LEVELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="category" className={labelCls}>Category</label>
                  <select id="category" className={inputCls} value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {["SC", "ST", "OBC", "EBC", "GENERAL"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="gender" className={labelCls}>Gender</label>
                  <select id="gender" className={inputCls} value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Prefer not to say</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="income" className={labelCls}>
                  Family income per year (₹)
                </label>
                <input id="income" type="number" min={0} inputMode="numeric"
                  className={inputCls} value={form.family_income_inr}
                  onChange={(e) => setForm({ ...form, family_income_inr: e.target.value })}
                  placeholder="e.g. 180000" />
                <p className="mt-2 text-xs font-medium text-slate-ink">
                  Used only to check income caps. Nothing is stored.
                </p>
              </div>
              <div className="space-y-2.5">
                {(
                  [
                    ["minority", "I belong to a minority community"],
                    ["disability", "I am a student with disability"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                      form[key]
                        ? "border-teal-600/40 bg-teal-50 text-teal-700"
                        : "border-line bg-paper/60 text-ink/85 hover:border-navy-200"
                    }`}>
                    <input type="checkbox" className="h-4 w-4 rounded accent-teal-600"
                      checked={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
                    {label}
                  </label>
                ))}
              </div>

              <button type="submit" disabled={phase === "loading"}
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-4 text-[15px] font-bold text-white transition hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-60">
                {phase === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Agents researching…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-teal-400" aria-hidden />
                    Run eligibility research
                  </>
                )}
              </button>
              <button type="button" onClick={() => showResult(SAMPLE_RESULT, true)}
                className="w-full rounded-full border-2 border-navy-900/15 bg-white px-5 py-3 text-sm font-bold text-navy-900 transition hover:border-navy-900/40">
                View sample report
              </button>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-ink">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden />
                AURA guides and prepares only. You apply yourself on the official
                portal — no login, no Aadhaar, no submission by AURA.
              </p>
            </div>
          </form>

          {/* ── Results column ───────────────────────────────── */}
          <div ref={resultsRef} className="scroll-mt-24">
            {phase === "idle" && (
              <div className="card-shadow relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-navy-200 bg-white p-10 text-center">
                <p className="outline-word outline-word-light pointer-events-none absolute text-[150px]" aria-hidden>
                  AURA
                </p>
                <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-teal-400">
                  <ClipboardList className="h-8 w-8" aria-hidden />
                </span>
                <h2 className="relative mt-6 text-2xl font-bold tracking-tight text-navy-900">
                  Your report will appear here
                </h2>
                <p className="relative mt-3 max-w-md leading-relaxed text-slate-ink">
                  Eligible schemes with reasons, a combined document checklist,
                  and official apply links — researched by the planner,
                  researcher, critic and writer agents.
                </p>
                <div className="relative mt-8 flex items-center gap-2" aria-hidden>
                  {AGENT_STEPS.map((s, i) => (
                    <span key={s.name} className="flex items-center gap-2">
                      <span className="rounded-full bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-700">
                        {s.name}
                      </span>
                      {i < AGENT_STEPS.length - 1 && (
                        <span className="h-px w-4 bg-line" />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {phase === "loading" && (
              <div className="card-shadow rounded-3xl border border-line bg-white p-8 lg:p-10"
                role="status" aria-live="polite">
                <p className="eyebrow text-teal-700">Pipeline running</p>
                <h2 className="display mt-3 text-3xl text-navy-900">Agents at work</h2>
                <ol className="relative mt-9 space-y-7">
                  <span className="absolute bottom-4 left-[21px] top-4 w-px bg-line" aria-hidden />
                  {AGENT_STEPS.map((s, i) => (
                    <li key={s.name} className="relative flex items-start gap-5">
                      <span className={`z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black transition-all duration-500 ${
                        i < step
                          ? "bg-teal-500 text-white"
                          : i === step
                            ? "bg-navy-900 text-teal-400 ring-4 ring-teal-600/20"
                            : "bg-navy-50 text-slate-ink"
                      }`}>
                        {i < step ? <Check className="h-5 w-5" aria-hidden /> : `0${i + 1}`}
                      </span>
                      <div className={i > step ? "opacity-40" : ""}>
                        <p className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-navy-900">
                          {s.name}
                          {i === step && (
                            <span className="pulse-dot h-2 w-2 rounded-full bg-teal-500" aria-hidden />
                          )}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-ink">{s.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {phase === "error" && (
              <div className="card-shadow rounded-3xl border border-amber-ink/30 bg-amber-bg p-8 lg:p-10" role="alert">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="mt-1 h-7 w-7 shrink-0 text-amber-ink" aria-hidden />
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                      Backend offline — no results shown
                    </h2>
                    <p className="mt-3 leading-relaxed text-ink/85">{error}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button type="button" onClick={() => setPhase("idle")}
                        className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-bold text-white hover:bg-navy-700">
                        <RotateCcw className="h-4 w-4" aria-hidden />
                        Try again
                      </button>
                      <button type="button" onClick={() => showResult(SAMPLE_RESULT, true)}
                        className="rounded-full border-2 border-navy-900/20 bg-white px-5 py-3 text-sm font-bold text-navy-900 hover:border-navy-900/40">
                        View sample report instead
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {phase === "done" && result && (
              <div className="rise space-y-6">
                {isSample && (
                  <div className="flex items-start gap-3.5 rounded-3xl border border-navy-100 bg-navy-50 p-6">
                    <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-navy-700" aria-hidden />
                    <p className="text-sm leading-relaxed text-ink/85">
                      <span className="font-bold text-navy-900">Sample report.</span>{" "}
                      Real output generated by the AURA pipeline for this profile:{" "}
                      {SAMPLE_PROFILE_LABEL}. Run the form with your own details
                      for your report.
                    </p>
                  </div>
                )}

                {/* Summary dashboard */}
                <section className="card-shadow overflow-hidden rounded-3xl border border-line bg-white" aria-label="Summary">
                  <div className="flex flex-wrap items-center gap-8 p-7 lg:p-9">
                    <Donut counts={result.counts} />
                    <div className="min-w-[240px] flex-1">
                      <p className="eyebrow text-teal-700">Research summary</p>
                      <h2 className="display mt-3 text-3xl text-navy-900">
                        {result.counts.eligible} schemes you{" "}
                        <span className="serif-accent text-teal-600">qualify</span> for
                      </h2>
                      <div className="mt-6 grid grid-cols-3 gap-3">
                        {(
                          [
                            ["eligible", "text-teal-600"],
                            ["possibly_eligible", "text-amber-ink"],
                            ["not_eligible", "text-navy-900"],
                          ] as [Status, string][]
                        ).map(([s, cls]) => (
                          <button key={s} type="button" onClick={() => setTab(s)}
                            aria-pressed={tab === s}
                            className={`rounded-2xl border-2 p-4 text-left transition ${
                              tab === s
                                ? "border-navy-900 bg-paper"
                                : "border-line bg-white hover:border-navy-200"
                            }`}>
                            <span className={`numeral block text-4xl font-black ${cls}`}>
                              {result.counts[s]}
                            </span>
                            <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-ink">
                              {STATUS_META[s].label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {verification && verification.count > 0 && (
                    <div className="flex items-start gap-3.5 border-t border-amber-ink/20 bg-amber-bg px-7 py-5 lg:px-9">
                      <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-amber-ink" aria-hidden />
                      <p className="text-sm leading-relaxed text-ink/85">
                        <span className="font-bold text-navy-900">
                          Deadlines need verification.
                        </span>{" "}
                        Current-cycle deadlines are not recorded for{" "}
                        {verification.count} schemes in the dataset — verify on
                        the official portal before applying. AURA never invents a date.
                      </p>
                    </div>
                  )}
                </section>

                {/* Document checklist */}
                {result.document_checklist.length > 0 && (
                  <section className="card-shadow rounded-3xl border border-line bg-white p-7 lg:p-9" aria-label="Document checklist">
                    <div className="flex items-center justify-between gap-5">
                      <div>
                        <p className="eyebrow text-teal-700">Prepare</p>
                        <h2 className="mt-2.5 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-navy-900">
                          <ClipboardList className="h-6 w-6 text-teal-600" aria-hidden />
                          Documents to keep ready
                        </h2>
                        <p className="mt-1.5 text-sm text-slate-ink">
                          Tick each document as you gather it.
                        </p>
                      </div>
                      <ProgressRing done={checkedDocs.size} total={result.document_checklist.length} />
                    </div>
                    <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {result.document_checklist.map((doc) => {
                        const done = checkedDocs.has(doc);
                        return (
                          <li key={doc}>
                            <label className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium capitalize transition ${
                              done
                                ? "border-teal-600/40 bg-teal-50 text-teal-700"
                                : "border-line bg-paper/50 text-ink/85 hover:border-navy-200 hover:bg-white"
                            }`}>
                              <input type="checkbox" className="h-4 w-4 shrink-0 accent-teal-600"
                                checked={done}
                                onChange={() =>
                                  setCheckedDocs((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(doc)) next.delete(doc);
                                    else next.add(doc);
                                    return next;
                                  })
                                } />
                              <span className={done ? "line-through opacity-70" : ""}>{doc}</span>
                              {done && <Check className="ml-auto h-4 w-4 shrink-0" aria-hidden />}
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

                {/* Scheme results */}
                <section aria-label="Scheme results">
                  <div className="mb-5 flex flex-wrap items-center gap-2 rounded-full border border-line bg-white p-1.5"
                    role="tablist" aria-label="Filter results by status">
                    {(Object.keys(STATUS_META) as Status[]).map((s) => (
                      <button key={s} type="button" role="tab" aria-selected={tab === s}
                        onClick={() => setTab(s)}
                        className={`flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-all duration-300 ${
                          tab === s
                            ? "bg-navy-900 text-white shadow"
                            : "text-slate-ink hover:bg-paper hover:text-navy-900"
                        }`}>
                        {STATUS_META[s].label}
                        <span className={`numeral ml-2 rounded-full px-2 py-0.5 text-xs ${
                          tab === s ? "bg-teal-500 text-navy-950" : "bg-navy-50 text-navy-700"
                        }`}>
                          {result.counts[s]}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div key={tab} className="tab-in space-y-5">
                    {result[tab].length === 0 ? (
                      <p className="card-shadow rounded-3xl border border-line bg-white p-10 text-center text-slate-ink">
                        No schemes in this category for this profile.
                      </p>
                    ) : (
                      result[tab].map((r) => <ResultCard key={r.scheme.id} result={r} />)
                    )}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResearchPage() {
  return (
    <Suspense>
      <ResearchInner />
    </Suspense>
  );
}
