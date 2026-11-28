import MotionShell from "./MotionShell";
import Header from "./Header";
import Footer from "./Footer";
import DemoModal from "./DemoModal";
import StickyMobileCta from "./StickyMobileCta";

/** Shared frame for every public marketing page: header, footer, demo modal and mobile CTA. */
export default function MarketingShell({ children }) {
  return (
    <MotionShell>
      <div className="wa-marketing min-h-screen bg-white text-wa-ink overflow-x-clip">
        <Header />
        <main>{children}</main>
        <Footer />
        <DemoModal />
        <StickyMobileCta />
      </div>
    </MotionShell>
  );
}
