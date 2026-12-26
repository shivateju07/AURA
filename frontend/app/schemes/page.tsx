"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Database, RotateCcw, Search } from "lucide-react";
import { SCHEMES_SNAPSHOT } from "@/lib/data";
import type { Scheme } from "@/lib/types";
import { API_URL, STATES } from "@/lib/types";
import { ExplorerCard } from "@/components/scheme-card";

const selectCls =
  "rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-navy-200 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

export default function SchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>(SCHEMES_SNAPSHOT);
  const [source, setSource] = useState<"live" | "snapshot">("snapshot");
  const [query, setQuery] = useState("");
  const [state, setState] = useState("ALL");
  const [level, setLevel] = useState("ALL");
  const [category, setCategory] = useState("ALL");

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/schemes`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { schemes: Scheme[] }) => {
        if (!cancelled && Array.isArray(data.schemes) && data.schemes.length) {
          setSchemes(data.schemes);
          setSource("live");
        }
      })
      .catch(() => {
        /* Backend offline: keep the embedded real-dataset snapshot, labelled below. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () =>
      schemes.filter((s) => {
        if (state !== "ALL" && s.state !== state) return false;
        if (level !== "ALL" && s.level !== level) return false;
        if (
          category !== "ALL" &&
          !(s.eligibility.categories ?? []).includes(category)
        )
          return false;
        if (query) {
          const q = query.toLowerCase();
          const hay = `${s.name} ${s.provider} ${s.benefits}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }),
    [schemes, query, state, level, category]
  );

  const central = schemes.filter((s) => s.level === "central").length;

  return (
    <div className="blueprint bg-paper">
      {/* Editorial header band */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <p className="outline-word pointer-events-none absolute -right-4 top-2 hidden text-[170px] lg:block" aria-hidden>
          27
        </p>
        <div className="relative mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-20">
          <p className="rise eyebrow text-teal-400">Scheme explorer</p>
          <h1 className="rise display mt-5 max-w-3xl text-4xl sm:text-6xl" style={{ animationDelay: "90ms" }}>
            27 verified schemes,{" "}
            <span className="serif-accent text-teal-400">official</span> sources
            only.
          </h1>
          <div className="rise mt-7 flex flex-wrap items-end justify-between gap-6" style={{ animationDelay: "180ms" }}>
            <p className="max-w-2xl text-lg leading-relaxed text-navy-100/85">
              Central NSP schemes plus state schemes for AP, TG, KA, KL and TN.
              Every record carries its official portal and last-verified date.
            </p>
            <div className="flex items-center gap-8">
              <div>
                <p className="numeral text-4xl font-black">{central}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-navy-100/60">
                  Central
                </p>
              </div>
              <div className="h-12 w-px bg-white/15" aria-hidden />
              <div>
                <p className="numeral text-4xl font-black">{schemes.length - central}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-navy-100/60">
                  State
                </p>
              </div>
              <p className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-navy-100 md:flex">
                <span className={`h-2 w-2 rounded-full ${source === "live" ? "pulse-dot bg-teal-400" : "bg-amber-ink"}`} aria-hidden />
                <Database className="h-3.5 w-3.5 text-teal-400" aria-hidden />
                {source === "live"
                  ? "Live data from AURA API"
                  : "Dataset snapshot (API offline) — real curated records"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-20 lg:px-10">
        {/* Sticky filter bar */}
        <div className="card-shadow-lg sticky top-[88px] z-30 -mt-8 flex flex-col gap-3 rounded-3xl border border-line bg-white/95 p-4 backdrop-blur-xl md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search schemes</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-ink" aria-hidden />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, provider or benefit…"
              className="w-full rounded-full border border-line bg-paper/60 py-3 pl-11 pr-4 text-[15px] font-medium transition hover:border-navy-200 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-600/15" />
          </label>
          <div className="flex flex-wrap gap-2.5">
            <label>
              <span className="sr-only">State</span>
              <select className={selectCls} value={state} onChange={(e) => setState(e.target.value)}>
                <option value="ALL">All states</option>
                {Object.entries(STATES).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Level</span>
              <select className={selectCls} value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="ALL">Central + state</option>
                <option value="central">Central (NSP)</option>
                <option value="state">State</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Category</span>
              <select className={selectCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="ALL">All categories</option>
                {["SC", "ST", "OBC", "EBC", "GENERAL"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="mt-8 flex items-baseline gap-3 text-sm font-semibold text-slate-ink" aria-live="polite">
          <span className="numeral text-3xl font-black text-navy-900">{filtered.length}</span>
          of {schemes.length} schemes
          <span className="hidden h-px flex-1 bg-line sm:block" aria-hidden />
          <span className="hidden text-xs font-bold uppercase tracking-[0.16em] sm:block">
            Official portal on every card
          </span>
        </p>

        {filtered.length === 0 ? (
          <div className="card-shadow mt-6 rounded-3xl border border-line bg-white p-14 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">
              No schemes match those filters
            </h2>
            <p className="mt-2.5 text-slate-ink">Try widening the state or category filter.</p>
            <button type="button"
              onClick={() => { setQuery(""); setState("ALL"); setLevel("ALL"); setCategory("ALL"); }}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-700">
              <RotateCcw className="h-4 w-4" aria-hidden />
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s, i) => (
              <ExplorerCard key={s.id} scheme={s} index={i} />
            ))}
          </div>
        )}

        <p className="mt-12 flex items-start gap-3.5 rounded-3xl border border-amber-ink/25 bg-amber-bg p-6 text-sm leading-relaxed text-ink/85">
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-amber-ink" aria-hidden />
          <span>
            <span className="font-bold text-navy-900">Deadlines need verification.</span>{" "}
            Current-cycle deadlines are not recorded in the dataset yet — verify
            on the official portal linked from each scheme. AURA guides and
            prepares only; applications are submitted by you, on the official portal.
          </span>
        </p>
      </div>
    </div>
  );
}
