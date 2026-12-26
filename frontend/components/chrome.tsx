import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="AURA home">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy-900 text-[17px] font-black tracking-tight text-white">
        A
        <span
          className="absolute inset-x-0 bottom-0 h-[3px] bg-teal-500 transition-transform duration-500 group-hover:scale-x-150"
          aria-hidden
        />
      </span>
      <span className="leading-none">
        <span
          className={`block text-[19px] font-black tracking-[0.24em] ${
            dark ? "text-white" : "text-navy-900"
          }`}
        >
          AURA
        </span>
        <span
          className={`mt-1 hidden whitespace-nowrap sm:block text-[9px] font-semibold uppercase tracking-[0.12em] sm:text-[10px] sm:tracking-[0.14em] ${
            dark ? "text-navy-200/70" : "text-slate-ink"
          }`}
        >
          AI Unified Research Assistant
        </span>
      </span>
    </Link>
  );
}

const NAV = [
  { n: "01", label: "How it works", href: "/#how-it-works" },
  { n: "02", label: "Scheme explorer", href: "/schemes" },
  { n: "03", label: "Trust & limits", href: "/#trust" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-10">
        <Logo />
        <nav
          className="hidden items-center gap-10 text-sm font-semibold text-slate-ink md:flex"
          aria-label="Primary"
        >
          {NAV.map((item) => (
            <Link
              key={item.n}
              href={item.href}
              className="link-sweep transition hover:text-navy-900"
            >
              <span className="mr-1.5 font-mono text-[11px] font-bold text-teal-600">
                {item.n}
              </span>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/research"
          className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-navy-900 py-2.5 pl-5 pr-2.5 text-sm font-semibold text-white transition hover:bg-navy-700"
        >
          <span className="hidden sm:inline">Check my eligibility</span>
          <span className="sm:hidden">Check eligibility</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-500 transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRight className="h-4 w-4" aria-hidden />
          </span>
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 lg:px-10 lg:pt-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md">
            <Logo dark />
            <p className="mt-6 text-[15px] leading-relaxed text-navy-100/75">
              Multi-agent scholarship research for students in Andhra Pradesh,
              Telangana, Karnataka, Kerala and Tamil Nadu, plus central NSP
              schemes.{" "}
              <span className="serif-accent text-teal-400">Official sources only.</span>
            </p>
          </div>
          <nav className="flex gap-20 text-sm" aria-label="Footer">
            <div>
              <p className="eyebrow text-teal-400">Product</p>
              <ul className="mt-5 space-y-3 font-medium text-navy-100/85">
                <li>
                  <Link href="/research" className="link-sweep hover:text-white">
                    Eligibility research
                  </Link>
                </li>
                <li>
                  <Link href="/schemes" className="link-sweep hover:text-white">
                    Scheme explorer
                  </Link>
                </li>
                <li>
                  <Link href="/research?sample=1" className="link-sweep hover:text-white">
                    Sample report
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow text-teal-400">Project</p>
              <ul className="mt-5 space-y-3 font-medium text-navy-100/85">
                <li>
                  <a
                    href="https://github.com/shivateju07/AURA"
                    target="_blank"
                    rel="noreferrer"
                    className="link-sweep inline-flex items-center gap-1 hover:text-white"
                  >
                    GitHub repository
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </li>
                <li>
                  <Link href="/#how-it-works" className="link-sweep hover:text-white">
                    Agent architecture
                  </Link>
                </li>
                <li>
                  <Link href="/#trust" className="link-sweep hover:text-white">
                    Trust &amp; limits
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <p
          className="outline-word pointer-events-none mt-16 select-none text-center text-[26vw] lg:text-[300px]"
          aria-hidden
        >
          AURA
        </p>

        <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-7 text-[13px] text-navy-100/65 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" aria-hidden />
            AURA guides and prepares only — it never logs in or submits an
            application for you.
          </p>
          <p>Always confirm current-year guidelines and deadlines on the official portal.</p>
        </div>
      </div>
    </footer>
  );
}
