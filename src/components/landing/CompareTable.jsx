"use client";

import Link from "next/link";
import { PLANS, PLAN_COMPARISON } from "./data";
import { openDemo } from "./events";
import { IconCheck } from "./icons";

function Mark({ on }) {
  return on ? (
    <span className="mx-auto h-6 w-6 rounded-full bg-wa-primary/10 text-wa-primary flex items-center justify-center">
      <IconCheck className="h-3.5 w-3.5" strokeWidth={3} />
      <span className="sr-only">Included</span>
    </span>
  ) : (
    <span className="mx-auto block h-0.5 w-3 rounded bg-slate-300">
      <span className="sr-only">Not included</span>
    </span>
  );
}

/**
 * Full plan-by-plan feature matrix. The plan header sticks just below the site header (h-16 once
 * scrolled), so it must not sit inside an overflow container.
 */
export default function CompareTable() {
  return (
    <div className="rounded-2xl ring-1 ring-slate-200 bg-white shadow-sm overflow-clip">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">Features included in each HR Apna plan</caption>
        <colgroup>
          <col className="w-[40%]" />
          {PLANS.map((p) => <col key={p.key} />)}
        </colgroup>
        <thead className="sticky top-16 z-10">
          <tr className="bg-wa-soft shadow-[0_1px_0_0_rgb(226_232_240)]">
            <th scope="col" className="px-4 sm:px-8 py-4 text-sm sm:text-lg font-bold text-wa-ink">Features</th>
            {PLANS.map((p) => (
              <th key={p.key} scope="col" className={`px-0.5 sm:px-4 py-4 text-center align-top ${p.popular ? "bg-[#eadcff]" : ""}`}>
                <span className="block text-[11px] sm:text-lg font-bold text-wa-ink">{p.name}</span>
                <span className="mt-0.5 block text-sm sm:text-xl font-extrabold text-wa-primary">{p.price}</span>
                <span className="hidden sm:block text-[11px] font-medium text-slate-500">{p.unit}</span>
              </th>
            ))}
          </tr>
        </thead>
        {PLAN_COMPARISON.map((g) => (
          <tbody key={g.group}>
            <tr>
              <th colSpan={PLANS.length + 1} scope="colgroup" className="bg-white px-4 sm:px-8 pt-7 pb-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-wa-primary">
                {g.group}
              </th>
            </tr>
            {g.rows.map((r, i) => (
              <tr key={r.feature} className={`border-t border-slate-100 ${i % 2 ? "bg-white" : "bg-wa-mist/70"}`}>
                <th scope="row" className="px-4 sm:px-8 py-3.5 text-[13px] sm:text-[15px] font-medium text-slate-700 leading-snug">{r.feature}</th>
                {PLANS.map((p) => (
                  <td key={p.key} className={`px-1.5 sm:px-4 py-3.5 text-center ${p.popular ? "bg-wa-primary/[0.04]" : ""}`}>
                    <Mark on={r.plans.includes(p.key)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="border-t border-slate-200">
            <td className="px-4 sm:px-8 py-5 text-xs sm:text-sm text-slate-500">Billed per active employee.</td>
            {PLANS.map((p) => (
              <td key={p.key} className="px-1.5 sm:px-4 py-5 text-center">
                {p.cta.href ? (
                  <Link href={p.cta.href} className={`inline-flex h-9 sm:h-11 w-full items-center justify-center rounded-lg px-2 text-[12px] sm:text-sm font-semibold transition-colors ${p.popular ? "bg-wa-primary hover:bg-wa-violet text-white" : "bg-wa-soft hover:bg-wa-accent/30 text-wa-primary"}`}>
                    <span className="sm:hidden">Try free</span>
                    <span className="hidden sm:inline">{p.cta.label}</span>
                  </Link>
                ) : (
                  <button type="button" onClick={() => openDemo(p.cta.demo)} className="inline-flex h-9 sm:h-11 w-full items-center justify-center rounded-lg px-2 text-[12px] sm:text-sm font-semibold bg-wa-deep hover:bg-wa-night text-white transition-colors">
                    <span className="sm:hidden">Contact</span>
                    <span className="hidden sm:inline">{p.cta.label}</span>
                  </button>
                )}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
