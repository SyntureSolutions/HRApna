"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { AUDIENCES } from "./data";
import { openDemo, takePendingTab } from "./events";
import Reveal from "./Reveal";
import AudienceVisual from "./AudienceVisual";
import { Icon, IconCheck, IconArrowRight } from "./icons";

/** "Built for every kind of team": horizontal segment tabs with a sliding indicator. */
export default function AudienceTabs() {
  const [active, setActive] = useState(AUDIENCES[0].key);

  useEffect(() => {
    const pending = takePendingTab("solutions");
    if (pending && AUDIENCES.some((a) => a.key === pending)) setActive(pending);
    const onSelect = (e) => AUDIENCES.some((a) => a.key === e.detail) && setActive(e.detail);
    window.addEventListener("wa:select-solutions", onSelect);
    return () => window.removeEventListener("wa:select-solutions", onSelect);
  }, []);

  const current = AUDIENCES.find((a) => a.key === active);

  const onKeyDown = (e) => {
    const i = AUDIENCES.findIndex((a) => a.key === active);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const k = AUDIENCES[(next + AUDIENCES.length) % AUDIENCES.length].key;
    setActive(k);
    document.getElementById(`aud-tab-${k}`)?.focus();
  };

  return (
    <section id="solutions" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Solutions</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-wa-ink">Built for every kind of team</h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">Whether you have ten people in one office or hundreds across shifts and cities.</p>
        </Reveal>

        <div role="tablist" aria-label="Team types" onKeyDown={onKeyDown} className="mt-10 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
          <div className="mx-auto flex w-max gap-1 rounded-2xl bg-wa-mist p-1.5 ring-1 ring-slate-200/70">
            {AUDIENCES.map((a) => {
              const on = a.key === active;
              return (
                <button
                  key={a.key}
                  id={`aud-tab-${a.key}`}
                  role="tab"
                  aria-selected={on}
                  aria-controls="aud-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(a.key)}
                  className={`relative flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${on ? "text-white" : "text-slate-600 hover:text-wa-ink"}`}
                >
                  {on && <motion.span layoutId="aud-pill" className="absolute inset-0 rounded-xl bg-wa-primary shadow-md shadow-wa-primary/30" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <Icon name={a.icon} className="relative h-[18px] w-[18px]" />
                  <span className="relative">{a.tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div id="aud-panel" role="tabpanel" aria-labelledby={`aud-tab-${active}`} className="mt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid lg:grid-cols-2 gap-8 items-stretch rounded-3xl bg-wa-mist ring-1 ring-slate-200/70 p-6 sm:p-10"
            >
              <div className="flex flex-col justify-center">
                <h3 className="text-2xl sm:text-3xl font-bold text-wa-ink leading-snug">{current.title}</h3>
                <p className="mt-4 text-base text-slate-600 leading-relaxed">{current.desc}</p>
                <ul className="mt-6 space-y-3">
                  {current.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[15px] text-slate-700">
                      <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-wa-primary" strokeWidth={2.5} />
                      {p}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => openDemo(`solution-${current.key}`)} className="group mt-8 self-start inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-wa-primary hover:bg-wa-violet text-white text-sm font-semibold transition-colors">
                  See it for your team <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>

              {current.image ? (
                <div className="relative overflow-hidden rounded-2xl min-h-[22rem] p-6 sm:p-8 text-white flex flex-col justify-between">
                  <Image src={current.image} alt={current.imageAlt || ""} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-wa-deep/95 via-wa-deep/35 to-wa-deep/5" />
                  <div className="relative self-start flex items-center gap-2.5 rounded-full bg-wa-deep/60 backdrop-blur px-3 py-1.5 ring-1 ring-white/20">
                    <Icon name={current.icon} className="h-4 w-4 text-wa-accent" />
                    <span className="text-sm font-semibold">WorkAxis for {current.tab}</span>
                  </div>
                  <div className="relative">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Modules teams like this start with</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {current.modules.map((m, i) => (
                        <motion.li key={m} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.07 }} className="rounded-lg bg-white/15 backdrop-blur ring-1 ring-white/25 px-3 py-1.5 text-sm font-semibold">
                          {m}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-wa-deep via-wa-night to-wa-violet p-6 sm:p-8 text-white flex flex-col gap-6">
                <div aria-hidden="true" className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10" />
                <div aria-hidden="true" className="absolute -right-2 -top-2 h-36 w-36 rounded-full border border-white/10" />
                <div aria-hidden="true" className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
                <div className="relative flex items-center gap-2.5">
                  <span className="h-9 w-9 rounded-lg bg-white/10 ring-1 ring-white/20 flex items-center justify-center">
                    <Icon name={current.icon} className="h-5 w-5 text-wa-accent" />
                  </span>
                  <span className="text-sm font-semibold text-white/80">WorkAxis for {current.tab}</span>
                </div>
                <div className="relative">
                  <AudienceVisual audience={current.key} />
                </div>
                <div className="relative">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">Modules teams like this start with</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {current.modules.map((m, i) => (
                      <motion.li key={m} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.07 }} className="rounded-lg bg-white/10 ring-1 ring-white/15 px-3 py-1.5 text-sm font-semibold">
                        {m}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
