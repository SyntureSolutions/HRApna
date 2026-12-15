"use client";

import { useState } from "react";
import Link from "next/link";
import { PLANS } from "./data";
import { openDemo } from "./events";
import { IconArrowRight } from "./icons";

const MIN = 1;
const SLIDER_MAX = 1000;
const MAX = 100000;
const TICKS = [1, 250, 500, 750, 1000];
const GST = 0.18;

const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Instant monthly cost estimate per plan for a given headcount, shown on /pricing. */
export default function PriceEstimator() {
  const [count, setCount] = useState(100);
  const [withGst, setWithGst] = useState(false);

  const setClamped = (v) => {
    const n = Number.parseInt(v, 10);
    setCount(Number.isNaN(n) ? MIN : Math.min(MAX, Math.max(MIN, n)));
  };
  const fill = (Math.min(count, SLIDER_MAX) - MIN) / (SLIDER_MAX - MIN) * 100;
  const factor = withGst ? 1 + GST : 1;

  return (
    <div className="max-w-5xl mx-auto rounded-3xl bg-wa-soft/70 p-2 ring-1 ring-wa-primary/15 shadow-[0_30px_60px_-35px_rgba(127,0,255,0.45)]">
      <div className="rounded-[20px] border-2 border-wa-primary/60 bg-white overflow-hidden">
        <div className="bg-wa-soft px-5 sm:px-10 pt-7 pb-8">
          <div className="flex flex-wrap items-center justify-center gap-3 text-lg sm:text-2xl text-slate-700">
            <label htmlFor="estimate-count">Get an instant estimate for</label>
            <input
              id="estimate-count"
              type="number"
              inputMode="numeric"
              min={MIN}
              max={MAX}
              value={count}
              onChange={(e) => setClamped(e.target.value)}
              className="w-28 h-12 rounded-xl border-2 border-wa-primary/40 bg-white text-center text-xl sm:text-2xl font-bold text-wa-ink focus:border-wa-primary focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            />
            <span>employees</span>
          </div>

          <input
            type="range"
            aria-label="Number of employees"
            min={MIN}
            max={SLIDER_MAX}
            value={Math.min(count, SLIDER_MAX)}
            onChange={(e) => setClamped(e.target.value)}
            style={{ background: `linear-gradient(to right, #7F00FF ${fill}%, #EBDCFF ${fill}%)` }}
            className="mt-7 w-full h-2.5 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-wa-primary [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-wa-primary"
          />
          <div className="mt-2 flex justify-between text-xs font-medium text-wa-primary/80">
            {TICKS.map((t, i) => (
              <span key={t}>{t.toLocaleString("en-IN")}{i === TICKS.length - 1 ? "+" : ""}</span>
            ))}
          </div>
        </div>

        <div className="px-5 sm:px-10 py-8">
          <div className="flex justify-end">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 cursor-pointer select-none">
              Include GST (18%)
              <input type="checkbox" checked={withGst} onChange={(e) => setWithGst(e.target.checked)} className="peer sr-only" />
              <span className="relative h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-wa-primary after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
            </label>
          </div>

          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {PLANS.map((p) => {
              const total = p.rate ? p.rate * count * factor : null;
              return (
                <div
                  key={p.key}
                  className={`relative flex flex-col rounded-2xl p-5 ${p.popular ? "bg-wa-soft ring-2 ring-wa-primary" : "bg-white ring-1 ring-slate-200"}`}
                >
                  {p.popular && (
                    <span className="absolute -top-3 right-4 rounded-full bg-wa-primary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">Recommended</span>
                  )}
                  <h3 className={`text-lg font-bold ${total === null ? "text-wa-primary" : "text-wa-ink"}`}>{p.name}</h3>
                  <p className={`mt-1 text-3xl font-extrabold tracking-tight ${p.popular ? "text-wa-primary" : "text-wa-ink"}`}>
                    {total === null ? "Custom" : inr(total)}
                    {total !== null && <span className="ml-1 text-sm font-medium text-slate-500">/month</span>}
                  </p>

                  <dl className="mt-4 pt-4 border-t border-slate-200/80 space-y-2 text-sm text-slate-600">
                    {total === null ? (
                      <>
                        <div className="flex justify-between"><dt>Modules</dt><dd className="font-medium text-wa-ink">All included</dd></div>
                        <div className="flex justify-between"><dt>Pricing</dt><dd className="font-medium text-wa-ink">Volume-based</dd></div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between"><dt>Per employee</dt><dd className="font-medium text-wa-ink">{inr(p.rate)}/month</dd></div>
                        <div className="flex justify-between"><dt>Employees</dt><dd className="font-medium text-wa-ink">{count.toLocaleString("en-IN")}</dd></div>
                        <div className="flex justify-between"><dt>Yearly</dt><dd className="font-medium text-wa-ink">{inr(total * 12)}</dd></div>
                      </>
                    )}
                  </dl>

                  <div className="mt-auto pt-5">
                    {total === null ? (
                      <button type="button" onClick={() => openDemo("pricing-estimator")} className="w-full h-10 rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold bg-wa-deep text-white hover:bg-wa-night transition-colors">
                        Get a quote <IconArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <Link href="/auth/register" className={`w-full h-10 rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${p.popular ? "bg-wa-primary hover:bg-wa-violet text-white" : "bg-wa-soft hover:bg-wa-accent/30 text-wa-primary"}`}>
                        Start free trial <IconArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-center text-xs text-slate-500">
            Estimate only. {withGst ? "Includes" : "Excludes"} 18% GST. You pay only for active employees.
          </p>
        </div>
      </div>
    </div>
  );
}
