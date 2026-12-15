import Link from "next/link";
import MarketingShell from "@/components/landing/MarketingShell";
import Reveal from "@/components/landing/Reveal";
import PlanCards from "@/components/landing/PlanCards";
import CompareTable from "@/components/landing/CompareTable";
import PriceEstimator from "@/components/landing/PriceEstimator";
import FAQ from "@/components/landing/FAQ";
import CtaBanner from "@/components/landing/CtaBanner";
import { PRICING_ASSURANCES, PRICING_FAQS } from "@/components/landing/data";
import { IconCheck, IconChevronRight } from "@/components/landing/icons";

export const metadata = {
  title: "Pricing | HR Apna HR & Payroll Software",
  description: "HR Apna plans start at ₹50 per employee per month. Compare Basic, Professional and Enterprise feature by feature, with no setup fee.",
  alternates: { canonical: "/pricing" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PRICING_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function PricingPage() {
  return (
    <MarketingShell>
      <section id="hero" className="relative overflow-hidden bg-wa-deep text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,#3b0d7a_0%,transparent_55%),radial-gradient(90%_70%_at_100%_100%,#5b17b8_0%,transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-40 sm:pb-44">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/60">
            <Link href="/" className="hover:text-white">Home</Link>
            <IconChevronRight className="h-3.5 w-3.5" />
            <span className="text-white/90">Pricing</span>
          </nav>
          <Reveal className="mt-10 max-w-3xl mx-auto text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-accent">Pricing</p>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.1]">Simple plans that grow with your team</h1>
            <p className="mt-5 text-base sm:text-lg text-white/75">Start with payroll, add attendance and leave when you need them, and move to Enterprise for advanced workflows.</p>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2">
              {PRICING_ASSURANCES.map((a) => (
                <li key={a} className="flex items-center gap-1.5 text-sm font-medium text-white/85">
                  <IconCheck className="h-4 w-4 text-wa-accent" strokeWidth={2.5} /> {a}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="estimate" className="relative scroll-mt-16 bg-wa-mist">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-28 sm:-mt-32">
          <PriceEstimator />
        </div>
      </section>

      <section id="plans" className="scroll-mt-16 bg-wa-mist pt-10 sm:pt-12 pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Plans</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-wa-ink">What each plan includes</h2>
          </Reveal>
          <PlanCards className="mt-12" />
        </div>
      </section>

      <section id="compare" className="scroll-mt-16 bg-white py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-primary">Compare plans</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-wa-ink">Every feature, plan by plan</h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600">See exactly what each plan includes before you decide.</p>
          </Reveal>
          <div className="mt-10">
            <CompareTable />
          </div>
        </div>
      </section>

      <FAQ items={PRICING_FAQS} title="Pricing questions" />

      <div className="pt-16 sm:pt-24 bg-white">
        <CtaBanner />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </MarketingShell>
  );
}
