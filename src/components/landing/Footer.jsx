"use client";

import Link from "next/link";
import Image from "next/image";
import { MODULE_GROUPS, AUDIENCES, YOUTUBE_ID, SOCIAL_LINKS } from "./data";
import { moduleHref } from "./modules";
import { openDemo, goTo } from "./events";
import { IconVideo } from "./icons";

const linkCls = "text-sm text-slate-400 hover:text-white transition-colors text-left";

// Brand glyphs (white) on each network's own colour
const SOCIAL_STYLE = {
  facebook: {
    bg: "bg-[#1877F2]",
    glyph: <path fill="currentColor" d="M14 8h2.5V4.5H14c-2.5 0-4 1.6-4 4.1V11H7.5v3.5H10V21h3.5v-6.5h2.6l.4-3.5h-3V8.9c0-.6.3-.9.5-.9Z" />,
  },
  linkedin: {
    bg: "bg-[#0A66C2]",
    glyph: <path fill="currentColor" transform="translate(4.2 4.2) scale(.65)" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />,
  },
  instagram: {
    bg: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5]",
    glyph: (
      <g fill="none" stroke="currentColor" strokeWidth={1.8}>
        <rect x="6" y="6" width="12" height="12" rx="3.5" />
        <circle cx="12" cy="12" r="2.8" />
        <circle cx="15.4" cy="8.6" r=".4" fill="currentColor" />
      </g>
    ),
  },
  youtube: {
    bg: "bg-[#FF0000]",
    glyph: (
      <>
        <rect x="5" y="7.5" width="14" height="9" rx="2.5" fill="currentColor" />
        <path d="M10.6 9.8v4.4l3.8-2.2Z" fill="#FF0000" />
      </>
    ),
  },
};

function SocialLinks() {
  return (
    <ul className="mt-6 flex items-center gap-3" aria-label="HR Apna on social media">
      {SOCIAL_LINKS.map(({ key, name, href }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`HR Apna on ${name}`}
            className={`flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105 ${SOCIAL_STYLE[key].bg}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="h-6 w-6">
              {SOCIAL_STYLE[key].glyph}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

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
            <Image src="/brand/hrapna-logo-white.png" alt="HR Apna" width={1195} height={400} className="h-11 w-auto" />
            <p className="mt-4 max-w-xs text-sm text-slate-400 leading-relaxed">
              HR, attendance and payroll software for Indian businesses. A product by Synture Solutions.
            </p>
            <button type="button" onClick={() => openDemo("footer")} className="mt-6 h-11 px-5 rounded-lg bg-wa-primary hover:bg-wa-violet text-white text-sm font-semibold transition-colors">
              Book a Demo
            </button>
            <SocialLinks />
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
              <li><Link href="/pricing" className={linkCls}>Pricing</Link></li>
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
            <IconVideo className="h-5 w-5" /> Watch HR Apna on YouTube
          </a>
        </div>
      </div>
    </footer>
  );
}
