"use client";

import { motion } from "framer-motion";
import { Icon, IconCheck } from "./icons";

/**
 * One illustrated scene per audience tab, drawn on the dark panel.
 * Sample data is illustrative only.
 */

const pop = (i = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: 0.1 + i * 0.08 },
});

const Glass = ({ className = "", children, ...rest }) => (
  <motion.div className={`rounded-xl bg-white/10 ring-1 ring-white/15 backdrop-blur-sm ${className}`} {...rest}>
    {children}
  </motion.div>
);

/* Startups: guided setup checklist */
function StartupScene() {
  const steps = [["Company details", true], ["Departments & roles", true], ["Salary components", true], ["Invite your team", false]];
  return (
    <Glass {...pop()} className="p-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">Organisation setup</span>
        <span className="text-wa-accent font-bold">75%</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-white/15 overflow-hidden">
        <motion.div className="h-full rounded-full bg-wa-accent" initial={{ width: 0 }} animate={{ width: "75%" }} transition={{ duration: 0.8, delay: 0.2 }} />
      </div>
      <ul className="mt-3 space-y-2">
        {steps.map(([s, done], i) => (
          <motion.li key={s} {...pop(i + 1)} className="flex items-center gap-2.5 text-[13px]">
            <span className={`h-5 w-5 rounded-full flex items-center justify-center ${done ? "bg-emerald-400 text-wa-deep" : "ring-2 ring-wa-accent/60"}`}>
              {done && <IconCheck className="h-3 w-3" strokeWidth={3.5} />}
            </span>
            <span className={done ? "text-white" : "text-white/60"}>{s}</span>
            {!done && <span className="ml-auto rounded-md bg-wa-accent px-2 py-0.5 text-[10px] font-bold text-wa-deep">Next</span>}
          </motion.li>
        ))}
      </ul>
    </Glass>
  );
}

/* SMBs: everything flowing into payroll */
function SmbScene() {
  const nodes = [["attendance", "Attendance"], ["leave", "Leave"], ["reimbursement", "Claims"]];
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="space-y-2">
        {nodes.map(([icon, label], i) => (
          <Glass key={label} {...pop(i)} className="flex items-center gap-2 px-3 py-2 text-[13px] font-semibold">
            <Icon name={icon} className="h-4 w-4 text-wa-accent" /> {label}
          </Glass>
        ))}
      </div>
      <div className="flex flex-col gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="relative h-px w-10 bg-white/20 overflow-hidden">
            <motion.span className="absolute inset-y-0 w-4 bg-wa-accent" animate={{ x: [-16, 40] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.3, ease: "linear" }} />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Glass {...pop(3)} className="px-3 py-3 text-center bg-wa-primary/40">
          <Icon name="payroll" className="mx-auto h-6 w-6 text-white" />
          <p className="mt-1 text-[13px] font-bold">Payroll run</p>
          <p className="text-[10px] text-white/70">ready to process</p>
        </Glass>
        <Glass {...pop(4)} className="flex items-center gap-2 px-3 py-2 text-[12px] font-semibold">
          <Icon name="compliance" className="h-4 w-4 text-emerald-300" /> PF · ESIC · PT
        </Glass>
      </div>
    </div>
  );
}

/* Enterprises: HQ with branches */
function EnterpriseScene() {
  const branches = [["Mumbai", 120], ["Pune", 85], ["Delhi", 64]];
  return (
    <div className="relative">
      <Glass {...pop()} className="mx-auto w-40 px-3 py-2.5 text-center bg-wa-primary/40">
        <Icon name="building" className="mx-auto h-5 w-5" />
        <p className="mt-1 text-[13px] font-bold">Head office</p>
        <p className="text-[10px] text-white/70">269 employees</p>
      </Glass>
      <svg aria-hidden="true" viewBox="0 0 300 40" className="mx-auto block h-9 w-full max-w-xs" preserveAspectRatio="none">
        {[50, 150, 250].map((x, i) => (
          <motion.path key={x} d={`M150 0 C150 20, ${x} 20, ${x} 40`} stroke="rgba(184,117,255,0.7)" strokeWidth="1.5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }} />
        ))}
      </svg>
      <div className="grid grid-cols-3 gap-2">
        {branches.map(([city, n], i) => (
          <Glass key={city} {...pop(i + 2)} className="px-2 py-2 text-center">
            <p className="text-[12px] font-bold">{city}</p>
            <p className="text-[10px] text-white/70">{n} people</p>
            <span className="mt-1 inline-block rounded bg-emerald-400/20 px-1.5 text-[9px] font-bold text-emerald-300">HR · Payroll</span>
          </Glass>
        ))}
      </div>
    </div>
  );
}

/* Shift teams: today's shift load */
function ShiftScene() {
  const shifts = [["Morning", "06:00–14:00", 42, "bg-amber-300"], ["Evening", "14:00–22:00", 38, "bg-sky-300"], ["Night", "22:00–06:00", 21, "bg-violet-300"]];
  return (
    <Glass {...pop()} className="p-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">Today · Plant A</span>
        <span className="rounded-md bg-amber-300/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">3 OT pending</span>
      </div>
      <div className="mt-3 space-y-3">
        {shifts.map(([name, time, n, c], i) => (
          <div key={name}>
            <div className="flex items-baseline justify-between text-[12px]">
              <span className="font-semibold">{name} <span className="text-white/50 font-normal">{time}</span></span>
              <span className="font-bold">{n}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div className={`h-full rounded-full ${c}`} initial={{ width: 0 }} animate={{ width: `${(n / 45) * 100}%` }} transition={{ duration: 0.7, delay: 0.15 + i * 0.12 }} />
            </div>
          </div>
        ))}
      </div>
    </Glass>
  );
}

/* Field teams: map with visit check-ins */
function FieldScene() {
  const pins = [[18, 62, "Arjun"], [52, 28, "Meera"], [78, 58, "Kabir"]];
  return (
    <div className="grid grid-cols-[1.3fr_1fr] gap-3">
      <Glass {...pop()} className="relative h-40 overflow-hidden">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path d="M0 70 Q30 55 50 65 T100 50" stroke="rgba(255,255,255,0.12)" strokeWidth="6" fill="none" />
          <path d="M40 0 Q45 40 30 100" stroke="rgba(255,255,255,0.12)" strokeWidth="5" fill="none" />
          <motion.path d="M18 62 L52 28 L78 58" stroke="#B875FF" strokeWidth="1.2" strokeDasharray="3 3" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, delay: 0.3 }} />
        </svg>
        {pins.map(([x, y, n], i) => (
          <motion.span key={n} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.3 + i * 0.2 }} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${x}%`, top: `${y}%` }}>
            <Icon name="mappin" className="h-6 w-6 text-wa-accent drop-shadow" />
          </motion.span>
        ))}
      </Glass>
      <div className="space-y-2">
        {[["Arjun", "10:12"], ["Meera", "11:40"], ["Kabir", "12:25"]].map(([n, t], i) => (
          <Glass key={n} {...pop(i + 1)} className="px-2.5 py-1.5">
            <p className="text-[12px] font-semibold">{n}</p>
            <p className="text-[10px] text-white/70">Visit logged · {t}</p>
          </Glass>
        ))}
      </div>
    </div>
  );
}

const SCENES = { startups: StartupScene, smb: SmbScene, enterprise: EnterpriseScene, shift: ShiftScene, field: FieldScene };

export default function AudienceVisual({ audience }) {
  const Scene = SCENES[audience];
  return Scene ? <Scene /> : null;
}
