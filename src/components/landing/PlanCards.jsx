"use client";

import Link from "next/link";
import { PLANS } from "./data";
import { openDemo } from "./events";
import Reveal from "./Reveal";
import { IconCheck, IconArrowRight } from "./icons";

/** The three plan cards, shared by the home-page pricing section and /pricing. */
export default function PlanCards({ className = "" }) {
  return (
    <div className={`grid gap-6 lg:grid-cols-3 items-stretch max-w-6xl mx-auto ${className}`}>
      {PLANS.map((p, i) => {
        const dark = p.key === "custom";
        return (
          <Reveal key={p.key} delay={i * 0.08} className="h-full">
            <div
              className={`relative h-full flex flex-col rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 ${
                dark
                  ? "bg-gradient-to-br from-wa-deep via-wa-night to-wa-violet text-white shadow-xl"
                  : p.popular
                    ? "bg-white ring-2 ring-wa-primary shadow-[0_30px_60px_-30px_rgba(127,0,255,0.45)]"
                    : "bg-white ring-1 ring-slate-200 hover:shadow-lg"
              }`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-wa-primary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">Most popular</span>
              )}
              <h3 className={`text-lg font-bold ${dark ? "text-white" : "text-wa-ink"}`}>{p.name}</h3>
              <p className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-500"}`}>{p.tagline}</p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className={`text-4xl font-extrabold tracking-tight ${dark ? "text-white" : "text-wa-ink"}`}>{p.price}</span>
                <span className={`text-sm ${dark ? "text-white/70" : "text-slate-500"}`}>{p.unit}</span>
              </div>

              {p.cta.href ? (
                <Link href={p.cta.href} className={`mt-6 h-11 rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${p.popular ? "bg-wa-primary hover:bg-wa-violet text-white" : "bg-wa-soft hover:bg-wa-accent/30 text-wa-primary"}`}>
                  {p.cta.label} <IconArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button type="button" onClick={() => openDemo(p.cta.demo)} className="mt-6 h-11 rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold bg-white text-wa-deep hover:bg-wa-soft transition-colors">
                  {p.cta.label} <IconArrowRight className="h-4 w-4" />
                </button>
              )}

              <div className={`mt-6 pt-6 border-t ${dark ? "border-white/15" : "border-slate-100"}`}>
                {p.lead && <p className={`mb-3 text-sm font-semibold ${dark ? "text-white" : "text-wa-ink"}`}>{p.lead}</p>}
                <ul className="space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2.5 text-sm ${dark ? "text-white/85" : "text-slate-600"}`}>
                      <IconCheck className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-wa-accent" : "text-wa-primary"}`} strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
