import MarketingShell from "@/components/landing/MarketingShell";
import Hero from "@/components/landing/Hero";
import TrustedClients from "@/components/landing/TrustedClients";
import StatsStrip from "@/components/landing/StatsStrip";
import ModuleShowcase from "@/components/landing/ModuleShowcase";
// import SelfService from "@/components/landing/SelfService"; // hidden for now; restore with the line in the page below
import ValueGrid from "@/components/landing/ValueGrid";
import AudienceTabs from "@/components/landing/AudienceTabs";
import Scenarios from "@/components/landing/Scenarios";
import VideoTour from "@/components/landing/VideoTour";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import CtaBanner from "@/components/landing/CtaBanner";
import { FAQS } from "@/components/landing/data";

export const metadata = {
  title: "HR Apna | HR, Attendance & Payroll Software for Indian Businesses",
  description:
    "HR Apna brings attendance, leave, payroll, PF/ESIC/PT/TDS compliance and employee self-service into one HR platform. Book a free demo.",
  alternates: { canonical: "/" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function LandingPage() {
  return (
    <MarketingShell>
      <Hero />
      <TrustedClients />
      <StatsStrip />
      <ModuleShowcase />
      {/* <SelfService /> */}
      <ValueGrid />
      <AudienceTabs />
      <Scenarios />
      <VideoTour />
      <Pricing />
      <FAQ />
      <CtaBanner />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </MarketingShell>
  );
}
