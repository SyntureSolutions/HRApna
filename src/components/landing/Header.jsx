"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "@/context/SessionContext";
import { ANNOUNCEMENTS, MODULE_GROUPS, AUDIENCES, SOLUTION_GROUPS, RESOURCE_LINKS, YOUTUBE_ID } from "./data";
import { moduleHref } from "./modules";
import { openDemo, goTo } from "./events";
import { Icon, IconChevronDown, IconChevronLeft, IconChevronRight, IconMenu, IconClose, IconArrowRight, IconMegaphone, IconPlay, IconDashboard } from "./icons";

const NAV = [
  { key: "products", label: "HR Software" },
  { key: "solutions", label: "Solutions" },
  { key: "pricing", label: "Pricing", target: { href: "/pricing" } },
  { key: "resources", label: "Resources" },
];

const AUDIENCE_BY_KEY = Object.fromEntries(AUDIENCES.map((a) => [a.key, a]));

function usePortalHref(user) {
  return useMemo(() => {
    if (!user) return "/login";
    const role = user.role?.toLowerCase();
    if (role === "employee") return "/attendance";
    if (role === "supervisor" || role === "attendance_only") return "/payroll/attendance";
    if (user.isSales) return "/sales-dashboard/accounts";
    return "/payroll/employees";
  }, [user]);
}

/* ── Announcement bar ──────────────────────────────────────── */
function AnnouncementBar() {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % ANNOUNCEMENTS.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  const item = ANNOUNCEMENTS[idx];
  return (
    <div
      className="bg-wa-deep text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto h-9 px-4 sm:px-6 flex items-center justify-center overflow-hidden" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.button
            key={idx}
            type="button"
            onClick={() => (item.href ? router.push(item.href) : goTo(item.target))}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="group flex items-center gap-2 text-[13px] min-w-0"
          >
            <IconMegaphone className="h-4 w-4 text-wa-accent shrink-0" />
            <span className="hidden sm:inline rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-wa-accent">{item.label}</span>
            <span className="truncate text-white/85">{item.text}</span>
            <span className="hidden sm:inline-flex items-center gap-1 font-semibold text-white group-hover:text-wa-accent transition-colors">
              {item.cta} <IconArrowRight className="h-3.5 w-3.5" />
            </span>
          </motion.button>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── Desktop mega-menu panels ──────────────────────────────── */
function ProductsPanel({ onPick, onClose }) {
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_17rem] gap-x-6 gap-y-4 p-6">
      {MODULE_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-2 mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">{group.title}</p>
          <ul className="space-y-0.5">
            {group.items.map((m) => (
              <li key={m.key}>
                <Link href={moduleHref(m.key)} onClick={onClose} className="group w-full flex items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-wa-soft transition-colors">
                  <span className="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-wa-soft text-wa-primary flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition">
                    <Icon name={m.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-wa-ink group-hover:text-wa-primary">{m.name}</span>
                    <span className="block text-xs text-slate-500">{m.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <button type="button" onClick={() => onPick({ section: "tour" })} className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-wa-deep via-wa-night to-wa-violet p-5 text-left text-white">
        <div className="relative aspect-video overflow-hidden rounded-lg ring-1 ring-white/15">
          <img src={`https://i.ytimg.com/vi/${YOUTUBE_ID}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="h-11 w-11 rounded-full bg-white text-wa-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <IconPlay className="h-4 w-4 ml-0.5" />
            </span>
          </span>
        </div>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-wa-accent">Product tour</p>
        <p className="mt-1 font-semibold leading-snug">Watch the complete HR Apna walkthrough</p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white/90 group-hover:text-white">
          Watch now <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </button>

      <div className="col-span-4 -mx-6 -mb-6 mt-1 flex items-center justify-between rounded-b-2xl border-t border-slate-100 bg-wa-mist px-8 py-3.5">
        <p className="text-sm text-slate-600">One platform for the entire employee lifecycle.</p>
        <Link href="/hr-software" onClick={onClose} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-wa-primary hover:text-wa-violet">
          Explore all modules <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

function SolutionsPanel({ onPick }) {
  return (
    <div className="grid grid-cols-[1fr_1fr_16rem] gap-6 p-6">
      {SOLUTION_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-2 mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">{group.title}</p>
          <ul className="space-y-0.5">
            {group.keys.map((k) => {
              const a = AUDIENCE_BY_KEY[k];
              return (
                <li key={k}>
                  <button type="button" onClick={() => onPick({ section: "solutions", tab: k })} className="group w-full flex items-start gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-wa-soft transition-colors">
                    <span className="h-9 w-9 shrink-0 rounded-lg bg-wa-soft text-wa-primary flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition">
                      <Icon name={a.icon} className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-wa-ink group-hover:text-wa-primary">{a.tab}</span>
                      <span className="block text-xs text-slate-500 line-clamp-1">{a.title}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="rounded-xl bg-wa-mist border border-wa-soft p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-wa-primary">Not sure where to start?</p>
        <p className="mt-2 text-sm text-slate-600">Tell us about your team and we'll recommend the right setup.</p>
        <button type="button" onClick={() => openDemo("solutions-menu")} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-wa-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-wa-violet">
          Book a demo <IconArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ResourcesPanel({ onPick }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 p-4 w-[34rem]">
      {RESOURCE_LINKS.map((r) => (
        <button
          key={r.name}
          type="button"
          onClick={() => (r.demo ? openDemo(r.demo) : onPick(r.target))}
          className="group flex items-start gap-3 rounded-lg p-3 text-left hover:bg-wa-soft transition-colors"
        >
          <span className="h-9 w-9 shrink-0 rounded-lg bg-wa-soft text-wa-primary flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition">
            <Icon name={r.icon} className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-wa-ink group-hover:text-wa-primary">{r.name}</span>
            <span className="block text-xs text-slate-500">{r.desc}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

const PANELS = { products: ProductsPanel, solutions: SolutionsPanel, resources: ResourcesPanel };

/* ── Mobile drill-down menu ────────────────────────────────── */
function MobileMenu({ open, onClose, onPick, user, portalHref }) {
  const [panel, setPanel] = useState(null);

  useEffect(() => {
    if (!open) setPanel(null);
  }, [open]);

  const sub = (() => {
    if (panel === "products")
      return [
        { label: "All modules", icon: "sparkle", href: "/hr-software" },
        ...MODULE_GROUPS.flatMap((g) => [{ heading: g.title }, ...g.items.map((m) => ({ label: m.name, icon: m.icon, href: moduleHref(m.key) }))]),
      ];
    if (panel === "solutions")
      return SOLUTION_GROUPS.flatMap((g) => [{ heading: g.title }, ...g.keys.map((k) => ({ label: AUDIENCE_BY_KEY[k].tab, icon: AUDIENCE_BY_KEY[k].icon, target: { section: "solutions", tab: k } }))]);
    if (panel === "resources") return RESOURCE_LINKS.map((r) => ({ label: r.name, icon: r.icon, target: r.target, demo: r.demo }));
    return [];
  })();

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="lg:hidden fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-wa-deep/50" onClick={onClose} />
          <motion.nav
            aria-label="Mobile"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-2xl flex flex-col"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
              {panel ? (
                <button type="button" onClick={() => setPanel(null)} className="inline-flex items-center gap-1 text-sm font-semibold text-wa-ink">
                  <IconChevronLeft className="h-5 w-5" /> Back
                </button>
              ) : (
                <Image src="/brand/hrapna-logo.png" alt="HR Apna" width={1195} height={400} className="h-9 w-auto" />
              )}
              <button type="button" onClick={onClose} aria-label="Close menu" className="h-10 w-10 inline-flex items-center justify-center rounded-full hover:bg-slate-100">
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <AnimatePresence initial={false} mode="popLayout">
                {!panel ? (
                  <motion.ul key="root" initial={{ x: "-30%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "-30%", opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0 overflow-y-auto p-3">
                    {NAV.map((item) => (
                      <li key={item.key}>
                        <button
                          type="button"
                          onClick={() => (item.target ? onPick(item.target) : setPanel(item.key))}
                          className="w-full flex items-center justify-between rounded-lg px-3 py-3.5 text-[15px] font-semibold text-wa-ink hover:bg-wa-soft"
                        >
                          {item.label}
                          {!item.target && <IconChevronRight className="h-5 w-5 text-slate-400" />}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                ) : (
                  <motion.ul key={panel} initial={{ x: "30%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "30%", opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0 overflow-y-auto p-3">
                    {sub.map((row, i) =>
                      row.heading ? (
                        <li key={`h-${i}`} className="px-3 pt-4 pb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">{row.heading}</li>
                      ) : (
                        <li key={row.label}>
                          {row.href ? (
                            <Link href={row.href} onClick={onClose} className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-wa-ink hover:bg-wa-soft">
                              <span className="h-8 w-8 rounded-lg bg-wa-soft text-wa-primary flex items-center justify-center">
                                <Icon name={row.icon} className="h-[18px] w-[18px]" />
                              </span>
                              {row.label}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => (row.demo ? (onClose(), openDemo(row.demo)) : onPick(row.target))}
                              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-wa-ink hover:bg-wa-soft"
                            >
                              <span className="h-8 w-8 rounded-lg bg-wa-soft text-wa-primary flex items-center justify-center">
                                <Icon name={row.icon} className="h-[18px] w-[18px]" />
                              </span>
                              {row.label}
                            </button>
                          )}
                        </li>
                      )
                    )}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            <div className="p-4 border-t border-slate-100 grid gap-2.5">
              {user ? (
                <Link href={portalHref} className="h-11 rounded-lg bg-wa-primary text-white font-semibold inline-flex items-center justify-center gap-2">
                  <IconDashboard className="h-4 w-4" /> Go to dashboard
                </Link>
              ) : (
                <>
                  <button type="button" onClick={() => { onClose(); openDemo("mobile-menu"); }} className="h-11 rounded-lg bg-wa-primary text-white font-semibold">
                    Book a Demo
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link href="/auth/register" className="h-11 rounded-lg border border-wa-primary/30 text-wa-primary font-semibold inline-flex items-center justify-center">Free trial</Link>
                    <Link href="/login" className="h-11 rounded-lg border border-slate-200 text-wa-ink font-semibold inline-flex items-center justify-center">Login</Link>
                  </div>
                </>
              )}
            </div>
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Header ────────────────────────────────────────────────── */
export default function Header() {
  const { user } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const portalHref = usePortalHref(user);
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && (setOpenMenu(null), setMobileOpen(false));
    const onDown = (e) => navRef.current && !navRef.current.contains(e.target) && setOpenMenu(null);
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [mobileOpen]);

  const hoverOpen = (key) => {
    clearTimeout(closeTimer.current);
    setOpenMenu(key);
  };
  const hoverClose = () => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 160);
  };
  const pick = (target) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (target.href) return router.push(target.href);
    // let the menu close before scrolling so the layout is stable
    setTimeout(() => goTo(target), 10);
  };

  const Panel = openMenu ? PANELS[openMenu] : null;

  return (
    <>
      <AnnouncementBar />
      <header className={`sticky top-0 z-50 bg-white/95 backdrop-blur transition-shadow duration-300 ${scrolled ? "shadow-[0_6px_24px_-12px_rgba(26,0,51,0.25)]" : "border-b border-slate-100"}`}>
        <div ref={navRef} className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className={`flex items-center justify-between gap-6 transition-[height] duration-300 ${scrolled ? "h-16" : "h-[72px]"}`}>
            <Link
              href="/"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              aria-label="HR Apna home"
              className="shrink-0"
            >
              <Image src="/brand/hrapna-logo.png" alt="HR Apna" width={1195} height={400} priority className="h-11 w-auto" />
            </Link>

            <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
              {NAV.map((item) =>
                item.target ? (
                  <button key={item.key} type="button" onClick={() => pick(item.target)} className="px-3.5 py-2 rounded-lg text-[15px] font-medium text-slate-700 hover:text-wa-primary transition-colors">
                    {item.label}
                  </button>
                ) : (
                  <div key={item.key} onMouseEnter={() => hoverOpen(item.key)} onMouseLeave={hoverClose}>
                    <button
                      type="button"
                      onClick={() => setOpenMenu((m) => (m === item.key ? null : item.key))}
                      aria-expanded={openMenu === item.key}
                      aria-haspopup="true"
                      className={`flex items-center gap-1 px-3.5 py-2 rounded-lg text-[15px] font-medium transition-colors ${openMenu === item.key ? "text-wa-primary bg-wa-soft" : "text-slate-700 hover:text-wa-primary"}`}
                    >
                      {item.label}
                      <IconChevronDown className={`h-4 w-4 transition-transform duration-200 ${openMenu === item.key ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                )
              )}
            </nav>

            <div className="hidden lg:flex items-center gap-2 shrink-0">
              {user ? (
                <Link href={portalHref} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-wa-primary hover:bg-wa-violet text-white text-sm font-semibold transition-colors">
                  <IconDashboard className="h-4 w-4" /> Go to dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="h-10 px-3.5 inline-flex items-center text-sm font-semibold text-slate-700 hover:text-wa-primary">Login</Link>
                  <Link href="/auth/register" className="h-10 px-4 inline-flex items-center rounded-lg border border-wa-primary/30 text-sm font-semibold text-wa-primary hover:bg-wa-soft transition-colors">Free trial</Link>
                  <button type="button" onClick={() => openDemo("header")} className="h-10 px-4 rounded-lg bg-wa-primary hover:bg-wa-violet text-white text-sm font-semibold shadow-md shadow-wa-primary/25 transition-colors">
                    Book a Demo
                  </button>
                </>
              )}
            </div>

            <div className="flex lg:hidden items-center gap-2">
              {!user && (
                <button type="button" onClick={() => openDemo("header-mobile")} className="h-9 px-3.5 rounded-lg bg-wa-primary text-white text-sm font-semibold">
                  Book Demo
                </button>
              )}
              <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-expanded={mobileOpen} className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-wa-ink hover:bg-slate-100">
                <IconMenu className="h-6 w-6" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {Panel && (
              <motion.div
                key={openMenu}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                onMouseEnter={() => hoverOpen(openMenu)}
                onMouseLeave={hoverClose}
                className={`hidden lg:block absolute top-full pt-2 ${openMenu === "resources" ? "right-40" : "left-4 right-4 sm:left-6 sm:right-6"}`}
              >
                <div className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_24px_60px_-20px_rgba(26,0,51,0.35)]">
                  <Panel onPick={pick} onClose={() => setOpenMenu(null)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} onPick={pick} user={user} portalHref={portalHref} />
    </>
  );
}
