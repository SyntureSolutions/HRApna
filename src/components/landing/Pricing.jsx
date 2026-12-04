import Link from "next/link";
import { PRICING_ASSURANCES } from "./data";
import Reveal from "./Reveal";
import PlanCards from "./PlanCards";
import { IconCheck, IconArrowRight } from "./icons";

/** Home-page pricing summary; the full feature comparison lives on /pricing. */
export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 bg-wa-mist py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Pricing</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-wa-ink">Simple plans that grow with your team</h2>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {PRICING_ASSURANCES.map((a) => (
              <li key={a} className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
                <IconCheck className="h-4 w-4 text-emerald-500" strokeWidth={2.5} /> {a}
              </li>
            ))}
          </ul>
        </Reveal>

        <PlanCards className="mt-12" />

        <Reveal className="mt-10 flex justify-center">
          <Link
            href="/pricing#compare"
            className="group inline-flex items-center gap-3 h-12 pl-6 pr-3 rounded-xl border-2 border-wa-primary bg-white text-wa-primary font-semibold hover:bg-wa-primary hover:text-white transition-colors"
          >
            Compare plans
            <span className="h-7 w-7 rounded-full border-2 border-current inline-flex items-center justify-center transition-transform group-hover:translate-x-0.5">
              <IconArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
