"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ModuleMock from "./ModuleMock";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { SHOWCASE_MODULES, ALSO_INCLUDED, MODULE_GROUPS } from "./data";
import { moduleHref } from "./modules";
import { openDemo, takePendingTab } from "./events";
import Reveal from "./Reveal";
import { Icon, IconCheck, IconArrowRight, IconChevronDown, IconChevronRight } from "./icons";

const AUTO_MS = 7000;

// Mega-menu module keys that aren't showcased map to the closest showcased tab.
const TAB_ALIASES = {
  onboarding: "employees", recruitment: "employees", exit: "employees", assets: "employees",
  payslips: "payroll", tax: "payroll", compliance: "payroll",
  timesheets: "shifts", performance: "employees", helpdesk: "employees", holiday: "leave",
};
const SHOWCASE_KEYS = new Set(SHOWCASE_MODULES.map((m) => m.key));
const resolveKey = (k) => (SHOWCASE_KEYS.has(k) ? k : TAB_ALIASES[k] || SHOWCASE_MODULES[0].key);

function Details({ m, compact = false }) {
  return (
    <div>
      {!compact && <p className="text-xs font-bold uppercase tracking-[0.16em] text-wa-primary">{m.name}</p>}
      <h3 className={`${compact ? "" : "mt-2"} text-xl sm:text-2xl font-bold text-wa-ink leading-snug`}>{m.headline}</h3>
      <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">{m.desc}</p>
      <ul className="mt-5 space-y-2.5">
        {m.bullets.map((b) => (
          <li key={b} className="flex items-start gap-2.5 text-[15px] text-slate-700">
            <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-wa-soft text-wa-primary flex items-center justify-center">
              <IconCheck className="h-3 w-3" strokeWidth={3} />
            </span>
            {b}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => openDemo(`module-${m.key}`)} className="group inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-wa-primary hover:bg-wa-violet text-white text-sm font-semibold transition-colors">
          Book a demo <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
        <Link href={moduleHref(m.key)} className="group inline-flex items-center gap-1 text-sm font-semibold text-wa-primary hover:text-wa-violet">
          Know more <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

function Shot({ m }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-wa-primary via-wa-violet to-wa-deep p-4 sm:p-6" role="img" aria-label={`${m.name} screen in WorkAxis`}>
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15" />
      <div aria-hidden="true" className="absolute -right-6 -top-6 h-36 w-36 rounded-full border border-white/15" />
      <div aria-hidden="true" className="absolute -left-10 -bottom-12 h-40 w-40 rounded-full bg-wa-accent/30 blur-2xl" />
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
      <div className="relative">
        <ModuleMock moduleKey={m.key} />
      </div>
    </div>
  );
}

/** "Your workplace, your way": vertical module tabs (desktop) / accordion (mobile). */
export default function ModuleShowcase() {
  const [active, setActive] = useState(SHOWCASE_MODULES[0].key);
  const [paused, setPaused] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { margin: "-20% 0px" });

  const select = useCallback((k, fromUser = true) => {
    setActive(resolveKey(k));
    if (fromUser) setPaused(true);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const pending = takePendingTab("modules");
    if (pending) select(pending);
    const onSelect = (e) => select(e.detail);
    window.addEventListener("wa:select-modules", onSelect);
    return () => window.removeEventListener("wa:select-modules", onSelect);
  }, [select]);

  // Auto-advance on desktop while visible and untouched
  useEffect(() => {
    if (!isDesktop || paused || !inView) return;
    const t = setTimeout(() => {
      const i = SHOWCASE_MODULES.findIndex((m) => m.key === active);
      setActive(SHOWCASE_MODULES[(i + 1) % SHOWCASE_MODULES.length].key);
    }, AUTO_MS);
    return () => clearTimeout(t);
  }, [active, paused, inView, isDesktop]);

  const current = SHOWCASE_MODULES.find((m) => m.key === active);
  const moduleCount = MODULE_GROUPS.reduce((n, g) => n + g.items.length, 0);

  return (
    <section id="modules" ref={sectionRef} className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-[#EFE4FF] via-wa-soft to-wa-mist py-16 sm:py-24">
      <div aria-hidden="true" className="absolute -top-32 left-1/2 h-72 w-[60rem] -translate-x-1/2 rounded-full bg-wa-accent/25 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">1 platform · {moduleCount} HR modules</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-wa-ink">Start small. Switch on more as you grow.</h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">Start with the modules you need today and switch on the rest as your team grows.</p>
        </Reveal>

        {/* Desktop: tabs left, panel right */}
        <div className="hidden lg:grid mt-14 grid-cols-[19rem_1fr] gap-8 items-start" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div role="tablist" aria-orientation="vertical" aria-label="Modules" className="space-y-1.5">
            {SHOWCASE_MODULES.map((m) => {
              const on = m.key === active;
              return (
                <button
                  key={m.key}
                  role="tab"
                  id={`tab-${m.key}`}
                  aria-selected={on}
                  aria-controls="module-panel"
                  onClick={() => select(m.key)}
                  className={`relative w-full overflow-hidden flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all ${on ? "bg-wa-deep shadow-[0_16px_34px_-14px_rgba(26,0,51,0.6)]" : "bg-white/70 ring-1 ring-white hover:bg-white"}`}
                >
                  <span className={`h-10 w-10 shrink-0 rounded-lg flex items-center justify-center transition-colors ${on ? "bg-white/15 text-white" : "bg-wa-soft text-wa-primary"}`}>
                    <Icon name={m.icon} className="h-5 w-5" />
                  </span>
                  <span className={`flex-1 text-[15px] font-semibold ${on ? "text-white" : "text-slate-700"}`}>{m.name}</span>
                  <IconChevronRight className={`h-4 w-4 transition-all ${on ? "text-wa-accent translate-x-0.5" : "text-slate-300"}`} />
                  {on && !paused && inView && (
                    <span key={active} aria-hidden="true" className="absolute left-0 bottom-0 h-1 w-full origin-left bg-wa-accent animate-wa-progress" style={{ animationDuration: `${AUTO_MS}ms` }} />
                  )}
                </button>
              );
            })}
            <div className="px-4 pt-4">
              <p className="text-xs font-semibold text-slate-500">Also included</p>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{ALSO_INCLUDED.join(" · ")}</p>
            </div>
          </div>

          <div id="module-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="rounded-3xl bg-white p-7 xl:p-8 ring-1 ring-wa-primary/10 shadow-[0_30px_70px_-40px_rgba(76,19,149,0.45)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="grid xl:grid-cols-[0.9fr_1.1fr] gap-8 items-center"
              >
                <Details m={current} />
                <Shot m={current} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile: accordion */}
        <div className="lg:hidden mt-10 space-y-3">
          {SHOWCASE_MODULES.map((m) => {
            const on = m.key === active;
            return (
              <div key={m.key} className={`rounded-xl bg-white ring-1 transition-shadow ${on ? "ring-wa-primary/20 shadow-md" : "ring-slate-200/80"}`}>
                <button type="button" aria-expanded={on} onClick={() => select(m.key)} className="w-full flex items-center gap-3 p-4 text-left">
                  <span className={`h-10 w-10 shrink-0 rounded-lg flex items-center justify-center ${on ? "bg-wa-primary text-white" : "bg-wa-soft text-wa-primary"}`}>
                    <Icon name={m.icon} className="h-5 w-5" />
                  </span>
                  <span className="flex-1 font-semibold text-wa-ink">{m.name}</span>
                  <IconChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${on ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                      <div className="px-4 pb-5 space-y-5">
                        <Shot m={m} />
                        <Details m={m} compact />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          <p className="pt-2 text-center text-sm text-slate-600">Also included: {ALSO_INCLUDED.join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}
