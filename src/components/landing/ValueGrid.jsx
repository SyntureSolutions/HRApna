import Image from "next/image";
import { VALUES } from "./data";
import Reveal from "./Reveal";
import { Icon, IconCheck } from "./icons";

/**
 * Cut-out photo shown beside the phone. Set `src` once the PNG (transparent background) is in
 * public/images/site/; while it is null the phone is centred on its own.
 */
const PERSON = { src: "/img/hr-apna-mascot.webp", alt: "Smiling HR Apna mascot pointing at the app on a phone", width: 808, height: 1206 };

const TEAM = [
  { name: "Rahul Mehta", role: "Sales · Pune", status: "Present", tone: "bg-emerald-100 text-emerald-700" },
  { name: "Ananya Kulkarni", role: "Finance · Mumbai", status: "WFH", tone: "bg-sky-100 text-sky-700" },
  { name: "Imran Shaikh", role: "Ops · Nashik", status: "On field", tone: "bg-amber-100 text-amber-700" },
];

function Initials({ name, className = "" }) {
  const text = name.split(" ").map((w) => w[0]).join("");
  return <span className={`shrink-0 rounded-full bg-wa-soft text-wa-primary font-bold flex items-center justify-center ${className}`}>{text}</span>;
}

/** Phone mock of the HR Apna app with one request "lifted" out of the list, pointing at the action. */
function PhoneScene({ slotAfter = 0, cardClass = "top-[7.4rem] -translate-x-[58%]" }) {
  const slot = <li key="slot" className="h-[8.6rem] rounded-xl border border-dashed border-slate-200 bg-slate-50" />;
  const rows = TEAM.map((t) => (
    <li key={t.name} className="rounded-xl border border-slate-100 p-2.5">
      <div className="flex items-center gap-2">
        <Initials name={t.name} className="h-7 w-7 text-[10px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10.5px] font-bold text-wa-ink">{t.name}</p>
          <p className="text-[9px] text-slate-500">{t.role}</p>
        </div>
        <span className={`rounded-full px-1.5 py-0.5 text-[8.5px] font-bold ${t.tone}`}>{t.status}</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5 text-[9px] font-semibold">
        <span className="rounded-md bg-wa-primary/90 py-1 text-center text-white">Profile</span>
        <span className="rounded-md border border-wa-primary/40 py-1 text-center text-wa-primary">Attendance</span>
      </div>
    </li>
  ));
  rows.splice(slotAfter, 0, slot);

  return (
    <div className="relative w-[17rem]" aria-hidden="true">
      <div className="relative z-10 rounded-[2.4rem] bg-[#120025] p-2.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/15">
        <div className="relative overflow-hidden rounded-[1.9rem] bg-white">
          <div className="mx-auto mt-2 h-1.5 w-16 rounded-full bg-slate-200" />
          <div className="px-3.5 pt-3 pb-4">
            <div className="flex items-center gap-2">
              <Image src="/brand/hrapna-icon.png" alt="" width={24} height={24} className="h-6 w-6" />
              <div className="flex-1 flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] text-slate-500">
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                Search employees
              </div>
            </div>
            <div className="mt-2.5 flex gap-1.5 text-[9px] font-semibold">
              <span className="rounded-md bg-wa-primary px-2 py-1 text-white">Today</span>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">Requests · 4</span>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">Team</span>
            </div>

            {/* The lifted card's empty slot sits among the rows */}
            <ul className="mt-3 space-y-2">{rows}</ul>
          </div>
        </div>
      </div>

      {/* Lifted request card */}
      <div className={`absolute z-30 left-1/2 w-[19.5rem] ${cardClass}`}>
        <div className="animate-wa-float motion-reduce:animate-none rounded-2xl border-2 border-dashed border-wa-accent/80 bg-white p-3.5 shadow-[0_30px_60px_-20px_rgba(127,0,255,0.55)]">
          <div className="flex items-start gap-3">
            <Initials name="Priya Sharma" className="h-11 w-11 text-sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-wa-ink">Priya Sharma</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="rounded bg-wa-primary px-1.5 py-0.5 text-[10px] font-bold text-white">Leave</span>
                <span className="text-[11px] text-slate-500">2 days · Casual</span>
              </div>
              <div className="mt-2 h-1.5 w-28 rounded-full bg-slate-100" />
              <div className="mt-1.5 h-1.5 w-20 rounded-full bg-wa-soft" />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold">
            <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-wa-primary py-2 text-white">
              <IconCheck className="h-3.5 w-3.5" strokeWidth={3} /> Approve
            </span>
            <span className="inline-flex items-center justify-center rounded-lg border border-wa-primary/40 py-2 text-wa-primary">View balance</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** "Why HR Apna": person + phone scene on the left, heading and outlined value tiles on the right. */
export default function ValueGrid() {
  return (
    <section className="relative overflow-hidden bg-wa-deep py-14 sm:py-16 text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_60%_at_25%_55%,#4c1395_0%,transparent_70%)]" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 items-center">
        {/* The mascot is cut at the waist and the phone runs past the scene; a bottom fade hides both cuts. */}
        <Reveal className="order-2 lg:order-1">
          {/* Fixed-size composition so the hand, finger and card stay lined up; zoomed to fit narrower columns. */}
          <div className="mx-auto w-[592px] max-sm:[zoom:0.52] sm:[zoom:0.85] lg:[zoom:0.7] xl:[zoom:0.82] [mask-image:linear-gradient(to_bottom,black_78%,transparent)]">
            <div className="relative h-[36rem]">
              {PERSON.src && (
                <Image
                  src={PERSON.src}
                  alt={PERSON.alt}
                  width={PERSON.width}
                  height={PERSON.height}
                  sizes="340px"
                  className="pointer-events-none absolute bottom-0 left-0 z-20 h-[92%] w-auto drop-shadow-[0_25px_35px_rgba(0,0,0,0.45)]"
                />
              )}
              <div className={`absolute -bottom-16 ${PERSON.src ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
                {PERSON.src ? <PhoneScene slotAfter={1} cardClass="top-[14rem] -translate-x-[72%]" /> : <PhoneScene />}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-wa-accent">Why HR Apna</p>
            <h2 className="mt-3 text-3xl sm:text-4xl xl:text-[40px] font-extrabold leading-[1.15] tracking-tight">
              Everything HR needs.<br />
              <span className="bg-gradient-to-r from-wa-accent via-[#9d8bff] to-[#4cc9f0] bg-clip-text text-transparent">Nothing it doesn&apos;t.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] sm:text-base text-white/70 leading-relaxed">Built for how Indian businesses actually run payroll and manage people.</p>
          </Reveal>

          <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={(i % 3) * 0.07} className="h-full">
                <div className="group h-full rounded-xl border border-wa-accent/35 bg-white/[0.03] px-3 py-4 sm:py-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-wa-accent hover:bg-white/[0.07] hover:shadow-[0_20px_40px_-20px_rgba(184,117,255,0.5)]">
                  <Icon name={v.icon} className="mx-auto h-8 w-8 text-wa-accent transition-transform duration-300 group-hover:scale-110" strokeWidth={1.5} />
                  <h3 className="mt-3 text-sm sm:text-[15px] font-semibold leading-snug">{v.title}</h3>
                  <p className="mt-1.5 text-xs text-white/60 leading-relaxed">{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
