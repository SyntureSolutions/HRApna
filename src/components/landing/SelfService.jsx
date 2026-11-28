"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { SELF_SERVICE } from "./data";
import Reveal from "./Reveal";
import { IconCheck, IconAttendance, IconLeave, IconPayslip, IconReimbursement, IconMapPin, IconHelpdesk } from "./icons";

/** Ticks 0..steps-1 on an interval while `active`; parks on the last step when motion is reduced. */
function useTicker(steps, ms, active) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) { setI(steps - 1); return; }
    if (!active) return;
    const t = setInterval(() => setI((n) => (n + 1) % steps), ms);
    return () => clearInterval(t);
  }, [steps, ms, active, reduce]);
  return i;
}

/* Mock 1: a payroll run progressing through its stages */
const RUN_STEPS = ["Attendance synced", "Leave & overtime applied", "Salaries & deductions calculated", "Payslips generated"];
function PayrollRunMock({ active }) {
  const step = useTicker(RUN_STEPS.length + 2, 1100, active);
  const done = Math.min(step, RUN_STEPS.length);
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-slate-400">Payroll run</p>
          <p className="text-sm font-bold text-wa-ink">This month · 148 employees</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${done === RUN_STEPS.length ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
          {done === RUN_STEPS.length ? "Ready" : "Processing"}
        </span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-wa-primary to-wa-accent" animate={{ width: `${(done / RUN_STEPS.length) * 100}%` }} transition={{ duration: 0.5 }} />
      </div>
      <ul className="mt-3 space-y-2">
        {RUN_STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2 text-[13px]">
            <span className={`h-4 w-4 rounded-full flex items-center justify-center transition-colors ${i < done ? "bg-emerald-500 text-white" : i === done ? "ring-2 ring-wa-primary/40" : "ring-1 ring-slate-300"}`}>
              {i < done && <IconCheck className="h-2.5 w-2.5" strokeWidth={3.5} />}
            </span>
            <span className={i < done ? "text-slate-700" : "text-slate-400"}>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Mock 2: employee mobile app with quick actions */
const ACTIONS = [
  { label: "Punch in", Icon: IconAttendance, toast: "Punched in at 9:02 AM" },
  { label: "Apply leave", Icon: IconLeave, toast: "Leave request sent" },
  { label: "Payslip", Icon: IconPayslip, toast: "Payslip downloaded" },
  { label: "Claim", Icon: IconReimbursement, toast: "Claim submitted" },
  { label: "Field visit", Icon: IconMapPin, toast: "Visit logged" },
  { label: "Helpdesk", Icon: IconHelpdesk, toast: "Ticket raised" },
];
function EmployeeAppMock({ active }) {
  const i = useTicker(ACTIONS.length, 1600, active);
  return (
    <div className="mx-auto w-[220px] rounded-[26px] bg-wa-ink p-2 shadow-xl">
      <div className="relative rounded-[20px] bg-white overflow-hidden">
        <div className="bg-gradient-to-br from-wa-primary to-wa-violet px-4 pt-4 pb-5 text-white">
          <p className="text-[10px] text-white/70">Good morning</p>
          <p className="text-sm font-bold">Priya Sharma</p>
          <div className="mt-3 rounded-lg bg-white/15 px-3 py-2 text-[11px]">Leave balance · <strong>12 days</strong></div>
        </div>
        <div className="grid grid-cols-3 gap-2 p-3">
          {ACTIONS.map((a, n) => (
            <div key={a.label} className={`flex flex-col items-center gap-1 rounded-lg py-2 transition-all duration-300 ${n === i ? "bg-wa-soft scale-105 ring-1 ring-wa-primary/30" : ""}`}>
              <a.Icon className={`h-5 w-5 ${n === i ? "text-wa-primary" : "text-slate-500"}`} />
              <span className="text-[9.5px] font-medium text-slate-600">{a.label}</span>
            </div>
          ))}
        </div>
        <div className="h-10 px-3">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -6, opacity: 0 }} className="flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1.5 text-[10.5px] font-semibold text-emerald-700">
              <IconCheck className="h-3 w-3" strokeWidth={3} /> {ACTIONS[i].toast}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* Mock 3: approval inbox clearing requests */
const REQUESTS = [
  { who: "Rahul M.", what: "Casual leave · 2 days", tone: "bg-sky-100 text-sky-700" },
  { who: "Ananya K.", what: "WFH · Friday", tone: "bg-violet-100 text-violet-700" },
  { who: "Vikram S.", what: "Overtime · 3 hrs", tone: "bg-amber-100 text-amber-700" },
  { who: "Neha P.", what: "Travel claim · ₹2,450", tone: "bg-rose-100 text-rose-700" },
];
function ApprovalsMock({ active }) {
  const step = useTicker(REQUESTS.length + 2, 1000, active);
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-wa-ink">Pending approvals</p>
        <span className="rounded-full bg-wa-soft px-2 py-0.5 text-[11px] font-bold text-wa-primary tabular-nums">{Math.max(0, REQUESTS.length - step)}</span>
      </div>
      <ul className="mt-3 space-y-2">
        {REQUESTS.map((r, n) => {
          const approved = n < step;
          return (
            <li key={r.who} className="flex items-center gap-2.5 rounded-lg border border-slate-100 px-2.5 py-2">
              <span className={`h-7 w-7 shrink-0 rounded-full text-[10px] font-bold flex items-center justify-center ${r.tone}`}>
                {r.who.split(" ").map((p) => p[0]).join("")}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[12px] font-semibold text-wa-ink">{r.who}</span>
                <span className="block text-[11px] text-slate-500 truncate">{r.what}</span>
              </span>
              <AnimatePresence mode="wait" initial={false}>
                {approved ? (
                  <motion.span key="ok" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                    Approved
                  </motion.span>
                ) : (
                  <motion.span key="wait" exit={{ opacity: 0 }} className="rounded-md bg-wa-primary px-2 py-0.5 text-[10.5px] font-bold text-white">
                    Approve
                  </motion.span>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const MOCKS = { run: PayrollRunMock, app: EmployeeAppMock, inbox: ApprovalsMock };

export default function SelfService() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-15% 0px" });

  return (
    <section ref={ref} className="relative overflow-hidden bg-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Automation & self-service</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-wa-ink leading-tight">
            Fewer reminders, fewer follow-ups. <span className="text-wa-primary">More time for your people.</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SELF_SERVICE.map((card, i) => {
            const Mock = MOCKS[card.key];
            return (
              <Reveal key={card.key} delay={i * 0.08} className="flex flex-col rounded-2xl bg-gradient-to-b from-wa-mist to-wa-soft/60 ring-1 ring-wa-soft p-5 sm:p-6">
                <div className="flex-1 flex items-center justify-center rounded-xl bg-[radial-gradient(circle_at_50%_0%,rgba(127,0,255,0.10),transparent_70%)] py-4 min-h-[19rem]">
                  <div className="w-full">
                    <Mock active={inView} />
                  </div>
                </div>
                <h3 className="mt-5 text-lg font-bold text-wa-ink">{card.title}</h3>
                <p className="mt-1.5 text-[15px] text-slate-600">{card.desc}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
