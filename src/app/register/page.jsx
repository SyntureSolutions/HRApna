"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  User,
  AlertCircle,
  Loader2,
  Mail,
  Building2,
  Phone,
  Globe,
  ChevronDown,
  ArrowRight
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";

const RegisterPage = () => {
  const { locale, changeLanguage, t } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    organizationName: "",
    email: "",
    phone: "",
    gstNo: "",
    adminName: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.organizationName.trim()) tempErrors.organizationName = "Company name is required";
    if (!formData.email.trim()) {
      tempErrors.email = "Official email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Please enter a valid email address";
    }
    if (!formData.adminName.trim()) tempErrors.adminName = "Admin Full Name is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Account registered successfully! Redirecting...");
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      } else {
        setErrors({ general: data.message || "Registration failed" });
        toast.error(data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      setErrors({ general: "Network error. Please try again." });
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50 font-sans">
      <Toaster position="top-right" reverseOrder={false} />
      
      {/* Left Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between h-screen py-8 px-8 sm:px-12 lg:px-20 xl:px-24 bg-white z-10 shadow-xl">
        
        {/* Header Row: Brand Logo + Language Switcher */}
        <div className="w-full max-w-md mx-auto pt-2">
          <div className="flex flex-row items-center justify-between gap-4">
            <div className="flex flex-row items-center gap-2.5 cursor-pointer" onClick={() => router.push("/login")}>
              <img
                src="/WorkAxis-logo-HRMS.png"
                alt="WorkAxis Logo"
                className="h-8 w-auto object-contain shrink-0"
              />
              <span className="text-lg font-semibold text-slate-900 tracking-tight relative -top-[0.5px]">WorkAxis HRMS</span>
            </div>

            {/* Language Switcher */}
            <div className="relative group">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-white hover:border-indigo-300 transition-all cursor-pointer">
                <Globe className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                <span>{t(locale)}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
              <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-slate-200 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 py-1">
                {[
                  { id: 'en', label: t('english') },
                  { id: 'hi', label: t('hindi') },
                  { id: 'mr', label: t('marathi') },
                  { id: 'kn', label: t('kannada') },
                  { id: 'ta', label: t('tamil') }
                ].map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => changeLanguage(lang.id)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${locale === lang.id ? 'text-indigo-600 font-semibold bg-indigo-50/50' : 'text-slate-600'
                      }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center Section: Welcome Text & Form */}
        <div className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto py-4">
          <div className="mb-4 mt-1">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Register Organization</h1>
            <p className="text-xs text-slate-500 leading-relaxed">Get your company started by filling out the details below. We'll send an admin setup link to the official email.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 overflow-y-auto max-h-[60vh] pr-1.5 no-scrollbar">
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errors.general}</span>
              </div>
            )}

            {/* Organization Name Input */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="organizationName">
                Company Name
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Building2 className="w-4 h-4" />
                </div>
                <input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  value={formData.organizationName}
                  onChange={handleChange}
                  placeholder="e.g. Acme Corp"
                  className={`w-full pl-9 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.organizationName
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-sm"
                    }`}
                />
              </div>
              {errors.organizationName && <p className="text-xs text-red-600 font-medium pl-1">{errors.organizationName}</p>}
            </div>

            {/* Admin Name Input */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="adminName">
                Admin Full Name
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="adminName"
                  name="adminName"
                  type="text"
                  value={formData.adminName}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  className={`w-full pl-9 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.adminName
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-sm"
                    }`}
                />
              </div>
              {errors.adminName && <p className="text-xs text-red-600 font-medium pl-1">{errors.adminName}</p>}
            </div>

            {/* Email Input */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="email">
                Official Email Address
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. contact@acme.com"
                  className={`w-full pl-9 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.email
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-sm"
                    }`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-600 font-medium pl-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Telephone */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="phone">
                  Telephone Number (Optional)
                </label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. +1 234 567 890"
                    className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.phone
                      ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                      : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-xs"
                      }`}
                  />
                </div>
              </div>

              {/* GST No */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="gstNo">
                  GST No. (Optional)
                </label>
                <input
                  id="gstNo"
                  name="gstNo"
                  type="text"
                  value={formData.gstNo}
                  onChange={handleChange}
                  placeholder="e.g. 22AAAAA0000A1Z5"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all placeholder:text-slate-400 text-xs"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign Up"}
            </button>

            <div className="text-center mt-3">
              <p className="text-xs text-slate-500">
                Already have an account?{" "}
                <button type="button" onClick={() => router.push("/login")} className="text-indigo-600 font-semibold hover:underline">
                  Log In
                </button>
              </p>
            </div>
          </form>
        </div>

        {/* Bottom Section: Footer */}
        <div className="w-full max-w-md mx-auto border-t border-slate-100 py-4 flex justify-between text-xs text-slate-400">
          <span>{t("copyright")}</span>
          <span className="cursor-pointer hover:text-slate-600">{t("privacyPolicy")}</span>
        </div>
      </div>

      {/* Right Side - Hero/Decorative Section */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-50 border-l border-slate-200 overflow-hidden items-center justify-center">
        {/* Background Circles/Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-200/50 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-xl px-8 flex flex-col h-full justify-center">
          <div className="mb-12 text-center lg:text-left">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
              {t("heroTitle") || "Welcome to WorkAxis"}
            </h2>
            <p className="text-slate-600 text-lg">
              {t("heroDescription") || "Streamline your HR operations with our comprehensive management system."}
            </p>
          </div>

          {/* Dashboard Hero Image */}
          <div className="relative w-full aspect-[16/10] bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden group">
            <img 
              src="/images/hr_hero.png" 
              alt="HR & Payroll Management System"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent"></div>
            
            {/* Floating Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <div className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-indigo-600 shadow-sm border border-slate-200 uppercase tracking-wider">
                HR Core
              </div>
              <div className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-emerald-600 shadow-sm border border-slate-200 uppercase tracking-wider">
                Payroll
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
