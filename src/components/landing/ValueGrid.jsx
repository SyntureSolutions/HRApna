import Image from "next/image";
import { VALUES } from "./data";
import Reveal from "./Reveal";
import { Icon } from "./icons";

/** "Why WorkAxis": six value props in a 3×2 grid. */
export default function ValueGrid() {
  return (
    <section className="relative overflow-hidden bg-wa-deep py-16 sm:py-24 text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,#4c1395_0%,transparent_70%)]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-accent">Why WorkAxis</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight">Everything HR needs, nothing it doesn't</h2>
          <p className="mt-4 text-base sm:text-lg text-white/70">Built for how Indian businesses actually run payroll and manage people.</p>
        </Reveal>

        <Reveal delay={0.1} className="relative mt-12 aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-2xl ring-1 ring-white/10">
          <Image src="/images/site/office-wide.jpg" alt="A busy, modern Indian office with teams at work" fill sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-wa-deep/70 via-transparent to-transparent" />
        </Reveal>

        <div className="mt-6 grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={(i % 3) * 0.07}>
              <div className="group h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.08] hover:border-wa-accent/40">
                <span className="h-12 w-12 rounded-xl bg-gradient-to-br from-wa-primary to-wa-violet text-white flex items-center justify-center shadow-lg shadow-wa-primary/30 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-4deg]">
                  <Icon name={v.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{v.title}</h3>
                <p className="mt-2 text-[15px] text-white/70 leading-relaxed">{v.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
