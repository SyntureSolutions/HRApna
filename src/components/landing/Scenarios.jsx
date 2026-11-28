"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { SCENARIOS } from "./data";
import Reveal from "./Reveal";
import { IconQuote, IconChevronLeft, IconChevronRight, IconCheck } from "./icons";

/**
 * Image + slider layout (the testimonial slot). Shows common HR problems and how
 * WorkAxis handles them. Swap in real customer quotes here once you have approval to use them.
 */
export default function Scenarios() {
  const [[idx, dir], setState] = useState([0, 1]);
  const [paused, setPaused] = useState(false);

  const go = (d) => setState(([i]) => [(i + d + SCENARIOS.length) % SCENARIOS.length, d]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => go(1), 6500);
    return () => clearInterval(t);
  }, [paused]);

  const s = SCENARIOS[idx];

  return (
    <section className="bg-wa-mist py-16 sm:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_40px_80px_-40px_rgba(26,0,51,0.45)] ring-1 ring-wa-soft">
            <Image
              src="/images/site/team-meeting.jpg"
              alt="An HR team discussing work around a meeting table"
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-5 right-5 sm:left-8 sm:right-auto rounded-2xl bg-white px-5 py-4 shadow-xl ring-1 ring-slate-200/70">
            <p className="text-xs font-semibold text-slate-500">From spreadsheets to</p>
            <p className="text-lg font-bold text-wa-ink">one connected HR system</p>
          </div>
        </Reveal>

        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="pt-6 lg:pt-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Sounds familiar?</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-wa-ink">The HR headaches WorkAxis was built to remove</h2>
          </Reveal>

          <div className="relative mt-8 min-h-[17rem] sm:min-h-[15rem]" aria-live="polite">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={idx}
                custom={dir}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -40 }}
                transition={{ duration: 0.35 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => Math.abs(info.offset.x) > 60 && go(info.offset.x < 0 ? 1 : -1)}
                className="rounded-2xl bg-white p-6 sm:p-7 ring-1 ring-slate-200/70 shadow-sm cursor-grab active:cursor-grabbing"
              >
                <IconQuote className="h-8 w-8 text-wa-accent" />
                <blockquote className="mt-3 text-lg sm:text-xl font-medium text-wa-ink leading-relaxed">{s.problem}</blockquote>
                <figcaption className="mt-5 flex items-start gap-3 border-t border-slate-100 pt-5">
                  <span className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <IconCheck className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-[15px] text-slate-600">
                    <strong className="text-wa-ink">With WorkAxis: </strong>
                    {s.answer}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex gap-2">
              {SCENARIOS.map((_, i) => (
                <button key={i} type="button" aria-label={`Show item ${i + 1}`} onClick={() => setState([i, i > idx ? 1 : -1])} className={`h-2 rounded-full transition-all duration-300 ${i === idx ? "w-7 bg-wa-primary" : "w-2 bg-slate-300 hover:bg-slate-400"}`} />
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous" className="h-10 w-10 rounded-full border border-slate-300 bg-white text-wa-ink flex items-center justify-center hover:border-wa-primary hover:text-wa-primary transition-colors">
                <IconChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next" className="h-10 w-10 rounded-full bg-wa-primary text-white flex items-center justify-center hover:bg-wa-violet transition-colors">
                <IconChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
