"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { YOUTUBE_ID } from "./data";
import Reveal from "./Reveal";
import { IconPlay, IconClose, IconPayroll, IconAttendance, IconEmployees } from "./icons";

const AREAS = [
  { Icon: IconEmployees, title: "Core HR & hiring", desc: "Employees, recruitment, onboarding and exits" },
  { Icon: IconAttendance, title: "Time & attendance", desc: "Punch-ins, shifts, leave and approvals" },
  { Icon: IconPayroll, title: "Payroll & compliance", desc: "Payroll runs, payslips and statutory reports" },
];

/** Product tour: thumbnail card that opens the YouTube video in a lightbox (iframe loads only on click). */
export default function VideoTour() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <section id="tour" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Product tour</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-wa-ink">See WorkAxis in action</h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600">A complete walkthrough of everyday HR and payroll in WorkAxis.</p>
        </Reveal>

        <div className="mt-12 grid lg:grid-cols-[1.6fr_1fr] gap-6 lg:gap-8 items-center">
          <Reveal>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Play the WorkAxis product tour video"
              className="group relative block w-full aspect-video overflow-hidden rounded-2xl bg-wa-deep shadow-[0_40px_80px_-40px_rgba(26,0,51,0.55)] ring-1 ring-slate-200"
            >
              <img src={`https://i.ytimg.com/vi/${YOUTUBE_ID}/maxresdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-85 scale-[1.12] transition-transform duration-700 group-hover:scale-[1.16]" />
              <span className="absolute inset-0 bg-gradient-to-t from-wa-deep/70 via-wa-deep/10 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="relative h-20 w-20 rounded-full bg-white text-wa-primary flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                  <span className="absolute inset-0 rounded-full bg-white/50 animate-ping motion-reduce:animate-none" />
                  <IconPlay className="relative h-7 w-7 ml-1" />
                </span>
              </span>
              <span className="absolute left-5 bottom-4 text-left text-white">
                <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-wa-accent">Watch</span>
                <span className="block text-lg font-bold">WorkAxis HRMS walkthrough</span>
              </span>
            </button>
          </Reveal>

          <ul className="space-y-3">
            <li className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">One platform covers</li>
            {AREAS.map((c, i) => (
              <Reveal as="li" key={c.title} delay={i * 0.08}>
                <button type="button" onClick={() => setOpen(true)} className="group w-full flex items-start gap-4 rounded-xl p-4 text-left ring-1 ring-slate-200/80 hover:ring-wa-primary/30 hover:bg-wa-mist transition-all">
                  <span className="h-11 w-11 shrink-0 rounded-xl bg-wa-soft text-wa-primary flex items-center justify-center group-hover:bg-wa-primary group-hover:text-white transition-colors">
                    <c.Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-wa-ink">{c.title}</span>
                    <span className="block text-sm text-slate-500">{c.desc}</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[90] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Product tour video">
            <div className="absolute inset-0 bg-black/80" onClick={() => setOpen(false)} />
            <motion.div initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.94 }} className="relative w-full max-w-5xl">
              <button type="button" onClick={() => setOpen(false)} aria-label="Close video" className="absolute -top-12 right-0 h-10 w-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
                <IconClose className="h-5 w-5" />
              </button>
              <div className="aspect-video overflow-hidden rounded-xl bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0&modestbranding=1`}
                  title="WorkAxis HRMS product tour"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
