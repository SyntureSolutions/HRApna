"use client";

import { motion } from "framer-motion";
import { Icon, IconCheck } from "./icons";

/**
 * Code-drawn product mock-ups, one per showcased module, so each tab and module
 * page shows a visibly different screen. Sample data is illustrative only.
 */

const rise = (i = 0) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: 0.08 + i * 0.06 },
});

function Frame({ icon, title, children }) {
  return (
    <div className="h-full w-full overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 shadow-[0_30px_60px_-30px_rgba(26,0,51,0.45)] flex flex-col">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
        <span className="flex gap-1">
          <i className="h-2.5 w-2.5 rounded-full bg-rose-300" />
          <i className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <i className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
        </span>
        <span className="ml-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          <Icon name={icon} className="h-3.5 w-3.5 text-wa-primary" /> WorkAxis · {title}
        </span>
      </div>
      <div className="flex-1 p-4 sm:p-5 text-wa-ink overflow-hidden">{children}</div>
    </div>
  );
}

const Chip = ({ tone, children }) => (
  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${tone}`}>{children}</span>
);
const GREEN = "bg-emerald-100 text-emerald-700";
const AMBER = "bg-amber-100 text-amber-700";
const VIOLET = "bg-violet-100 text-violet-700";
const SKY = "bg-sky-100 text-sky-700";
const ROSE = "bg-rose-100 text-rose-700";

const Avatar = ({ name, tone = VIOLET }) => (
  <span className={`h-7 w-7 shrink-0 rounded-full text-[10px] font-bold flex items-center justify-center ${tone}`}>
    {name.split(" ").map((p) => p[0]).join("")}
  </span>
);

/* ── Payroll ─────────────────────────────────────────────── */
function PayrollMock() {
  const rows = [
    ["Rahul Mehta", "₹62,000", "₹7,440", "₹54,560"],
    ["Ananya Kulkarni", "₹48,500", "₹5,820", "₹42,680"],
    ["Vikram Singh", "₹35,000", "₹4,200", "₹30,800"],
    ["Neha Patil", "₹41,200", "₹4,944", "₹36,256"],
  ];
  return (
    <Frame icon="payroll" title="Payroll run">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">This month · 148 employees</p>
        <Chip tone={AMBER}>Preview</Chip>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[["Gross", "₹42.6L"], ["Deductions", "₹5.7L"], ["Net pay", "₹36.9L"]].map(([k, v], i) => (
          <motion.div key={k} {...rise(i)} className="rounded-lg bg-wa-mist ring-1 ring-wa-soft px-2.5 py-2">
            <p className="text-[10px] text-slate-500">{k}</p>
            <p className="text-sm font-extrabold">{v}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold">
        {["Preview", "Process", "Lock"].map((s, i) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className={`h-4 w-4 rounded-full flex items-center justify-center ${i === 0 ? "bg-wa-primary text-white" : "ring-1 ring-slate-300 text-slate-400"}`}>{i + 1}</span>
            <span className={i === 0 ? "text-wa-primary" : "text-slate-400"}>{s}</span>
            {i < 2 && <span className="h-px w-5 bg-slate-200" />}
          </span>
        ))}
      </div>
      <table className="mt-3 w-full text-[11px]">
        <thead>
          <tr className="text-left text-slate-400">
            <th className="font-semibold pb-1.5">Employee</th>
            <th className="font-semibold pb-1.5 text-right">Gross</th>
            <th className="font-semibold pb-1.5 text-right hidden sm:table-cell">PF/PT/TDS</th>
            <th className="font-semibold pb-1.5 text-right">Net</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <motion.tr key={r[0]} {...rise(i + 3)} className="border-t border-slate-100">
              <td className="py-1.5 font-medium">{r[0]}</td>
              <td className="py-1.5 text-right">{r[1]}</td>
              <td className="py-1.5 text-right text-rose-600 hidden sm:table-cell">−{r[2]}</td>
              <td className="py-1.5 text-right font-bold">{r[3]}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </Frame>
  );
}

/* ── Attendance ──────────────────────────────────────────── */
function AttendanceMock() {
  const stats = [["Present", 132, "bg-emerald-500"], ["WFH", 9, "bg-sky-500"], ["On field", 5, "bg-violet-500"], ["Absent", 2, "bg-rose-400"]];
  const punches = [
    ["Rahul Mehta", "09:02 AM", "Office", GREEN],
    ["Priya Sharma", "09:15 AM", "WFH", SKY],
    ["Arjun Rao", "09:40 AM", "Field · Pune", VIOLET],
    ["Sneha Iyer", "10:05 AM", "Late mark", AMBER],
  ];
  return (
    <Frame icon="attendance" title="Attendance">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">Today's attendance</p>
        <span className="text-[11px] text-slate-500">148 employees</span>
      </div>
      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
        {stats.map(([k, v, c], i) => (
          <motion.span key={k} className={c} initial={{ width: 0 }} animate={{ width: `${(v / 148) * 100}%` }} transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }} />
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {stats.map(([k, v, c]) => (
          <div key={k} className="text-[10px] text-slate-500">
            <span className={`mr-1 inline-block h-2 w-2 rounded-full ${c}`} />
            {k} <strong className="block text-sm text-wa-ink">{v}</strong>
          </div>
        ))}
      </div>
      <ul className="mt-3 space-y-1.5">
        {punches.map(([n, t, mode, tone], i) => (
          <motion.li key={n} {...rise(i + 2)} className="flex items-center gap-2.5 rounded-lg border border-slate-100 px-2.5 py-1.5">
            <Avatar name={n} />
            <span className="flex-1 text-[12px] font-semibold">{n}</span>
            <span className="text-[11px] text-slate-500 tabular-nums">{t}</span>
            <Chip tone={tone}>{mode}</Chip>
          </motion.li>
        ))}
      </ul>
    </Frame>
  );
}

/* ── Leave ───────────────────────────────────────────────── */
function LeaveMock() {
  const leaveDays = [11, 12, 13];
  const holiday = 20;
  return (
    <Frame icon="leave" title="Leave">
      <div className="grid grid-cols-[1.1fr_1fr] gap-4">
        <div>
          <p className="text-xs font-bold">This month</p>
          <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[9px]">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="text-slate-400 font-semibold">{d}</span>)}
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
              <motion.span
                key={d}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 + d * 0.012 }}
                className={`rounded py-1 ${leaveDays.includes(d) ? "bg-wa-primary text-white font-bold" : d === holiday ? "bg-amber-100 text-amber-700 font-bold" : d % 7 === 6 || d % 7 === 0 ? "text-slate-300" : "text-slate-600"}`}
              >
                {d}
              </motion.span>
            ))}
          </div>
          <div className="mt-2 flex gap-3 text-[9px] text-slate-500">
            <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-wa-primary" />Leave</span>
            <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-amber-200" />Holiday</span>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold">Balances</p>
          <div className="mt-2 space-y-2.5">
            {[["Casual", 6, 12], ["Sick", 4, 8], ["Earned", 10, 15]].map(([k, v, t], i) => (
              <div key={k}>
                <div className="flex justify-between text-[10px]"><span className="text-slate-500">{k}</span><strong>{v}/{t}</strong></div>
                <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-wa-primary to-wa-accent" initial={{ width: 0 }} animate={{ width: `${(v / t) * 100}%` }} transition={{ duration: 0.6, delay: 0.15 + i * 0.1 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <motion.div {...rise(5)} className="mt-4 flex items-center gap-2.5 rounded-lg border border-slate-100 px-3 py-2">
        <Avatar name="Ananya Kulkarni" tone={SKY} />
        <span className="flex-1 min-w-0">
          <span className="block text-[12px] font-semibold">Ananya Kulkarni</span>
          <span className="block text-[10px] text-slate-500 truncate">Casual leave · 11–13 · 3 days</span>
        </span>
        <span className="rounded-md bg-wa-primary px-2 py-1 text-[10px] font-bold text-white">Approve</span>
      </motion.div>
    </Frame>
  );
}

/* ── Employees ───────────────────────────────────────────── */
function EmployeesMock() {
  const people = [
    ["Rahul Mehta", "Payroll Lead", "Finance", VIOLET],
    ["Priya Sharma", "HR Executive", "HR", SKY],
    ["Arjun Rao", "Field Sales", "Sales", GREEN],
    ["Sneha Iyer", "Developer", "Tech", AMBER],
    ["Kabir Khan", "Supervisor", "Ops", ROSE],
    ["Meera Joshi", "Designer", "Product", VIOLET],
  ];
  return (
    <Frame icon="employees" title="Employees">
      <div className="flex items-center gap-2">
        <div className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] text-slate-400">Search employees…</div>
        <span className="rounded-lg bg-wa-primary px-2.5 py-1.5 text-[11px] font-bold text-white">+ Add</span>
      </div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {people.map(([n, role, dept, tone], i) => (
          <motion.div key={n} {...rise(i)} className="rounded-lg border border-slate-100 p-2.5 text-center">
            <span className={`mx-auto h-9 w-9 rounded-full text-[11px] font-bold flex items-center justify-center ${tone}`}>
              {n.split(" ").map((p) => p[0]).join("")}
            </span>
            <p className="mt-1.5 text-[11px] font-bold truncate">{n}</p>
            <p className="text-[10px] text-slate-500 truncate">{role}</p>
            <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600">{dept}</span>
          </motion.div>
        ))}
      </div>
    </Frame>
  );
}

/* ── Shifts ──────────────────────────────────────────────── */
function ShiftsMock() {
  const S = { M: ["M", "bg-amber-100 text-amber-700"], E: ["E", "bg-sky-100 text-sky-700"], N: ["N", "bg-violet-200 text-violet-800"], O: ["–", "bg-slate-100 text-slate-400"] };
  const roster = [
    ["Kabir K.", "MMMMEOO"],
    ["Ravi T.", "EEEENOO"],
    ["Sunita P.", "NNOOMMM"],
    ["Imran S.", "OMMEEEN"],
    ["Pooja D.", "MMOOEEE"],
  ];
  return (
    <Frame icon="shifts" title="Shift roster">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">Week roster · Plant A</p>
        <Chip tone={GREEN}>Published</Chip>
      </div>
      <div className="mt-3 grid grid-cols-[4.5rem_repeat(7,1fr)] gap-1 text-[10px]">
        <span />
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="text-center font-semibold text-slate-400">{d}</span>)}
        {roster.map(([n, days], r) => (
          <div key={n} className="contents">
            <span className="truncate py-1 font-semibold">{n}</span>
            {days.split("").map((c, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.05 + (r * 7 + i) * 0.015 }}
                className={`rounded py-1 text-center font-bold ${S[c][1]}`}
              >
                {S[c][0]}
              </motion.span>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-slate-500">
        <span><Chip tone={S.M[1]}>M</Chip> Morning</span>
        <span><Chip tone={S.E[1]}>E</Chip> Evening</span>
        <span><Chip tone={S.N[1]}>N</Chip> Night</span>
        <span className="ml-auto font-semibold text-wa-primary">3 OT requests</span>
      </div>
    </Frame>
  );
}

/* ── Reimbursements ──────────────────────────────────────── */
function ReimbursementsMock() {
  const claims = [
    ["Travel", "Client visit · Mumbai", "₹6,200", "Approved", GREEN, "mappin"],
    ["Telecom/Internet", "Broadband · Oct", "₹1,180", "Processed", VIOLET, "mobile"],
    ["Client Meetings", "Lunch with vendor", "₹2,450", "Pending", AMBER, "engagement"],
    ["Medical", "Pharmacy bill", "₹8,620", "Approved", GREEN, "compliance"],
  ];
  return (
    <Frame icon="reimbursement" title="Reimbursements">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">My claims</p>
        <span className="rounded-md bg-wa-primary px-2 py-1 text-[10px] font-bold text-white">+ New claim</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {claims.map(([cat, note, amt, status, tone, icon], i) => (
          <motion.li key={note} {...rise(i)} className="flex items-center gap-2.5 rounded-lg border border-slate-100 px-2.5 py-2">
            <span className="h-8 w-8 shrink-0 rounded-lg bg-wa-soft text-wa-primary flex items-center justify-center">
              <Icon name={icon} className="h-4 w-4" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[12px] font-semibold truncate">{cat}</span>
              <span className="block text-[10px] text-slate-500 truncate">{note} · receipt attached</span>
            </span>
            <span className="text-[12px] font-bold tabular-nums">{amt}</span>
            <Chip tone={tone}>{status}</Chip>
          </motion.li>
        ))}
      </ul>
      <motion.div {...rise(5)} className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
        <IconCheck className="h-3.5 w-3.5" strokeWidth={3} /> ₹14,820 approved · paid in next payroll
      </motion.div>
    </Frame>
  );
}

const MOCKS = {
  payroll: PayrollMock,
  attendance: AttendanceMock,
  leave: LeaveMock,
  employees: EmployeesMock,
  shifts: ShiftsMock,
  reimbursements: ReimbursementsMock,
};

/** Renders the mock for a module key (re-animates when the key changes). */
export default function ModuleMock({ moduleKey }) {
  const Mock = MOCKS[moduleKey];
  return Mock ? <Mock /> : null;
}
