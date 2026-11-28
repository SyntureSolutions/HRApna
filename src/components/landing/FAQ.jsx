"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FAQS } from "./data";
import { openDemo } from "./events";
import Reveal from "./Reveal";
import { IconPlus } from "./icons";

export default function FAQ({ items = FAQS, title = "Frequently asked questions" }) {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 self-start">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">FAQs</p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-wa-ink">{title}</h2>
          <p className="mt-4 text-base text-slate-600">Can't find what you're looking for? Our team will answer it during your demo.</p>
          <button type="button" onClick={() => openDemo("faq")} className="mt-6 h-11 px-5 rounded-lg border border-wa-primary/30 text-sm font-semibold text-wa-primary hover:bg-wa-soft transition-colors">
            Ask us anything
          </button>
        </Reveal>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {items.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className={`text-base sm:text-lg font-semibold transition-colors ${isOpen ? "text-wa-primary" : "text-wa-ink"}`}>{f.q}</span>
                    <span className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center transition-all duration-300 ${isOpen ? "bg-wa-primary text-white rotate-45" : "bg-wa-soft text-wa-primary"}`}>
                      <IconPlus className="h-4 w-4" strokeWidth={2.25} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-12 text-[15px] text-slate-600 leading-relaxed">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
