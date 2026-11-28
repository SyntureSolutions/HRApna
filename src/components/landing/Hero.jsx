"use client";

import { motion } from "framer-motion";
import LeadForm from "./LeadForm";
import { goTo } from "./events";
import { IconCheck, IconPlay } from "./icons";

const BULLETS = [
  "Payroll, attendance, leave and HR in one place",
  "PF, ESIC, PT and TDS calculated in every run",
  "Self-service for employees on web and mobile",
];

const BADGES = ["PF", "ESIC", "PT", "TDS", "Form 16", "Old & new regime"];

const rise = (delay) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-wa-deep text-white">
      {/* backdrop: gradient, grid texture and glows */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,#3b0d7a_0%,transparent_55%),radial-gradient(90%_70%_at_100%_100%,#5b17b8_0%,transparent_60%)]" />
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
      <motion.div
        aria-hidden="true"
        className="absolute -top-24 right-[30%] h-72 w-72 rounded-full bg-wa-primary/40 blur-[100px]"
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-10 sm:pb-16 lg:pt-10 lg:pb-16 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-start">
        <div>
          <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-wa-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-wa-accent animate-pulse" />
            All-in-one HR & Payroll
          </motion.p>

          <motion.h1 {...rise(0.08)} className="mt-5 text-[34px] leading-[1.12] sm:text-5xl lg:text-[56px] font-extrabold tracking-tight">
            HR software that keeps{" "}
            <span className="bg-gradient-to-r from-wa-accent via-fuchsia-300 to-white bg-clip-text text-transparent">complex payroll</span>{" "}
            simple
          </motion.h1>

          <motion.p {...rise(0.16)} className="mt-5 max-w-xl text-base sm:text-lg text-white/75 leading-relaxed">
            WorkAxis brings attendance, leave, payroll, compliance and employee self-service into one workspace, so month-end stops being a scramble.
          </motion.p>

          <motion.ul {...rise(0.24)} className="mt-7 space-y-3">
            {BULLETS.map((b) => (
              <li key={b} className="flex items-start gap-3 text-[15px] text-white/90">
                <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-wa-primary/40 ring-1 ring-wa-accent/50 flex items-center justify-center">
                  <IconCheck className="h-3 w-3 text-white" strokeWidth={3} />
                </span>
                {b}
              </li>
            ))}
          </motion.ul>

          <motion.div {...rise(0.32)} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button type="button" onClick={() => goTo({ section: "tour" })} className="group inline-flex items-center gap-3 text-sm font-semibold text-white">
              <span className="relative h-11 w-11 rounded-full bg-white text-wa-primary flex items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-white/40 animate-ping motion-reduce:animate-none" />
                <IconPlay className="relative h-4 w-4 ml-0.5" />
              </span>
              Watch the product tour
            </button>
          </motion.div>

          <motion.div {...rise(0.4)} className="mt-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">Statutory coverage built in</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {BADGES.map((b) => (
                <li key={b} className="rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-white/85">{b}</li>
              ))}
            </ul>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div aria-hidden="true" className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-wa-accent/40 to-wa-primary/10 blur-xl" />
          <div className="relative rounded-2xl bg-white p-6 sm:p-7 text-wa-ink shadow-2xl">
            <h2 className="text-xl sm:text-[22px] font-bold">Try WorkAxis for free</h2>
            <p className="mt-1 mb-5 text-sm text-slate-500">Book a personalised demo for your team. No credit card needed.</p>
            <LeadForm source="hero" idPrefix="hero" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
