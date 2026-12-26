import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  CircleHelp,
  FileText,
  Landmark,
  XCircle,
} from "lucide-react";
import type { Scheme, SchemeResult, Status } from "@/lib/types";
import { hostOf, inr, levelLabel, STATES } from "@/lib/types";

export const STATUS_META: Record<
  Status,
  { label: string; chip: string; rail: string; icon: typeof BadgeCheck }
> = {
  eligible: {
    label: "Eligible",
    chip: "bg-teal-50 text-teal-700 ring-teal-600/30",
    rail: "bg-teal-500",
    icon: BadgeCheck,
  },
  possibly_eligible: {
    label: "Possibly eligible",
    chip: "bg-amber-bg text-amber-ink ring-amber-ink/30",
    rail: "bg-amber-ink/70",
    icon: CircleHelp,
  },
  not_eligible: {
    label: "Not eligible",
    chip: "bg-navy-50 text-slate-ink ring-line",
    rail: "bg-navy-200",
    icon: XCircle,
  },
};

export function StatusChip({ status }: { status: Status }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${meta.chip}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}

export function ScopeTag({ scheme }: { scheme: Scheme }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-teal-700">
      <Landmark className="h-3.5 w-3.5" aria-hidden />
      {scheme.level === "central"
        ? "Central · NSP"
        : `${scheme.state} · ${STATES[scheme.state ?? ""] ?? scheme.state}`}
    </span>
  );
}

function ReasonList({
  items,
  tone,
  heading,
}: {
  items: string[];
  tone: "ok" | "warn" | "bad";
  heading: string;
}) {
  if (!items.length) return null;
  const dot =
    tone === "ok" ? "bg-teal-500" : tone === "warn" ? "bg-amber-ink" : "bg-red-ink/70";
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-ink/80">
        {heading}
      </p>
      <ul className="mt-2 space-y-1.5">
        {items.map((r) => (
          <li key={r} className="flex gap-2.5 text-sm leading-relaxed text-slate-ink">
            <span className={`mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} aria-hidden />
            <span>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ResultCard({ result }: { result: SchemeResult }) {
  const { scheme } = result;
  const meta = STATUS_META[result.status];
  return (
    <article className="card-shadow lift group relative overflow-hidden rounded-3xl border border-line bg-white">
      <span className={`absolute inset-y-0 left-0 w-1.5 ${meta.rail}`} aria-hidden />
      <div className="p-6 pl-8 sm:p-7 sm:pl-9">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <ScopeTag scheme={scheme} />
            <h3 className="mt-2 text-xl font-bold leading-tight tracking-tight text-navy-900">
              {scheme.name}
            </h3>
            <p className="mt-1.5 text-sm font-medium text-slate-ink">{scheme.provider}</p>
          </div>
          <StatusChip status={result.status} />
        </div>

        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-ink">
          <span className="rounded-full bg-navy-50 px-2.5 py-1">
            {scheme.education_levels.map(levelLabel).join(" · ")}
          </span>
          <span>Verified {scheme.last_verified}</span>
        </p>

        <p className="mt-4 text-[15px] leading-relaxed text-ink/85">{scheme.benefits}</p>

        <div className="mt-5 grid gap-5 border-t border-line/80 pt-5 sm:grid-cols-2">
          <ReasonList items={result.reasons} tone="ok" heading="Why this matches" />
          <div className="space-y-5">
            <ReasonList items={result.unknowns} tone="warn" heading="Needs confirmation" />
            <ReasonList items={result.failures} tone="bad" heading="Why not" />
            <ReasonList items={result.critic_flags} tone="warn" heading="Critic note" />
          </div>
        </div>

        {result.status !== "not_eligible" && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-navy-950 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-navy-100/90">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden />
              <span>
                <span className="font-bold text-white">Next step:</span> keep{" "}
                {scheme.documents.length} documents ready, then apply yourself on
                the official portal.
              </span>
            </p>
            <a
              href={scheme.official_apply_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal-500 px-4 py-2.5 text-sm font-bold text-navy-950 transition hover:bg-teal-400"
            >
              {hostOf(scheme.official_apply_url)}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        )}

        <p className="mt-4 text-xs font-medium text-slate-ink">
          Deadline: verify current cycle on the official portal — AURA never
          invents a date.
        </p>
      </div>
    </article>
  );
}

export function ExplorerCard({
  scheme,
  index,
}: {
  scheme: Scheme;
  index?: number;
}) {
  const e = scheme.eligibility;
  const facts: string[] = [];
  if (e.categories?.length) facts.push(`Categories: ${e.categories.join(", ")}`);
  if (e.max_family_income_inr)
    facts.push(`Family income up to ${inr(e.max_family_income_inr)}`);
  if (e.gender) facts.push(`For ${e.gender} students`);
  if (e.minority) facts.push("Minority community");
  if (e.disability) facts.push("Students with disability");
  if (typeof e.special_criteria === "string") facts.push(e.special_criteria);

  return (
    <article className="card-shadow lift group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6">
      <span
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-teal-500 transition-transform duration-500 group-hover:scale-x-100"
        aria-hidden
      />
      <div className="flex items-start justify-between gap-3">
        <ScopeTag scheme={scheme} />
        {typeof index === "number" && (
          <span className="font-mono text-xs font-bold text-slate-ink/50">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <h3 className="mt-3 text-[19px] font-bold leading-tight tracking-tight text-navy-900">
        {scheme.name}
      </h3>
      <p className="mt-1.5 text-sm font-medium text-slate-ink">{scheme.provider}</p>
      <p className="mt-3.5 flex-1 text-sm leading-relaxed text-ink/85">{scheme.benefits}</p>

      {facts.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-line/80 pt-4">
          {facts.map((f) => (
            <li key={f} className="flex gap-2.5 text-[13px] leading-relaxed text-slate-ink">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}

      <details className="group/docs mt-4">
        <summary className="cursor-pointer list-none text-sm font-bold text-teal-700 transition hover:text-teal-600">
          Documents required ({scheme.documents.length})
          <span className="ml-1 inline-block transition-transform group-open/docs:rotate-45" aria-hidden>
            +
          </span>
        </summary>
        <ul className="mt-2.5 space-y-1.5 pl-1 text-[13px] capitalize text-slate-ink">
          {scheme.documents.map((d) => (
            <li key={d} className="flex gap-2">
              <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-teal-500" aria-hidden />
              {d}
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-6 flex items-center justify-between border-t border-line/80 pt-4">
        <span className="text-xs font-medium text-slate-ink">
          Verified {scheme.last_verified}
        </span>
        <a
          href={scheme.official_apply_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-bold text-teal-700 transition hover:text-teal-600"
        >
          Official portal
          <ArrowUpRight
            className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        </a>
      </div>
    </article>
  );
}
