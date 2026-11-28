"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { openDemo } from "./events";

/** Bottom "Book a demo" bar on phones, shown between the hero and the closing CTA. */
export default function StickyMobileCta() {
  const [heroGone, setHeroGone] = useState(false);
  const [endVisible, setEndVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const end = document.getElementById("final-cta");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.target === hero) setHeroGone(!e.isIntersecting);
        if (e.target === end) setEndVisible(e.isIntersecting);
      });
    });
    hero && io.observe(hero);
    end && io.observe(end);
    return () => io.disconnect();
  }, []);

  const show = heroGone && !endVisible;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          exit={{ y: 80 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center gap-3">
            <p className="flex-1 text-sm font-semibold text-wa-ink leading-tight">
              See WorkAxis with your policies
              <span className="block text-xs font-normal text-slate-500">Free demo · no credit card</span>
            </p>
            <button type="button" onClick={() => openDemo("sticky-mobile")} className="h-11 px-5 rounded-lg bg-wa-primary text-white text-sm font-semibold shadow-md shadow-wa-primary/30">
              Book a Demo
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
