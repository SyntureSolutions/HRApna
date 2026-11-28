"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { validateLead, EMPLOYEE_COUNT_OPTIONS } from "@/lib/leads/validate";
import { IconCheck, IconArrowRight } from "./icons";

const EMPTY = { email: "", phone: "", employeeCount: "", fullName: "", city: "" };

const inputCls = (hasError) =>
  `w-full h-11 px-3.5 rounded-lg border bg-white text-[15px] text-wa-ink placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-wa-primary/25 ${
    hasError ? "border-rose-400 focus:border-rose-500" : "border-slate-300 focus:border-wa-primary"
  }`;

/**
 * Demo request form (hero card and modal). Posts to /api/leads.
 * Field order follows the hero-form pattern: email, mobile, team size, name, city.
 */
export default function LeadForm({ source = "landing", idPrefix = "lead", onDone }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [serverMessage, setServerMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const set = (field) => (e) => {
    const value = field === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { errors: found } = validateLead(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById(`${idPrefix}-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    setStatus("submitting");
    setServerMessage("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, source, website: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setServerMessage(data.message || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setServerMessage("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  const field = (name, label, input) => (
    <div>
      <label htmlFor={`${idPrefix}-${name}`} className="block text-[13px] font-medium text-slate-700 mb-1">
        {label} <span className="text-rose-500">*</span>
      </label>
      {input}
      {errors[name] && (
        <p id={`${idPrefix}-${name}-error`} className="mt-1 text-xs text-rose-600">
          {errors[name]}
        </p>
      )}
    </div>
  );

  const aria = (name) => ({
    id: `${idPrefix}-${name}`,
    name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${idPrefix}-${name}-error` : undefined,
  });

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "success" ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 text-center"
          role="status"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <IconCheck className="h-7 w-7" strokeWidth={2.5} />
          </div>
          <h3 className="text-lg font-bold text-wa-ink">Thanks, {values.fullName.split(" ")[0]}!</h3>
          <p className="mt-1.5 text-sm text-slate-600">
            We've received your request. Our team will contact you at <strong className="text-wa-ink">{values.email}</strong> to schedule your demo.
          </p>
          {onDone && (
            <button type="button" onClick={onDone} className="mt-5 text-sm font-semibold text-wa-primary hover:text-wa-violet">
              Close
            </button>
          )}
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={handleSubmit} noValidate className="space-y-3.5" exit={{ opacity: 0 }}>
          {field("email", "Work email", (
            <input type="email" autoComplete="email" placeholder="name@company.com" value={values.email} onChange={set("email")} className={inputCls(errors.email)} {...aria("email")} />
          ))}

          {field("phone", "Mobile number", (
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-sm font-medium text-slate-600">+91</span>
              <input type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" value={values.phone} onChange={set("phone")} className={`${inputCls(errors.phone)} rounded-l-none`} {...aria("phone")} />
            </div>
          ))}

          {field("employeeCount", "No. of employees", (
            <select value={values.employeeCount} onChange={set("employeeCount")} className={`${inputCls(errors.employeeCount)} ${values.employeeCount ? "" : "text-slate-400"}`} {...aria("employeeCount")}>
              <option value="" disabled>Select team size</option>
              {EMPLOYEE_COUNT_OPTIONS.map((o) => (
                <option key={o} value={o} className="text-wa-ink">{o}</option>
              ))}
            </select>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {field("fullName", "Full name", (
              <input type="text" autoComplete="name" placeholder="Your name" value={values.fullName} onChange={set("fullName")} className={inputCls(errors.fullName)} {...aria("fullName")} />
            ))}
            {field("city", "City", (
              <input type="text" autoComplete="address-level2" placeholder="e.g. Pune" value={values.city} onChange={set("city")} className={inputCls(errors.city)} {...aria("city")} />
            ))}
          </div>

          {/* Honeypot: hidden from people, tempting to bots */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </label>
          </div>

          {status === "error" && serverMessage && (
            <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-700" role="alert">
              {serverMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="group w-full h-12 rounded-lg bg-wa-primary hover:bg-wa-violet disabled:opacity-70 text-white font-semibold text-[15px] shadow-lg shadow-wa-primary/25 transition-colors inline-flex items-center justify-center gap-2"
          >
            {status === "submitting" ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Sending…
              </>
            ) : (
              <>
                Book a Free Demo
                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>

          <p className="text-[12px] leading-relaxed text-slate-500 text-center">
            We'll only use these details to contact you about WorkAxis. Prefer to explore on your own?{" "}
            <Link href="/auth/register" className="font-semibold text-wa-primary hover:text-wa-violet">
              Start a free trial
            </Link>
          </p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
