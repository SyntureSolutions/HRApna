import Link from "next/link";
import MarketingShell from "@/components/landing/MarketingShell";
import Reveal from "@/components/landing/Reveal";
import DemoButton from "@/components/landing/DemoButton";
import CtaBanner from "@/components/landing/CtaBanner";
import { MODULE_GROUPS } from "@/components/landing/data";
import { moduleHref } from "@/components/landing/modules";
import { Icon, IconArrowRight, IconChevronRight } from "@/components/landing/icons";

export const metadata = {
  title: "HR Software Modules | WorkAxis HRMS",
  description: "Explore every WorkAxis module: Core HR, payroll and statutory compliance, attendance, leave, shifts, performance and more.",
  alternates: { canonical: "/hr-software" },
};

export default function HrSoftwarePage() {
  const total = MODULE_GROUPS.reduce((n, g) => n + g.items.length, 0);

  return (
    <MarketingShell>
      <section id="hero" className="relative overflow-hidden bg-wa-deep text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,#3b0d7a_0%,transparent_55%),radial-gradient(90%_70%_at_100%_100%,#5b17b8_0%,transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pb-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/60">
            <Link href="/" className="hover:text-white">Home</Link>
            <IconChevronRight className="h-3.5 w-3.5" />
            <span className="text-white/90">HR Software</span>
          </nav>
          <div className="mt-10 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
            <Reveal className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-accent">1 platform · {total} modules</p>
              <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.1]">HR software for the entire employee lifecycle</h1>
              <p className="mt-5 text-base sm:text-lg text-white/75 max-w-2xl">From hiring and onboarding to payroll, attendance and exit, every WorkAxis module shares the same employee data, so nothing is entered twice.</p>
              <DemoButton source="hr-software-hero" className="group mt-8 h-12 px-6 rounded-lg bg-white text-wa-deep font-semibold inline-flex items-center gap-2 shadow-xl hover:bg-wa-soft transition-colors">
                Book a Free Demo <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </DemoButton>
            </Reveal>
            <Reveal delay={0.15} className="hidden lg:block">
              <img src="/images/illustrations/module-hub.svg" alt="WorkAxis modules connected around one platform" width={520} height={520} className="mx-auto w-full max-w-[26rem] h-auto" />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-wa-mist py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          {MODULE_GROUPS.map((group) => (
            <div key={group.title}>
              <Reveal>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-wa-ink">{group.title}</h2>
              </Reveal>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((m, i) => (
                  <Reveal key={m.key} delay={(i % 3) * 0.07}>
                    <Link href={moduleHref(m.key)} className="group flex h-full items-start gap-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-wa-primary/25">
                      <span className="h-12 w-12 shrink-0 rounded-xl bg-wa-soft text-wa-primary flex items-center justify-center transition-colors group-hover:bg-wa-primary group-hover:text-white">
                        <Icon name={m.icon} className="h-6 w-6" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-lg font-bold text-wa-ink group-hover:text-wa-primary">{m.name}</span>
                        <span className="mt-1 block text-sm text-slate-600">{m.desc}</span>
                        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-wa-primary">
                          Learn more <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="pt-16 sm:pt-24 bg-white">
        <CtaBanner />
      </div>
    </MarketingShell>
  );
}
