"use client";

import { useState, useEffect } from "react";
import {
  User,
  Building2,
  Mail,
  Phone,
  Lock,
  Calendar,
  CreditCard,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  FileText,
  Loader2,
  ShieldCheck,
  Eye,
  Trash2,
  Check,
  Info
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const STEPS = [
  { id: 1, title: "Account & Company", desc: "Basic login & organization", icon: Building2 },
  { id: 2, title: "Personal Details", desc: "Contact & address", icon: User },
  { id: 3, title: "Role & Joining", desc: "Department & designation", icon: Calendar },
  { id: 4, title: "Bank & Statutory", desc: "KYC, PAN & bank account", icon: CreditCard },
  { id: 5, title: "Documents", desc: "Upload ID & proofs", icon: Upload },
  { id: 6, title: "Review & Submit", desc: "Final verification", icon: ShieldCheck },
];

export default function SelfOnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [meta, setMeta] = useState({
    organizations: [],
    departments: [],
    designations: [],
    employeeTypes: ["Full-Time", "Part-Time", "Contract", "Intern", "Probation"],
  });

  const [uploadingDoc, setUploadingDoc] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Account
    organizationId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",

    // Step 2: Personal
    dob: "",
    gender: "Male",
    bloodGroup: "O+",
    fatherSpouseName: "",
    sameAddress: true,
    currentAddress: { street: "", city: "", state: "", zipCode: "" },
    permanentAddress: { street: "", city: "", state: "", zipCode: "" },
    emergencyContact: { name: "", relationship: "", phone: "", address: "" },

    // Step 3: Employment
    department: "",
    departmentId: "",
    designation: "",
    employeeType: "Full-Time",
    joiningDate: new Date().toISOString().split("T")[0],

    // Step 4: Bank & KYC
    panNumber: "",
    aadharNumber: "",
    uanNumber: "",
    bankAccount: {
      bankName: "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifscCode: "",
      branch: "",
    },

    // Step 5: Documents
    documents: {
      photograph: null,
      panCard: null,
      aadharCard: null,
      certificate: null,
    },

    declaration: false,
  });

  // Load organizations and metadata
  useEffect(() => {
    fetch("/api/onboarding/meta")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMeta(data);
          if (data.organizations?.length === 1) {
            setFormData((prev) => ({ ...prev, organizationId: data.organizations[0].id }));
          }
        }
      })
      .catch((err) => console.error("Error loading onboarding meta:", err))
      .finally(() => setLoadingMeta(false));
  }, []);

  const handleOrgChange = (orgId) => {
    setFormData((prev) => ({ ...prev, organizationId: orgId, department: "", designation: "" }));
    fetch(`/api/onboarding/meta?orgId=${orgId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMeta((prev) => ({
            ...prev,
            departments: data.departments,
            designations: data.designations,
          }));
        }
      });
  };

  // Upload file helper
  const handleFileUpload = async (key, file, docType) => {
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB");
      return;
    }

    setUploadingDoc((prev) => ({ ...prev, [key]: true }));
    const data = new FormData();
    data.append("file", file);
    data.append("docType", docType);

    try {
      const res = await fetch("/api/onboarding/upload-doc", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        setFormData((prev) => ({
          ...prev,
          documents: {
            ...prev.documents,
            [key]: {
              url: result.url,
              name: result.name,
              cloudinaryId: result.cloudinaryId,
              size: result.size,
              type: result.type,
              docType,
            },
          },
        }));
        toast.success(`${docType} uploaded successfully`);
      } else {
        toast.error(result.error || "Upload failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during file upload");
    } finally {
      setUploadingDoc((prev) => ({ ...prev, [key]: false }));
    }
  };

  // Step Validation
  const validateStep = (step) => {
    if (step === 1) {
      if (!formData.organizationId) return "Please select your organization";
      if (!formData.firstName.trim() || !formData.lastName.trim()) return "Please enter your full name";
      if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) return "Please enter a valid email address";
      if (!formData.phone.trim() || formData.phone.length < 10) return "Please enter a valid 10-digit phone number";
      if (!formData.password || formData.password.length < 6) return "Password must be at least 6 characters";
      if (formData.password !== formData.confirmPassword) return "Passwords do not match";
    }

    if (step === 2) {
      if (!formData.dob) return "Please enter your date of birth";
      if (!formData.currentAddress.city.trim() || !formData.currentAddress.street.trim()) {
        return "Please enter your current address details";
      }
      if (!formData.emergencyContact.name.trim() || !formData.emergencyContact.phone.trim()) {
        return "Please enter emergency contact name and phone";
      }
    }

    if (step === 3) {
      if (!formData.department.trim()) return "Please specify or select your department";
      if (!formData.designation.trim()) return "Please specify or select your designation";
      if (!formData.joiningDate) return "Please select your expected joining date";
    }

    if (step === 4) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!panRegex.test(formData.panNumber.toUpperCase().trim())) {
        return "Please enter a valid 10-character PAN number (e.g. ABCDE1234F)";
      }
      if (!formData.aadharNumber.trim() || formData.aadharNumber.replace(/\s/g, "").length < 12) {
        return "Please enter a valid 12-digit Aadhaar number";
      }
      if (!formData.bankAccount.accountNumber.trim()) return "Please enter your bank account number";
      if (formData.bankAccount.accountNumber !== formData.bankAccount.confirmAccountNumber) {
        return "Bank account numbers do not match";
      }
      if (!formData.bankAccount.ifscCode.trim()) return "Please enter your bank IFSC code";
    }

    if (step === 5) {
      if (!formData.documents.photograph) return "Please upload your passport size photograph";
      if (!formData.documents.panCard) return "Please upload your PAN card copy";
      if (!formData.documents.aadharCard) return "Please upload your Aadhaar card copy";
    }

    return null;
  };

  const handleNext = () => {
    const error = validateStep(currentStep);
    if (error) {
      toast.error(error);
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!formData.declaration) {
      toast.error("Please agree to the declaration checkbox before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        organizationId: formData.organizationId,
        personalDetails: {
          dob: formData.dob,
          gender: formData.gender,
          bloodGroup: formData.bloodGroup,
          fatherSpouseName: formData.fatherSpouseName,
          currentAddress: formData.currentAddress,
          permanentAddress: formData.sameAddress ? formData.currentAddress : formData.permanentAddress,
          emergencyContact: formData.emergencyContact,
        },
        jobDetails: {
          department: formData.department,
          departmentId: formData.departmentId || null,
          designation: formData.designation,
          employeeType: formData.employeeType,
          joiningDate: formData.joiningDate,
        },
        salaryDetails: {
          panNumber: formData.panNumber,
          aadharNumber: formData.aadharNumber,
          uanNumber: formData.uanNumber,
          bankAccount: {
            bankName: formData.bankAccount.bankName,
            accountNumber: formData.bankAccount.accountNumber,
            ifscCode: formData.bankAccount.ifscCode,
            branch: formData.bankAccount.branch,
          },
        },
        documents: Object.values(formData.documents).filter(Boolean),
      };

      const res = await fetch("/api/onboarding/self-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Application submitted successfully!");
        setSubmittedApp(data);
      } else {
        toast.error(data.message || "Failed to submit application");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMeta) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <p className="text-slate-600 font-medium">Loading registration portal...</p>
        </div>
      </div>
    );
  }

  // Success State
  if (submittedApp) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 sm:p-12 max-w-xl w-full text-center shadow-2xl space-y-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-inner ring-8 ring-emerald-50">
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
              Registration Successful
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Welcome, {submittedApp.candidate?.name}!
            </h1>
            <p className="text-slate-500 text-sm">
              Your self-onboarding details and documents have been submitted to HR.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Provisional Application ID</span>
              <span className="font-mono font-bold text-indigo-600 text-sm bg-indigo-50 px-2 py-0.5 rounded">
                {submittedApp.applicationNumber}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Account Email</span>
              <span className="font-medium text-slate-900">{submittedApp.candidate?.email}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Current Status</span>
              <span className="inline-flex items-center gap-1.5 font-bold text-amber-600">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                Under HR Verification
              </span>
            </div>
          </div>

          <div className="space-y-3 text-left">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">What happens next?</h4>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0">1</div>
                <p>HR verifies your entered personal, bank, and KYC documents.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0">2</div>
                <p>Upon verification, your official Employee ID and employee portal (ESS) access will be activated.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[10px] shrink-0">3</div>
                <p>You can then log in using your registered email and password.</p>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <a
              href="/login"
              className="inline-flex items-center justify-center w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-100"
            >
              Back to Login
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      <Toaster position="top-right" />

      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center shrink-0">
              <img
                src="/brand/hrapna-icon.png"
                alt="HR Apna Logo"
                className="w-8 h-8 object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/icon.png";
                }}
              />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base leading-tight">HR Apna Employee Portal</h2>
              <p className="text-[10px] text-slate-500 font-medium">Self-Registration & Onboarding</p>
            </div>
          </div>
          <a
            href="/login"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline flex items-center gap-1"
          >
            Already an employee? Login <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 pt-8">
        {/* Intro Banner */}
        <div className="mb-8 text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold rounded-full">
            Easy 5-Minute Self Onboarding
          </span>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Join Your Team</h1>
          <p className="text-slate-500 text-sm max-w-lg mx-auto">
            Fill in your profile details and upload your identity proofs. Our HR department will review and activate your official account.
          </p>
        </div>

        {/* Stepper Progress Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-8 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-between min-w-[620px] px-2">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              return (
                <div key={step.id} className="flex items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${
                        isDone
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-100"
                          : isCurrent
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 ring-4 ring-indigo-50"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <div className="hidden sm:block text-left">
                      <p className={`text-xs font-bold ${isCurrent ? "text-indigo-600" : isDone ? "text-slate-800" : "text-slate-400"}`}>
                        {step.title}
                      </p>
                      <p className="text-[10px] text-slate-400">{step.desc}</p>
                    </div>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`w-8 lg:w-12 h-0.5 mx-1 ${isDone ? "bg-emerald-500" : "bg-slate-200"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Container Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          {/* STEP 1: ACCOUNT & COMPANY */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-extrabold text-slate-900">Step 1: Account & Company Selection</h3>
                <p className="text-slate-500 text-xs mt-1">Select the organization you are joining and set up your login credentials.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Select Organization / Company <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.organizationId}
                    onChange={(e) => handleOrgChange(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  >
                    <option value="">— Select Company —</option>
                    {meta.organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name} ({org.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      First Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. John"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Last Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Doe"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Personal Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        placeholder="john.doe@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">This will be your login username.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Set Portal Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        placeholder="Min. 6 characters"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Confirm Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        placeholder="Re-enter password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: PERSONAL DETAILS */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-extrabold text-slate-900">Step 2: Personal & Contact Information</h3>
                <p className="text-slate-500 text-xs mt-1">Provide your personal details for HR records and statutory compliance.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Date of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Blood Group</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Father's / Spouse's Name</label>
                <input
                  type="text"
                  placeholder="Full name as per official documents"
                  value={formData.fatherSpouseName}
                  onChange={(e) => setFormData({ ...formData, fatherSpouseName: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {/* Current Address */}
              <div className="space-y-3 pt-2">
                <h4 className="text-sm font-bold text-slate-800">Current Address</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Street Address / Flat No / Building"
                      value={formData.currentAddress.street}
                      onChange={(e) => setFormData({
                        ...formData,
                        currentAddress: { ...formData.currentAddress, street: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="City"
                      value={formData.currentAddress.city}
                      onChange={(e) => setFormData({
                        ...formData,
                        currentAddress: { ...formData.currentAddress, city: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="State"
                      value={formData.currentAddress.state}
                      onChange={(e) => setFormData({
                        ...formData,
                        currentAddress: { ...formData.currentAddress, state: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="PIN / Zip Code"
                      value={formData.currentAddress.zipCode}
                      onChange={(e) => setFormData({
                        ...formData,
                        currentAddress: { ...formData.currentAddress, zipCode: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800">Emergency Contact</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Contact Person Name"
                      value={formData.emergencyContact.name}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergencyContact: { ...formData.emergencyContact, name: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Relationship (e.g. Spouse, Father)"
                      value={formData.emergencyContact.relationship}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergencyContact: { ...formData.emergencyContact, relationship: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      placeholder="Emergency Phone Number"
                      value={formData.emergencyContact.phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        emergencyContact: { ...formData.emergencyContact, phone: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: EMPLOYMENT & JOINING */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-extrabold text-slate-900">Step 3: Role & Employment Details</h3>
                <p className="text-slate-500 text-xs mt-1">Specify your hiring department, designation, and expected date of joining.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Department <span className="text-rose-500">*</span>
                  </label>
                  {meta.departments.length > 0 ? (
                    <select
                      value={formData.department}
                      onChange={(e) => {
                        const sel = meta.departments.find(d => d.name === e.target.value);
                        setFormData({
                          ...formData,
                          department: e.target.value,
                          departmentId: sel ? sel.id : ""
                        });
                      }}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="">— Select Department —</option>
                      {meta.departments.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="e.g. Engineering, Sales, Operations"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Designation / Job Title <span className="text-rose-500">*</span>
                  </label>
                  {meta.designations.length > 0 ? (
                    <select
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="">— Select Designation —</option>
                      {meta.designations.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="e.g. Software Engineer, HR Specialist"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Employment Type
                  </label>
                  <select
                    value={formData.employeeType}
                    onChange={(e) => setFormData({ ...formData, employeeType: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {meta.employeeTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Expected Joining Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: BANK & STATUTORY */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-extrabold text-slate-900">Step 4: Bank & Statutory KYC</h3>
                <p className="text-slate-500 text-xs mt-1">Required for automated salary disbursement, tax calculation, and provident fund.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    PAN Card Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. ABCDE1234F"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Aadhaar Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    placeholder="12-digit Aadhaar"
                    value={formData.aadharNumber}
                    onChange={(e) => setFormData({ ...formData, aadharNumber: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    UAN (PF Number - Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="If previously enrolled"
                    value={formData.uanNumber}
                    onChange={(e) => setFormData({ ...formData, uanNumber: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-800">Bank Account for Salary Credit</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Bank Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
                      value={formData.bankAccount.bankName}
                      onChange={(e) => setFormData({
                        ...formData,
                        bankAccount: { ...formData.bankAccount, bankName: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      IFSC Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={11}
                      placeholder="e.g. HDFC0001234"
                      value={formData.bankAccount.ifscCode}
                      onChange={(e) => setFormData({
                        ...formData,
                        bankAccount: { ...formData.bankAccount, ifscCode: e.target.value.toUpperCase() },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Account Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Bank account number"
                      value={formData.bankAccount.accountNumber}
                      onChange={(e) => setFormData({
                        ...formData,
                        bankAccount: { ...formData.bankAccount, accountNumber: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Confirm Account Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      placeholder="Re-enter bank account number"
                      value={formData.bankAccount.confirmAccountNumber}
                      onChange={(e) => setFormData({
                        ...formData,
                        bankAccount: { ...formData.bankAccount, confirmAccountNumber: e.target.value },
                      })}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: DOCUMENT UPLOADS */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-extrabold text-slate-900">Step 5: Document Uploads</h3>
                <p className="text-slate-500 text-xs mt-1">Upload clear images or PDF copies. Supported formats: JPG, PNG, PDF (Max 10MB each).</p>
              </div>

              <div className="space-y-4">
                {[
                  { key: "photograph", label: "Passport-size Photograph", desc: "Front facing portrait with clear background", required: true, accept: "image/*" },
                  { key: "panCard", label: "PAN Card Copy", desc: "Clear front photo or scan of your PAN card", required: true, accept: "image/*,application/pdf" },
                  { key: "aadharCard", label: "Aadhaar Card Copy", desc: "Front and back side scan of Aadhaar card", required: true, accept: "image/*,application/pdf" },
                  { key: "certificate", label: "Highest Qualification / Relieving Letter", desc: "Degree certificate or previous employer experience proof", required: false, accept: "image/*,application/pdf" },
                ].map((doc) => {
                  const uploaded = formData.documents[doc.key];
                  const isUploading = uploadingDoc[doc.key];

                  return (
                    <div
                      key={doc.key}
                      className={`p-4 rounded-2xl border transition-all ${
                        uploaded ? "bg-emerald-50/50 border-emerald-200" : "bg-slate-50 border-slate-200 hover:border-indigo-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              uploaded ? "bg-emerald-500 text-white" : "bg-white text-slate-400 border border-slate-200"
                            }`}
                          >
                            {uploaded ? <Check className="w-5 h-5 stroke-[3]" /> : <FileText className="w-5 h-5" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-slate-900">{doc.label}</h4>
                              {doc.required && <span className="text-xs text-rose-500 font-bold">*</span>}
                            </div>
                            <p className="text-xs text-slate-500">{doc.desc}</p>
                            {uploaded && (
                              <p className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
                                ✓ Uploaded: <span className="font-mono">{uploaded.name}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {uploaded && (
                            <a
                              href={uploaded.url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </a>
                          )}

                          <label
                            className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                              isUploading
                                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                                : uploaded
                                ? "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                                : "bg-indigo-600 hover:bg-indigo-700 text-white"
                            }`}
                          >
                            {isUploading ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5" /> {uploaded ? "Replace" : "Upload File"}
                              </>
                            )}
                            <input
                              type="file"
                              accept={doc.accept}
                              disabled={isUploading}
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFileUpload(doc.key, f, doc.label);
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: REVIEW & DECLARATION */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-extrabold text-slate-900">Step 6: Review Application & Submit</h3>
                <p className="text-slate-500 text-xs mt-1">Please double check all submitted details before sending to HR for verification.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Profile Card */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Candidate & Role</h4>
                  <div className="space-y-1.5 text-xs">
                    <p className="text-base font-extrabold text-slate-900">{formData.firstName} {formData.lastName}</p>
                    <p className="text-slate-600"><span className="text-slate-400">Email:</span> {formData.email}</p>
                    <p className="text-slate-600"><span className="text-slate-400">Phone:</span> {formData.phone}</p>
                    <p className="text-slate-600"><span className="text-slate-400">Department:</span> {formData.department}</p>
                    <p className="text-slate-600"><span className="text-slate-400">Designation:</span> {formData.designation}</p>
                    <p className="text-slate-600"><span className="text-slate-400">Joining Date:</span> {formData.joiningDate}</p>
                  </div>
                </div>

                {/* Bank & KYC Card */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bank & Statutory Details</h4>
                  <div className="space-y-1.5 text-xs">
                    <p className="text-slate-600"><span className="text-slate-400">PAN Number:</span> <span className="font-mono font-bold text-slate-900">{formData.panNumber}</span></p>
                    <p className="text-slate-600"><span className="text-slate-400">Aadhaar:</span> <span className="font-mono text-slate-900">{formData.aadharNumber}</span></p>
                    <p className="text-slate-600"><span className="text-slate-400">Bank Name:</span> {formData.bankAccount.bankName}</p>
                    <p className="text-slate-600"><span className="text-slate-400">Account No:</span> <span className="font-mono text-slate-900">{formData.bankAccount.accountNumber}</span></p>
                    <p className="text-slate-600"><span className="text-slate-400">IFSC Code:</span> <span className="font-mono text-slate-900">{formData.bankAccount.ifscCode}</span></p>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents Summary */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Attached Proofs ({Object.values(formData.documents).filter(Boolean).length} Documents)</h4>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(formData.documents).map(([k, doc]) => doc && (
                    <span key={k} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      {doc.docType || k}
                    </span>
                  ))}
                </div>
              </div>

              {/* Declaration Checkbox */}
              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="declaration"
                  checked={formData.declaration}
                  onChange={(e) => setFormData({ ...formData, declaration: e.target.checked })}
                  className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="declaration" className="text-xs text-slate-700 leading-relaxed cursor-pointer">
                  I hereby confirm that all information filled in this registration and all uploaded identity documents are genuine and accurate to the best of my knowledge. I understand that my profile will be finalized upon HR verification.
                </label>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                disabled={submitting}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
            ) : <div />}

            {currentStep < STEPS.length ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-indigo-100"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !formData.declaration}
                className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Submitting Application...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Submit Application to HR
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

