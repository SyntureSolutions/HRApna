"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LeadForm from "./LeadForm";
import { IconClose, IconCheck } from "./icons";

/** Global "Book a demo" dialog, opened from anywhere via openDemo() in ./events. */
export default function DemoModal() {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState("modal");
  const [formKey, setFormKey] = useState(0);
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    const onOpen = (e) => {
      returnFocusRef.current = document.activeElement;
      setSource(e.detail?.source || "modal");
      setFormKey((k) => k + 1);
      setOpen(true);
    };
    window.addEventListener("wa:open-demo", onOpen);
    return () => window.removeEventListener("wa:open-demo", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => dialogRef.current?.querySelector("input")?.focus(), 60);

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])');
        const list = Array.from(nodes).filter((n) => !n.disabled && n.offsetParent !== null);
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      returnFocusRef.current?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-wa-deep/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="relative w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl grid md:grid-cols-[0.9fr_1.1fr]"
          >
            <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-wa-deep via-wa-night to-wa-violet p-8 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-wa-accent">Free demo</p>
                <h3 className="mt-3 text-2xl font-bold leading-snug">See WorkAxis with your own policies</h3>
                <ul className="mt-6 space-y-3 text-sm text-white/85">
                  {["A walkthrough shaped around your team size", "Your payroll, leave and shift rules mapped live", "Clear pricing for your headcount"].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <IconCheck className="h-4 w-4 mt-0.5 shrink-0 text-wa-accent" strokeWidth={2.5} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-white/60">No credit card needed.</p>
            </div>

            <div className="p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute top-3 right-3 h-9 w-9 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-wa-ink"
              >
                <IconClose className="h-5 w-5" />
              </button>
              <h2 id="demo-modal-title" className="text-xl font-bold text-wa-ink pr-8">Book your free demo</h2>
              <p className="mt-1 mb-5 text-sm text-slate-500">Tell us a little about your team and we'll set up a walkthrough.</p>
              <LeadForm key={formKey} source={source} idPrefix="modal" onDone={() => setOpen(false)} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
