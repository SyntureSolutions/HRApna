"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  Eye,
  EyeOff,
  User,
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  Building2,
  Briefcase,
  Globe,
  ChevronDown
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";

const RegisterPage = () => {
  const { locale, changeLanguage, t } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",
    department: "",
    position: "",
    employeeId: "",
    organization: "",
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
    if (!formData.name.trim()) tempErrors.name = "Full name is required";
    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Please enter a valid email address";
    }
    if (!formData.password) {
      tempErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters";
    }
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
      <div className="w-full lg:w-1/2 flex flex-col justify-between h-screen py-8 px-8 sm:px-12 lg:px-20 xl:px-24 bg-white z-10">
        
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
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Create Account</h1>
            <p className="text-xs text-slate-500 leading-relaxed">Get started by setting up your employee account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 overflow-y-auto max-h-[60vh] pr-1.5 no-scrollbar">
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errors.general}</span>
              </div>
            )}

            {/* Name Input */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="name">
                Full Name
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={`w-full pl-9 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.name
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-sm"
                    }`}
                />
              </div>
              {errors.name && <p className="text-xs text-red-600 font-medium pl-1">{errors.name}</p>}
            </div>

            {/* Email Input */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="email">
                Email Address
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
                  placeholder="Enter your email"
                  className={`w-full pl-9 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.email
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-sm"
                    }`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-600 font-medium pl-1">{errors.email}</p>}
            </div>

            {/* Password Input */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="password">
                Password
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  className={`w-full pl-9 pr-11 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.password
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-sm"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 font-medium pl-1">{errors.password}</p>}
            </div>

            {/* Optional Fields Container */}
            <div className="grid grid-cols-2 gap-3">
              {/* Employee ID */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="employeeId">
                  Employee ID
                </label>
                <input
                  id="employeeId"
                  name="employeeId"
                  type="text"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="e.g. EMP100"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all placeholder:text-slate-400 text-xs"
                />
              </div>

              {/* Role Dropdown */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="role">
                  System Role
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all text-xs text-slate-600 font-semibold cursor-pointer"
                >
                  <option value="employee">Employee</option>
                  <option value="hr">HR Admin</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">System Admin</option>
                </select>
              </div>
            </div>

            {/* Organization Field */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="organization">
                Organization / Company
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Building2 className="w-4 h-4" />
                </div>
                <input
                  id="organization"
                  name="organization"
                  type="text"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="e.g. Synture Solution"
                  className={`w-full pl-9 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.organization
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400 text-xs"
                    }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Department */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="department">
                  Department
                </label>
                <input
                  id="department"
                  name="department"
                  type="text"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g. Engineering"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white transition-all placeholder:text-slate-400 text-xs"
                />
              </div>

              {/* Position */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="position">
                  Designation
                </label>
                <input
                  id="position"
                  name="position"
                  type="text"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="e.g. Developer"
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
      <div className="hidden lg:flex lg:w-1/2 relative bg-indigo-600 overflow-hidden items-center justify-center">
        {/* Background Circles/Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-slate-500/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-xl px-8 flex flex-col h-full justify-center">
          <div className="mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              {t("heroTitle")}
            </h2>
            <p className="text-indigo-100 text-lg">
              {t("heroDescription")}
            </p>
          </div>

          {/* Dashboard Hero Image */}
          <div className="relative w-full aspect-[16/10] bg-white rounded-2xl border border-white/20 shadow-2xl overflow-hidden group">
            <img 
              src="/images/hr_hero.png" 
              alt="HR & Payroll Management System"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/40 via-transparent to-transparent"></div>
            
            {/* Floating Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <div className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-indigo-600 shadow-sm border border-white/50 uppercase tracking-wider">
                HR Core
              </div>
              <div className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-emerald-600 shadow-sm border border-white/50 uppercase tracking-wider">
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
