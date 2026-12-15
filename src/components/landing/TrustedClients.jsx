"use client";

import { motion } from "framer-motion";
import { CLIENTS } from "./data";
import { IconBuilding } from "./icons";

/** Highlighted client showcase displaying each client logo along with its name in exact sequence. */
export default function TrustedClients() {
  return (
    <section
      aria-label="Clients using HR Apna"
      className="relative overflow-hidden bg-gradient-to-b from-[#EFE3FF] via-wa-mist to-white border-b border-slate-100"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[46rem] -translate-x-1/2 rounded-full bg-wa-primary/15 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-11 sm:py-14">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 rounded-full border border-wa-primary/25 bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-wa-primary shadow-sm">
            <span className="h-2 w-2 rounded-full bg-wa-primary animate-pulse motion-reduce:animate-none" />
            Our Clients
          </span>
          <h2 className="mt-4 text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-wa-ink">
            Powering HR &amp; payroll for{" "}
            <span className="bg-gradient-to-r from-wa-primary to-wa-violet bg-clip-text text-transparent">
              growing businesses
            </span>
          </h2>
        </div>

        {/* Uniform 5x2 desktop grid aligns every logo box and name label cleanly in exact sequence */}
        <ol className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {CLIENTS.map((client, i) => (
            <motion.li
              key={client.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border border-wa-primary/20 bg-white px-4 pt-4 pb-3.5 shadow-[0_10px_28px_-14px_rgba(127,0,255,0.28)] transition-all duration-200 hover:-translate-y-1 hover:border-wa-primary hover:shadow-[0_18px_36px_-14px_rgba(127,0,255,0.4)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-wa-accent via-wa-primary to-wa-violet"
              />

              <div className="flex h-20 w-full items-center justify-center px-2">
                {client.logo ? (
                  <img
                    src={client.logo}
                    alt={`${client.name} logo`}
                    loading="lazy"
                    decoding="async"
                    className={`${client.tall ? "max-h-20" : "max-h-11"} max-w-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]`}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-wa-soft text-wa-primary ring-1 ring-wa-primary/15"
                  >
                    <IconBuilding className="h-5 w-5" />
                  </span>
                )}
              </div>

              <span className="mt-2.5 w-full border-t border-slate-100 pt-2.5 text-center text-sm font-bold tracking-tight text-wa-deep whitespace-nowrap truncate">
                {client.name}
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
