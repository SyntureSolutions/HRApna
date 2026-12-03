"use client";

import Link from "next/link";
import Image from "next/image";
import { MODULE_GROUPS, AUDIENCES, YOUTUBE_ID } from "./data";
import { moduleHref } from "./modules";
import { openDemo, goTo } from "./events";
import { IconVideo } from "./icons";

const linkCls = "text-sm text-slate-400 hover:text-white transition-colors text-left";

function Col({ title, children }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

export default function Footer() {
  const coreModules = MODULE_GROUPS.flatMap((g) => g.items).slice(0, 10);

  return (
    <footer className="bg-[#0d0420] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2.7fr]">
          <div>
            <Image src="/images/workaxis_nav_brand_white.png" alt="WorkAxis" width={156} height={40} className="h-9 w-auto" />
            <p className="mt-4 max-w-xs text-sm text-slate-400 leading-relaxed">
              HR, attendance and payroll software for Indian businesses. A product by Synture Solutions.
            </p>
            <button type="button" onClick={() => openDemo("footer")} className="mt-6 h-11 px-5 rounded-lg bg-wa-primary hover:bg-wa-violet text-white text-sm font-semibold transition-colors">
              Book a Demo
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            <Col title="Product">
              {coreModules.map((m) => (
                <li key={m.key}>
                  <Link href={moduleHref(m.key)} className={linkCls}>{m.name}</Link>
                </li>
              ))}
              <li><Link href="/hr-software" className="text-sm font-semibold text-wa-accent hover:text-white transition-colors">All modules →</Link></li>
            </Col>
            <Col title="Solutions">
              {AUDIENCES.map((a) => (
                <li key={a.key}>
                  <button type="button" onClick={() => goTo({ section: "solutions", tab: a.key })} className={linkCls}>{a.tab}</button>
                </li>
              ))}
            </Col>
            <Col title="Resources">
              <li><button type="button" onClick={() => goTo({ section: "tour" })} className={linkCls}>Product tour</button></li>
              <li><button type="button" onClick={() => goTo({ section: "faq" })} className={linkCls}>FAQs</button></li>
              <li><button type="button" onClick={() => goTo({ section: "pricing" })} className={linkCls}>Pricing</button></li>
            </Col>
            <Col title="Get started">
              <li><button type="button" onClick={() => openDemo("footer-links")} className={linkCls}>Talk to sales</button></li>
              <li><Link href="/auth/register" className={linkCls}>Start free trial</Link></li>
              <li><Link href="/login" className={linkCls}>Login</Link></li>
            </Col>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
            <p>&copy; {new Date().getFullYear()} Synture Solutions. All rights reserved.</p>
            <Link href="/privacy-policy" className="text-slate-400 hover:text-white transition-colors">
              Privacy Policy
            </Link>
          </div>
          <a href={`https://youtu.be/${YOUTUBE_ID}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <IconVideo className="h-5 w-5" /> Watch WorkAxis on YouTube
          </a>
        </div>
      </div>
    </footer>
  );
}
