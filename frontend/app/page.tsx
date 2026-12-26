import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpenCheck,
  CalendarClock,
  ClipboardList,
  Compass,
  FileSearch,
  Landmark,
  ListChecks,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { SAMPLE_RESULT } from "@/lib/data";
import { StatusChip } from "@/components/scheme-card";
import { Counter, Reveal } from "@/components/motion";

const AGENTS = [
  {
    icon: Compass,
    step: "01",
    name: "Planner",
    role: "Reads the student profile and plans which scheme sources to search — central NSP plus the student's own state.",
  },
  {
    icon: FileSearch,
    step: "02",
    name: "Researcher",
    role: "Runs deterministic eligibility rules over every scheme. Rules decide; the model never guesses who qualifies.",
  },
  {
    icon: Scale,
    step: "03",
    name: "Critic",
    role: "Verifies official sources and last-verified dates, and flags anything uncertain instead of inventing data.",
  },
  {
    icon: BookOpenCheck,
    step: "04",
    name: "Writer",
    role: "Produces a ranked, cited report — reasons for every result, a document checklist, and the official apply link.",
  },
];

const STATS: { value: number; suffix: string; label: string; note: string }[] = [
  { value: 27, suffix: "", label: "Verified schemes", note: "Central + state records" },
  { value: 5, suffix: " + 1", label: "States + central NSP", note: "AP · TG · KA · KL · TN" },
  { value: 4, suffix: "", label: "Specialist agents", note: "Planner to writer" },
  { value: 100, suffix: "%", label: "Official sources", note: "Government portals only" },
];

const MARQUEE = [
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Kerala",
  "Tamil Nadu",
  "Central NSP",
  "AICTE",
  "PM YASASVI",
  "Pudhumai Penn",
  "ePASS",
  "SSP Karnataka",
  "e-grantz Kerala",
];

function SectionHead({
  index,
  eyebrow,
  title,
  body,
  dark = false,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  dark?: boolean;
}) {
  return (
    <Reveal>
      <div className="flex items-start gap-6">
        <span
          className={`hidden font-mono text-sm font-bold sm:block ${
            dark ? "text-teal-400" : "text-teal-600"
          }`}
        >
          /{index}
        </span>
        <div className="max-w-3xl">
          <p className={`eyebrow ${dark ? "text-teal-400" : "text-teal-700"}`}>
            {eyebrow}
          </p>
          <h2
            className={`display mt-4 text-4xl sm:text-5xl lg:text-6xl ${
              dark ? "text-white" : "text-navy-900"
            }`}
          >
            {title}
          </h2>
          <p
            className={`mt-5 max-w-2xl text-lg leading-relaxed ${
              dark ? "text-navy-100/80" : "text-slate-ink"
            }`}
          >
            {body}
          </p>
        </div>
      </div>
    </Reveal>
  );
}

export default function LandingPage() {
  const sample = SAMPLE_RESULT;
  const topEligible = sample.eligible[0];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <p
          className="outline-word pointer-events-none absolute -right-8 top-6 hidden text-[240px] xl:block"
          aria-hidden
        >
          AURA
        </p>
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-white/[0.06] lg:block"
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-7xl gap-16 px-5 pb-16 pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-10 lg:pb-24 lg:pt-24">
          <div>
            <p className="rise eyebrow text-teal-400">
              Multi-agent research · MCP tools · Official sources
            </p>
            <h1
              className="rise display mt-7 text-[44px] sm:text-6xl lg:text-[76px]"
              style={{ animationDelay: "90ms" }}
            >
              Every scholarship you qualify for —{" "}
              <span className="serif-accent text-teal-400">researched,</span>{" "}
              verified, explained.
            </h1>
            <p
              className="rise mt-7 max-w-xl text-lg leading-relaxed text-navy-100/85"
              style={{ animationDelay: "180ms" }}
            >
              AURA is an AI Unified Research Assistant for students in Andhra
              Pradesh, Telangana, Karnataka, Kerala and Tamil Nadu. Four agents
              research central and state schemes, check eligibility with
              transparent rules, and hand you a cited report with a document
              checklist.
            </p>
            <div
              className="rise mt-10 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "270ms" }}
            >
              <Link
                href="/research"
                className="group inline-flex items-center gap-3 rounded-full bg-teal-500 py-3 pl-7 pr-3 text-[15px] font-bold text-navy-950 transition hover:bg-teal-400"
              >
                Check my eligibility
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-950 text-white transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
              <Link
                href="/research?sample=1"
                className="link-sweep inline-flex items-center gap-2 py-3 text-[15px] font-bold text-white"
              >
                View a sample report
                <ArrowUpRight className="h-4 w-4 text-teal-400" aria-hidden />
              </Link>
            </div>
            <p
              className="rise mt-9 flex items-center gap-2.5 text-sm font-medium text-navy-100/70"
              style={{ animationDelay: "360ms" }}
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" aria-hidden />
              Guide-and-prepare only — AURA never logs in or submits as you.
            </p>
          </div>

          {/* Layered report composition — real pipeline output */}
          <div className="rise relative mx-auto w-full max-w-[520px]" style={{ animationDelay: "220ms" }}>
            <div
              className="absolute -inset-3 rotate-2 rounded-[28px] border border-teal-500/35"
              aria-hidden
            />
            <div
              className="absolute -inset-3 -rotate-1 rounded-[28px] bg-navy-800/70"
              aria-hidden
            />
            <div className="card-shadow-lg relative -rotate-1 rounded-[24px] bg-white p-6 text-ink transition-transform duration-700 hover:rotate-0 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-teal-700">Research report</p>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-700">
                  Sample profile
                </span>
              </div>
              <p className="mt-3 text-sm font-medium text-slate-ink">
                AP · Undergraduate · OBC · ₹1,80,000 family income
              </p>

              <div className="mt-7 grid grid-cols-3 divide-x divide-line border-y border-line py-5">
                <div className="text-center">
                  <p className="numeral text-5xl font-black text-teal-600">
                    {sample.counts.eligible}
                  </p>
                  <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-ink">
                    Eligible
                  </p>
                </div>
                <div className="text-center">
                  <p className="numeral text-5xl font-black text-amber-ink">
                    {sample.counts.possibly_eligible}
                  </p>
                  <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-ink">
                    Possibly
                  </p>
                </div>
                <div className="text-center">
                  <p className="numeral text-5xl font-black text-navy-900">
                    {sample.counts.not_eligible}
                  </p>
                  <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-ink">
                    Not eligible
                  </p>
                </div>
              </div>

              {topEligible && (
                <div className="mt-6">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[17px] font-bold leading-snug tracking-tight text-navy-900">
                      {topEligible.scheme.name}
                    </p>
                    <StatusChip status="eligible" />
                  </div>
                  <ul className="mt-3.5 space-y-2">
                    {topEligible.reasons.slice(0, 3).map((r) => (
                      <li key={r} className="flex gap-2.5 text-sm leading-relaxed text-slate-ink">
                        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-7 flex items-center justify-between border-t border-line pt-5 text-sm">
                <span className="flex items-center gap-2 font-bold text-navy-900">
                  <ClipboardList className="h-4 w-4 text-teal-600" aria-hidden />
                  {sample.document_checklist.length} documents to keep ready
                </span>
                <Link
                  href="/research?sample=1"
                  className="link-sweep inline-flex items-center gap-1 font-bold text-teal-700"
                >
                  Full report
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>

            <div
              className="floaty absolute -left-4 -top-6 hidden items-center gap-2 rounded-full bg-white py-2 pl-3 pr-4 text-xs font-bold text-navy-900 shadow-xl sm:flex lg:-left-10"
              style={{ "--tilt": "-3deg" } as React.CSSProperties}
            >
              <span className="pulse-dot h-2 w-2 rounded-full bg-teal-500" aria-hidden />
              3 eligible schemes found
            </div>
            <div
              className="floaty absolute -bottom-5 right-6 hidden items-center gap-2 rounded-full bg-teal-500 py-2 pl-3 pr-4 text-xs font-bold text-navy-950 shadow-xl sm:flex"
              style={{ "--tilt": "2deg", animationDelay: "1.4s" } as React.CSSProperties}
            >
              <Landmark className="h-3.5 w-3.5" aria-hidden />
              Official portal cited
            </div>
          </div>
        </div>

        {/* Editorial stats row */}
        <div className="relative border-t border-white/10">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className={`px-5 py-8 lg:px-10 ${i > 0 ? "border-l border-white/10" : ""} ${
                  i >= 2 ? "max-lg:border-t max-lg:border-white/10" : ""
                } ${i === 2 ? "max-lg:border-l-0" : ""}`}
              >
                <dd className="text-5xl font-black tracking-tight lg:text-6xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-2 text-sm font-bold">{s.label}</dt>
                <p className="mt-0.5 text-[13px] font-medium text-navy-100/60">{s.note}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Coverage marquee ─────────────────────────────────── */}
      <div className="marquee overflow-hidden border-b border-line bg-cream py-4" aria-label="Coverage">
        <div className="marquee-track flex w-max items-center gap-10 pr-10">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-10 whitespace-nowrap text-sm font-bold uppercase tracking-[0.18em] text-navy-900/70"
              aria-hidden={i >= MARQUEE.length}
            >
              {item}
              <span className="h-1.5 w-1.5 rotate-45 bg-teal-500" aria-hidden />
            </span>
          ))}
        </div>
      </div>

      {/* ── 01 · How it works ────────────────────────────────── */}
      <section id="how-it-works" className="blueprint scroll-mt-20">
        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-10 lg:py-32">
          <SectionHead
            index="01"
            eyebrow="How it works"
            title={
              <>
                Four agents. One{" "}
                <span className="serif-accent text-teal-600">accountable</span>{" "}
                report.
              </>
            }
            body="Each agent has one job and hands its work to the next. Eligibility is decided by deterministic rules with human-readable reasons — the language model explains, it never decides."
          />

          <div className="relative mt-16">
            <div
              className="absolute left-0 right-0 top-7 hidden h-px bg-line lg:block"
              aria-hidden
            />
            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {AGENTS.map((a, i) => (
                <Reveal key={a.name} as="li" delay={i * 130} className={i % 2 === 1 ? "lg:mt-12" : ""}>
                  <article className="card-shadow lift group relative h-full rounded-3xl border border-line bg-white p-7">
                    <div className="flex items-center justify-between">
                      <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-teal-400 transition-colors duration-500 group-hover:bg-teal-600 group-hover:text-white">
                        <a.icon className="h-6 w-6" aria-hidden />
                      </span>
                      <span className="numeral text-5xl font-black text-navy-50 transition-colors duration-500 group-hover:text-teal-100">
                        {a.step}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-bold tracking-tight text-navy-900">
                      {a.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-ink">{a.role}</p>
                    {i < AGENTS.length - 1 && (
                      <ArrowRight
                        className="absolute -right-5 top-7 z-10 hidden h-5 w-5 text-teal-600 lg:block"
                        aria-hidden
                      />
                    )}
                  </article>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal delay={150}>
            <div className="mt-14 flex flex-col gap-4 rounded-3xl bg-navy-950 p-7 text-white sm:flex-row sm:items-center sm:gap-8 lg:p-9">
              <p className="flex shrink-0 items-center gap-2.5 font-bold">
                <ListChecks className="h-5 w-5 text-teal-400" aria-hidden />
                MCP tool layer
              </p>
              <p className="text-sm leading-relaxed text-navy-100/85">
                Agents work through typed tools —{" "}
                <span className="font-mono text-[13px] font-semibold text-teal-400">
                  scheme_search · eligibility_check · document_checklist ·
                  deadline_tracker · official_source_fetch
                </span>{" "}
                — with source fetching restricted to official government domains.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 02 · Trust ───────────────────────────────────────── */}
      <section id="trust" className="scroll-mt-20 border-y border-line bg-cream">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20 lg:px-10 lg:py-32">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead
              index="02"
              eyebrow="Trust & limits"
              title={
                <>
                  Built to be honest about what it{" "}
                  <span className="serif-accent text-teal-600">doesn&apos;t know.</span>
                </>
              }
              body="A wrong “eligible” can cost a student their application. AURA shows its reasoning, cites official portals, and says so plainly when something is unverified."
            />
            <Reveal delay={160}>
              <Link
                href="/schemes"
                className="group mt-9 inline-flex items-center gap-3 rounded-full border-2 border-navy-900 py-3 pl-6 pr-3 text-[15px] font-bold text-navy-900 transition hover:bg-navy-900 hover:text-white"
              >
                <Landmark className="h-4 w-4" aria-hidden />
                Explore all 27 schemes
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500 text-navy-950 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            </Reveal>
          </div>

          <div>
            {[
              {
                n: "01",
                icon: Landmark,
                title: "Official sources only",
                body: "Every scheme links to its government portal — scholarships.gov.in, state scholarship sites, AICTE, UGC — with a last-verified date on the record. No blogs, no aggregators, no rumours.",
              },
              {
                n: "02",
                icon: CalendarClock,
                title: "No invented deadlines",
                body: "Where the current-cycle deadline is unrecorded, AURA says exactly that and points you to the official portal. Unknown stays unknown — grouped into one clear verification note, never hidden.",
              },
              {
                n: "03",
                icon: ShieldCheck,
                title: "Guide-and-prepare, never submit",
                body: "AURA prepares your shortlist and document checklist. You review and apply yourself on the official portal — no credentials, no Aadhaar, ever.",
              },
            ].map((t, i) => (
              <Reveal key={t.n} delay={i * 120}>
                <article className="group flex gap-6 border-t border-navy-900/15 py-9 first:border-t-0 first:pt-0 lg:first:pt-2">
                  <span className="numeral text-4xl font-black text-navy-900/15 transition-colors duration-500 group-hover:text-teal-500">
                    {t.n}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-navy-900">
                      <t.icon className="h-5 w-5 text-teal-600" aria-hidden />
                      {t.title}
                    </h3>
                    <p className="mt-2.5 max-w-xl leading-relaxed text-slate-ink">{t.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 03 · CTA ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <p
          className="outline-word pointer-events-none absolute -left-6 bottom-0 hidden text-[200px] lg:block"
          aria-hidden
        >
          AURA
        </p>
        <div className="relative mx-auto max-w-7xl px-5 py-24 text-center lg:px-10 lg:py-32">
          <Reveal>
            <p className="eyebrow justify-center text-teal-400">03 · Start research</p>
            <h2 className="display mx-auto mt-6 max-w-3xl text-4xl sm:text-6xl">
              Find out which schemes you{" "}
              <span className="serif-accent text-teal-400">actually</span> qualify
              for.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-navy-100/85">
              Five questions. A cited report with reasons, documents and official
              apply links.
            </p>
            <Link
              href="/research"
              className="group mt-10 inline-flex items-center gap-3 rounded-full bg-teal-500 py-3.5 pl-8 pr-3.5 text-base font-bold text-navy-950 transition hover:bg-teal-400"
            >
              Start eligibility research
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-950 text-white transition-transform duration-300 group-hover:translate-x-1">
                <ArrowRight className="h-5 w-5" aria-hidden />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
