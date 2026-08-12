"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  User, MapPin, CreditCard, Phone, Upload, CheckCircle,
  Loader2, AlertCircle, ArrowRight, ArrowLeft, Building2, FileText
} from "lucide-react";

const STEPS = [
  { id: 1, label: "Personal Info", icon: User },
  { id: 2, label: "Address & Contact", icon: MapPin },
  { id: 3, label: "Bank & KYC", icon: CreditCard },
  { id: 4, label: "Documents", icon: Upload },
];

function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((step, idx) => (
        <div key={step.id} className="flex items-center gap-2">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            current === step.id
              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
              : current > step.id
              ? "bg-emerald-900/50 text-emerald-400 border border-emerald-700"
              : "bg-white/5 text-slate-500 border border-white/10"
          }`}>
            {current > step.id ? <CheckCircle className="w-3.5 h-3.5" /> : <step.icon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{step.label}</span>
          </div>
          {idx < STEPS.length - 1 && (
            <div className={`w-6 h-px ${current > step.id ? "bg-emerald-600" : "bg-white/10"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm text-slate-400 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass = "w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-2.5 text-sm placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition";

function OnboardingContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [candidateInfo, setCandidateInfo] = useState(null);

  const [form, setForm] = useState({
    // Step 1
    password: "",
    confirmPassword: "",
    // Step 2
    permanentAddress: { street: "", city: "", state: "", zipCode: "" },
    emergencyContact: { name: "", relationship: "", phone: "" },
    // Step 3
    panNumber: "",
    aadharNumber: "",
    bankDetails: { accountNumber: "", bankName: "", ifscCode: "", branch: "" },
    // Step 4 - document URLs (after upload)
    documents: {
      photograph: { url: "", cloudinaryId: "" },
      panCard: { url: "", cloudinaryId: "" },
      aadharCard: { url: "", cloudinaryId: "" },
      educationCertificates: [],
    },
  });

  // Fetch candidate info from token
  useEffect(() => {
    if (!token) {
      setError("Invalid onboarding link. Please contact HR.");
      setLoading(false);
      return;
    }

    fetch(`/api/onboarding/submit?token=${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.name) {
          setCandidateInfo(data);
          if (data.onboardingStage === "kyc_submitted" || data.onboardingStage === "completed") {
            setSubmitted(true);
          }
        } else {
          setError(data.message || "Invalid or expired link.");
        }
      })
      .catch(() => setError("Network error. Please try again."))
      .finally(() => setLoading(false));
  }, [token]);

  const update = (section, field, value) => {
    if (section) {
      setForm((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    } else {
      setForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/onboarding/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...form }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        setError(data.message || "Submission failed.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setSubmitting(false);
  };

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (error && !candidateInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center p-6">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-10 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Invalid Link</h2>
          <p className="text-slate-400">{error}</p>
          <p className="text-slate-500 text-sm mt-4">Please contact your HR team for a new onboarding link.</p>
        </div>
      </div>
    );
  }

  // ── Already submitted ─────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center p-6">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-emerald-500/30">
            <CheckCircle className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Onboarding Complete!</h1>
          <p className="text-slate-400 leading-relaxed mb-6">
            Thank you, <span className="text-white font-semibold">{candidateInfo?.name}</span>! Your details have been submitted to HR for verification. You will receive a welcome email once your account is activated.
          </p>
          <div className="bg-emerald-900/30 border border-emerald-500/30 rounded-xl p-4 text-left text-sm text-slate-300 space-y-1">
            <p>✓ Personal details submitted</p>
            <p>✓ KYC documents uploaded</p>
            <p>✓ HR will verify within 24–48 hours</p>
            <p>✓ Welcome email sent after activation</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          {candidateInfo?.companyLogo && (
            <img src={candidateInfo.companyLogo} alt="Company Logo" className="h-12 mx-auto mb-4 rounded-xl" />
          )}
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 px-4 py-1.5 rounded-full text-sm font-medium mb-3">
            <Building2 className="w-4 h-4" />
            {candidateInfo?.companyName || "Your Company"}
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Welcome, {candidateInfo?.name?.split(" ")[0]}!</h1>
          <p className="text-slate-400 text-sm">
            {candidateInfo?.designation} · {candidateInfo?.department}
          </p>
          <p className="text-slate-500 text-xs mt-1">Please complete your onboarding to activate your account</p>
        </div>

        <StepIndicator current={step} />

        {/* Form Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
            </div>
          )}

          {/* ── Step 1: Review info (read-only) ── */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-white font-semibold">Your Basic Information</h3>
              <p className="text-slate-400 text-sm">Please review the details HR has pre-filled for you. If anything is incorrect, contact HR before proceeding.</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Full Name", value: candidateInfo?.name },
                  { label: "Email Address", value: candidateInfo?.email },
                  { label: "Department", value: candidateInfo?.department },
                  { label: "Designation", value: candidateInfo?.designation },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-3">
                    <p className="text-slate-500 text-xs mb-0.5">{label}</p>
                    <p className="text-white font-medium text-sm">{value || "—"}</p>
                  </div>
                ))}
              </div>
              <div className="bg-emerald-900/20 border border-emerald-600/30 rounded-xl p-4 text-sm text-slate-300">
                <p className="font-medium text-emerald-400 mb-2">You will need to provide:</p>
                <ul className="space-y-1 text-slate-400">
                  <li>• Permanent address</li>
                  <li>• PAN Card & Aadhaar details</li>
                  <li>• Bank account details</li>
                  <li>• Emergency contact</li>
                  <li>• Photograph, PAN Card, Aadhaar (document uploads)</li>
                </ul>
              </div>
              <div className="border-t border-white/10 pt-5 mt-5">
                <h3 className="text-white font-semibold mb-4">Set Your Account Password</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="New Password" required>
                    <input type="password" placeholder="••••••••" value={form.password} onChange={(e) => update(null, "password", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Confirm Password" required>
                    <input type="password" placeholder="••••••••" value={form.confirmPassword} onChange={(e) => update(null, "confirmPassword", e.target.value)} className={inputClass} />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Address & Emergency Contact ── */}
          {step === 2 && (
            <div className="space-y-5">
              <h3 className="text-white font-semibold">Permanent Address</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Street / House No." required>
                  <input type="text" placeholder="123, MG Road" value={form.permanentAddress.street} onChange={(e) => update("permanentAddress", "street", e.target.value)} className={inputClass} />
                </Field>
                <Field label="City" required>
                  <input type="text" placeholder="Pune" value={form.permanentAddress.city} onChange={(e) => update("permanentAddress", "city", e.target.value)} className={inputClass} />
                </Field>
                <Field label="State" required>
                  <input type="text" placeholder="Maharashtra" value={form.permanentAddress.state} onChange={(e) => update("permanentAddress", "state", e.target.value)} className={inputClass} />
                </Field>
                <Field label="PIN Code" required>
                  <input type="text" placeholder="411001" value={form.permanentAddress.zipCode} onChange={(e) => update("permanentAddress", "zipCode", e.target.value)} className={inputClass} />
                </Field>
              </div>

              <div className="border-t border-white/10 pt-5">
                <h3 className="text-white font-semibold mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Field label="Full Name">
                    <input type="text" placeholder="Suresh Kumar" value={form.emergencyContact.name} onChange={(e) => update("emergencyContact", "name", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Relationship">
                    <input type="text" placeholder="Father, Spouse..." value={form.emergencyContact.relationship} onChange={(e) => update("emergencyContact", "relationship", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Phone Number">
                    <input type="tel" placeholder="9876543210" value={form.emergencyContact.phone} onChange={(e) => update("emergencyContact", "phone", e.target.value)} className={inputClass} />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Bank & KYC ── */}
          {step === 3 && (
            <div className="space-y-5">
              <h3 className="text-white font-semibold">KYC Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="PAN Number" required>
                  <input type="text" placeholder="ABCDE1234F" value={form.panNumber} onChange={(e) => update(null, "panNumber", e.target.value.toUpperCase())} maxLength={10} className={inputClass} />
                </Field>
                <Field label="Aadhaar Number" required>
                  <input type="text" placeholder="1234 5678 9012" value={form.aadharNumber} onChange={(e) => update(null, "aadharNumber", e.target.value)} maxLength={14} className={inputClass} />
                </Field>
              </div>

              <div className="border-t border-white/10 pt-5">
                <h3 className="text-white font-semibold mb-4">Bank Account Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Account Number" required>
                    <input type="text" placeholder="1234567890" value={form.bankDetails.accountNumber} onChange={(e) => update("bankDetails", "accountNumber", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Bank Name" required>
                    <input type="text" placeholder="HDFC Bank" value={form.bankDetails.bankName} onChange={(e) => update("bankDetails", "bankName", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="IFSC Code" required>
                    <input type="text" placeholder="HDFC0001234" value={form.bankDetails.ifscCode} onChange={(e) => update("bankDetails", "ifscCode", e.target.value.toUpperCase())} className={inputClass} />
                  </Field>
                  <Field label="Branch Name">
                    <input type="text" placeholder="Pune Main Branch" value={form.bankDetails.branch} onChange={(e) => update("bankDetails", "branch", e.target.value)} className={inputClass} />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 4: Documents ── */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-white font-semibold">Upload Documents</h3>
              <p className="text-slate-400 text-sm">Please upload clear, legible copies of all required documents. Max 5MB per file.</p>
              <div className="space-y-3">
                {[
                  { key: "photograph", label: "Passport Photograph", required: true },
                  { key: "panCard", label: "PAN Card (front)", required: true },
                  { key: "aadharCard", label: "Aadhaar Card (front & back)", required: true },
                ].map(({ key, label, required }) => (
                  <div key={key} className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-slate-400" />
                      <div>
                        <p className="text-white text-sm font-medium">{label} {required && <span className="text-red-400">*</span>}</p>
                        {form.documents[key]?.url ? (
                          <p className="text-emerald-400 text-xs mt-0.5">✓ Uploaded</p>
                        ) : (
                          <p className="text-slate-500 text-xs mt-0.5">No file selected</p>
                        )}
                      </div>
                    </div>
                    <label className="cursor-pointer bg-white/10 hover:bg-white/20 text-slate-300 text-xs px-4 py-2 rounded-lg transition">
                      {form.documents[key]?.url ? "Replace" : "Upload"}
                      <input type="file" accept="image/*,.pdf" className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          // In real app: upload to Cloudinary, get URL back
                          // For now, store a placeholder URL
                          const objectUrl = URL.createObjectURL(file);
                          setForm((prev) => ({
                            ...prev,
                            documents: { ...prev.documents, [key]: { url: objectUrl, cloudinaryId: file.name } }
                          }));
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
              <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-3 text-amber-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                Documents marked with <span className="text-red-400 font-bold mx-1">*</span> are mandatory. Please ensure they are clearly visible before submitting.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="flex items-center gap-2 text-slate-400 hover:text-white disabled:opacity-30 transition text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {step < STEPS.length ? (
              <button
                onClick={() => {
                  if (step === 1) {
                    if (!form.password || form.password.length < 6) return setError("Password must be at least 6 characters.");
                    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
                  }
                  setError("");
                  setStep((s) => s + 1);
                }}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-emerald-900/40"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-emerald-900/40"
              >
                {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><CheckCircle className="w-4 h-4" /> Submit Onboarding</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  );
}
