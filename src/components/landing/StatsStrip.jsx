"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { STATS, MODULE_GROUPS } from "./data";
import { Icon } from "./icons";

const MODULES = MODULE_GROUPS.flatMap((g) => g.items);

function CountUp({ value, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) { setN(value); return; }
    const start = performance.now();
    const dur = 1400;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{n}{suffix}
    </span>
  );
}

/** Proof strip: product facts that count up, plus an endless module ticker. */
export default function StatsStrip() {
  return (
    <section aria-label="WorkAxis at a glance" className="bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <p className="text-center text-sm font-semibold text-slate-500">
          One platform for the <span className="text-wa-primary">entire employee lifecycle</span>
        </p>

        <dl className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl bg-slate-200/70 border border-slate-200/70">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white px-4 py-6 text-center">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-3xl sm:text-4xl font-extrabold text-wa-ink">
                <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </dd>
              <dd className="mt-1 text-sm text-slate-500">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="group relative overflow-hidden pb-10 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex w-max animate-marquee-slow group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {[...MODULES, ...MODULES].map((m, i) => (
            <li key={i} aria-hidden={i >= MODULES.length} className="mx-2 flex items-center gap-2 rounded-full border border-slate-200 bg-wa-mist px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap">
              <Icon name={m.icon} className="h-4 w-4 text-wa-primary" />
              {m.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
