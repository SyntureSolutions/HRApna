"use client";

import Link from "next/link";
import Image from "next/image";
import { openDemo } from "./events";
import Reveal from "./Reveal";
import { IconArrowRight } from "./icons";

export default function CtaBanner() {
  return (
    <section id="final-cta" className="bg-white pb-16 sm:pb-24 px-4 sm:px-6">
      <Reveal className="relative max-w-7xl mx-auto overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#1A0033,#4c1395,#7F00FF,#2B0B57)] bg-[length:300%_300%] animate-wa-gradient motion-reduce:animate-none px-6 py-14 sm:px-12 sm:py-16 text-white">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]" />
        <div aria-hidden="true" className="absolute -left-16 -bottom-24 h-64 w-64 rounded-full bg-wa-accent/30 blur-3xl" />
        <div className="relative grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
          <div className="text-center lg:text-left max-w-2xl mx-auto lg:mx-0">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-tight">Close next month's payroll without the spreadsheet</h2>
            <p className="mt-4 text-base sm:text-lg text-white/80">Get a walkthrough built around your policies, or start exploring WorkAxis on your own today.</p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button type="button" onClick={() => openDemo("final-cta")} className="group w-full sm:w-auto h-12 px-7 rounded-lg bg-white text-wa-deep font-semibold inline-flex items-center justify-center gap-2 shadow-xl hover:bg-wa-soft transition-colors">
                Book a Free Demo <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <Link href="/auth/register" className="w-full sm:w-auto h-12 px-7 rounded-lg border border-white/40 font-semibold inline-flex items-center justify-center hover:bg-white/10 transition-colors">
                Start free trial
              </Link>
            </div>
          </div>
          <div className="hidden lg:block relative w-full max-w-[30rem] justify-self-end aspect-[16/9] overflow-hidden rounded-2xl ring-4 ring-white/15 shadow-2xl rotate-[1.5deg]">
            <Image
              src="/images/site/office-illustration.jpg"
              alt="Illustration of a friendly team working together in an office"
              fill
              sizes="480px"
              className="object-cover"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
