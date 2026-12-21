"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "@/context/SessionContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  Eye,
  EyeOff,
  User,
  AlertCircle,
  Loader2,
  Lock,
  Check,
  Briefcase,
  Shield,
  ClipboardCheck,
  LayoutDashboard,
  Globe,
  ChevronDown,
  Clock,
  Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast, Toaster } from "react-hot-toast";

const LoginPage = () => {
  const { login } = useSession();
  const { locale, changeLanguage, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "admin",
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsRoleDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const router = useRouter();

  const roles = [
    {
      value: "admin",
      label: t("admin"),
      usernameLabel: t("emailOrUsername"),
      usernamePlaceholder: t("enterEmailOrUsername"),
      passwordLabel: t("password"),
      passwordPlaceholder: t("enterPassword"),
      passwordType: "password",
      usernameIcon: Shield,
    },
    {
      value: "employee",
      label: t("employee") || "Employee",
      usernameLabel: t("employeeIdOrEmail") || "Employee ID / Email",
      usernamePlaceholder: t("enterEmployeeIdOrEmail") || "Enter Employee ID or Email",
      passwordLabel: t("password") || "Password",
      passwordPlaceholder: t("enterPassword") || "Enter Password",
      passwordType: "password",
      usernameIcon: User,
    },
    {
      value: "supervisor",
      label: "Supervisor",
      usernameLabel: t("employeeIdOrEmail") || "Employee ID / Email",
      usernamePlaceholder: t("enterEmployeeIdOrEmail") || "Enter Employee ID or Email",
      passwordLabel: t("password") || "Password",
      passwordPlaceholder: t("enterPassword") || "Enter Password",
      passwordType: "password",
      usernameIcon: User,
    },
    {
      value: "hr",
      label: "HR Admin",
      usernameLabel: t("emailOrUsername") || "Email / Username",
      usernamePlaceholder: t("enterEmailOrUsername") || "Enter Email or Username",
      passwordLabel: t("password") || "Password",
      passwordPlaceholder: t("enterPassword") || "Enter Password",
      passwordType: "password",
      usernameIcon: Shield,
    },
    {
      value: "org_admin",
      label: "Org Admin",
      usernameLabel: t("emailOrUsername") || "Email / Username",
      usernamePlaceholder: t("enterEmailOrUsername") || "Enter Email or Username",
      passwordLabel: t("password") || "Password",
      passwordPlaceholder: t("enterPassword") || "Enter Password",
      passwordType: "password",
      usernameIcon: Shield,
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = t('fieldRequired');
    if (!formData.password.trim()) newErrors.password = t('fieldRequired');
    if (!formData.role) newErrors.role = t('selectRoleError');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      const response = await login(
        formData.username,
        formData.password,
        formData.role
      );

      if (response.success) {
        toast.success(t('loginSuccessful'));
        if (formData.role === 'employee' || formData.role === 'attendance_only') {
          router.push("/ess");
        } else {
          router.push("/payroll/reports");
        }
      } else {
        const msg = response.message || t('loginFailed');
        setErrors({ general: msg });
        toast.error(msg);
      }
    } catch (error) {
      console.error("Login error:", error);
      const msg = error.response?.data?.message || t('invalidCredentials');
      setErrors({ general: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) handleSubmit(e);
  };

  const selectedRole = roles.find((r) => r.value === formData.role) || roles[0];
  const UsernameIcon = selectedRole.usernameIcon;

  return (
    <div className="hr-app-theme h-screen overflow-hidden flex bg-white font-sans text-slate-800">


      {/* Left Side - Form Section */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between h-full overflow-y-auto no-scrollbar py-5 px-8 sm:px-12 lg:px-20 xl:px-24 bg-white z-10">

        {/* Header Row: Brand Logo + Language Switcher */}
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3">
            {/* Brand / Logo */}
            <Link href="/" className="hover:opacity-90 transition-opacity">
              <img src="/brand/hrapna-logo.png" alt="HR Apna" className="h-9 w-auto object-contain" />
            </Link>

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
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${locale === lang.id ? 'text-indigo-600 font-semibold bg-indigo-50/50' : 'text-slate-600'}`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center Section: Welcome Text & Form */}
        <div className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto py-1">
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-slate-900 mb-1">{t("welcomeBack")}</h1>
            <p className="text-slate-500">{(t("loginDescription") || "").replace("{label}", "email") || "Please sign in to continue"}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errors.general}</span>
              </div>
            )}

            {/* Username/Email Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700" htmlFor="username">
                {t("email") || "Email Address"}
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your email address"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.username
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400"
                    }`}
                />
              </div>
              {errors.username && <p className="text-xs text-red-600 font-medium pl-1">{errors.username}</p>}
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700" htmlFor="password">
                {t("password")}
              </label>
              <div className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-12 py-2.5 bg-slate-50 border rounded-2xl outline-none transition-all duration-300 ${errors.password
                    ? "border-red-300 focus:ring-4 focus:ring-red-100 bg-red-50/30"
                    : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:bg-white placeholder:text-slate-400"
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

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${rememberMe ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'}`}>
                  {rememberMe && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-800">{t("rememberMe")}</span>
              </label>

              <button
                type="button"
                onClick={() => toast.success(t('resetPasswordLinkSent'))}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                {t("forgotPassword")}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-[#260747] to-[#4B168C] hover:from-[#1E0538] hover:to-[#3D1175] active:scale-[0.98] text-white font-bold rounded-xl shadow-lg shadow-[#260747]/25 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t("logIn")}
            </button>

            <div className="text-center mt-2">
              <p className="text-sm text-slate-500">
                {t("dontHaveAccount")}{" "}
                <button type="button" onClick={() => router.push("/register")} className="text-indigo-600 font-semibold hover:underline">
                  {t("registerNow")}
                </button>
              </p>
              <div className="pt-2">
                <a
                  href="/self-onboard"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition border border-indigo-100 shadow-sm"
                >
                  New Employee? Complete Self-Onboarding &rarr;
                </a>
              </div>
            </div>
          </form>

          <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-400">
            <span>Copyright © 2026 HR Apna</span>
            <span className="cursor-pointer hover:text-slate-600">{t("privacyPolicy")}</span>
          </div>
        </div>
      </div>

      {/* Right Side - Hero/Decorative Section */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#260747] overflow-hidden items-center justify-center">
        {/* Background Gradient & Soft Purple Glows (matches HR Apna homepage) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,#4B168C_0%,transparent_55%),radial-gradient(90%_70%_at_100%_100%,#5D1FA8_0%,transparent_60%)]"
        ></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#C49BFF]/15 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#4B168C]/40 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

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
            {/* Overlay Gradient for better text readability and premium look */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#260747]/50 via-transparent to-transparent"></div>

            {/* Subtle Floating Elements/Badges for identification */}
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

export default LoginPage;

