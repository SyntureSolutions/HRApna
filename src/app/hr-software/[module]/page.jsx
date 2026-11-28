import { notFound } from "next/navigation";
import MarketingShell from "@/components/landing/MarketingShell";
import ModulePage from "@/components/landing/ModulePage";
import { MODULE_PAGES, getModuleBySlug } from "@/components/landing/modules";

export const dynamicParams = false;

export function generateStaticParams() {
  return MODULE_PAGES.map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }) {
  const m = getModuleBySlug((await params).module);
  if (!m) return {};
  return {
    title: `${m.name} Software | WorkAxis HRMS`,
    description: m.intro,
    alternates: { canonical: `/hr-software/${m.slug}` },
  };
}

export default async function ModuleRoute({ params }) {
  const m = getModuleBySlug((await params).module);
  if (!m) notFound();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: m.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <MarketingShell>
      <ModulePage m={m} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </MarketingShell>
  );
}
