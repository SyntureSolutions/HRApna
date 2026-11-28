import Link from "next/link";
import { MODULE_GROUPS } from "./data";
import ModuleMock from "./ModuleMock";
import { getModuleByKey, moduleHref, hasModuleMock } from "./modules";
import Reveal from "./Reveal";
import DemoButton from "./DemoButton";
import FAQ from "./FAQ";
import CtaBanner from "./CtaBanner";
import { Icon, IconArrowRight, IconCheck, IconChevronRight } from "./icons";

const GROUP_OF = Object.fromEntries(MODULE_GROUPS.flatMap((g) => g.items.map((m) => [m.key, g.title])));

function HeroVisual({ m }) {
  if (hasModuleMock(m.key)) {
    return (
      <div className="relative">
        <div aria-hidden="true" className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-wa-accent/40 to-wa-primary/10 blur-xl" />
        <div className="relative sm:h-[22rem]" role="img" aria-label={`${m.name} screen in WorkAxis`}>
          <ModuleMock moduleKey={m.key} />
        </div>
      </div>
    );
  }
  // No dedicated mock: a product-style card listing the module's capabilities
  return (
    <div className="relative">
      <div aria-hidden="true" className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-wa-accent/40 to-wa-primary/10 blur-xl" />
      <div className="relative rounded-2xl bg-white p-6 shadow-2xl text-wa-ink">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <span className="h-11 w-11 rounded-xl bg-wa-primary text-white flex items-center justify-center">
            <Icon name={m.icon} className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-400">WorkAxis</p>
            <p className="font-bold">{m.name}</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2.5">
          {m.features.slice(0, 5).map((f) => (
            <li key={f.title} className="flex items-center gap-3 rounded-lg bg-wa-mist px-3 py-2.5">
              <Icon name={f.icon} className="h-5 w-5 shrink-0 text-wa-primary" />
              <span className="flex-1 text-sm font-medium">{f.title}</span>
              <IconCheck className="h-4 w-4 text-emerald-500" strokeWidth={2.5} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Full page for one HR module: hero, features, how it works, related modules, FAQs, CTA. */
export default function ModulePage({ m }) {
  const related = m.related.map(getModuleByKey).filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section id="hero" className="relative overflow-hidden bg-wa-deep text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,#3b0d7a_0%,transparent_55%),radial-gradient(90%_70%_at_100%_100%,#5b17b8_0%,transparent_60%)]" />
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pb-16 lg:pb-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/60">
            <Link href="/" className="hover:text-white">Home</Link>
            <IconChevronRight className="h-3.5 w-3.5" />
            <Link href="/hr-software" className="hover:text-white">HR Software</Link>
            <IconChevronRight className="h-3.5 w-3.5" />
            <span className="text-white/90">{m.name}</span>
          </nav>

          <div className="mt-8 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-wa-accent">
                <Icon name={m.icon} className="h-4 w-4" />
                {GROUP_OF[m.key]} · {m.name}
              </p>
              <h1 className="mt-5 text-[32px] leading-[1.15] sm:text-5xl font-bold tracking-tight">{m.headline}</h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg text-white/75 leading-relaxed">{m.intro}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {m.highlights.map((h) => (
                  <li key={h} className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-white/85">
                    <IconCheck className="h-3.5 w-3.5 text-wa-accent" strokeWidth={3} /> {h}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <DemoButton source={`module-page-${m.key}`} className="group h-12 px-6 rounded-lg bg-white text-wa-deep font-semibold inline-flex items-center justify-center gap-2 shadow-xl hover:bg-wa-soft transition-colors">
                  Book a Free Demo <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </DemoButton>
                <Link href="/auth/register" className="h-12 px-6 rounded-lg border border-white/30 font-semibold inline-flex items-center justify-center hover:bg-white/10 transition-colors">
                  Start free trial
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <HeroVisual m={m} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Features</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-wa-ink">Everything you need for {m.name.toLowerCase()}</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {m.features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.07}>
                <div className="group h-full rounded-2xl bg-wa-mist ring-1 ring-slate-200/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_50px_-28px_rgba(26,0,51,0.4)] hover:ring-wa-primary/20">
                  <span className="h-12 w-12 rounded-xl bg-white text-wa-primary ring-1 ring-slate-200 flex items-center justify-center transition-colors group-hover:bg-wa-primary group-hover:text-white group-hover:ring-wa-primary">
                    <Icon name={f.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-wa-ink">{f.title}</h3>
                  <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden bg-wa-deep py-16 sm:py-24 text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,#4c1395_0%,transparent_70%)]" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-accent">How it works</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Three steps, start to finish</h2>
          </Reveal>
          <div className="relative mt-14">
          <div aria-hidden="true" className="hidden md:block absolute top-7 left-[16.6%] right-[16.6%] h-px bg-gradient-to-r from-wa-accent/0 via-wa-accent/60 to-wa-accent/0" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-6">
            {m.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.12} className="relative text-center">
                <span className="relative mx-auto h-14 w-14 rounded-full bg-gradient-to-br from-wa-primary to-wa-violet text-xl font-extrabold flex items-center justify-center shadow-lg shadow-wa-primary/40 ring-4 ring-wa-deep">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] text-white/70 max-w-xs mx-auto">{s.desc}</p>
              </Reveal>
            ))}
          </ol>
          </div>
        </div>
      </section>

      {/* Related modules */}
      <section className="bg-wa-mist py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Works better together</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-wa-ink">Connected modules</h2>
            </div>
            <Link href="/hr-software" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-wa-primary hover:text-wa-violet">
              View all modules <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {related.map((r, i) => (
              <Reveal key={r.key} delay={i * 0.07}>
                <Link href={moduleHref(r.key)} className="group flex h-full flex-col rounded-2xl bg-white p-6 ring-1 ring-slate-200/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-wa-primary/25">
                  <span className="h-11 w-11 rounded-xl bg-wa-soft text-wa-primary flex items-center justify-center">
                    <Icon name={r.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-wa-ink group-hover:text-wa-primary">{r.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-slate-600">{r.headline}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-wa-primary">
                    Learn more <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <FAQ items={m.faqs} title={`${m.name}: common questions`} />
      <CtaBanner />
    </>
  );
}
