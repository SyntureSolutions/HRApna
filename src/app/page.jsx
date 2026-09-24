'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/context/SessionContext';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Users, CreditCard, 
  Clock, Activity, Play, CheckCircle2,
  Search, SlidersHorizontal, Maximize2, ShieldCheck, Zap,
  ChevronDown, Calendar, Timer, Menu, X, UserPlus, Headphones, Smile, Gift, Heart, MapPin, Wallet, Map,
  Facebook, Twitter, Instagram, Linkedin, Mail
} from 'lucide-react';

export default function LandingPage() {
  const { user, loading } = useSession();
  const router = useRouter();
  const [isFeaturesOpen, setIsFeaturesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const getPortalHref = () => {
    if (!user) return '/login';
    const role = user.role?.toLowerCase();
    if (role === 'admin' || role === 'hr') return '/payroll/employees';
    if (role === 'employee') return '/attendance';
    if (role === 'supervisor') return '/payroll/attendance';
    if (role === 'attendance_only') return '/payroll/attendance';
    if (user.isSales) return '/sales-dashboard/accounts';
    return '/payroll/employees';
  };

  useEffect(() => {
    if (user && !loading) {
      // Auto-redirect automatically if already logged in (Fixes PWA landing page issue)
      router.push(getPortalHref());
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 flex flex-col selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      {/* --- STICKY NAVBAR --- */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5">
            <img
              src="/WorkAxis-logo-HRMS.png"
              alt="WorkAxis Logo"
              className="h-8 w-auto object-contain shrink-0"
            />
            <div className="flex flex-col justify-center">
              <span className="text-xl font-bold tracking-tight text-slate-900 leading-none">WorkAxis</span>
              <span className="text-[10px] font-bold text-indigo-600 tracking-wider mt-0.5">Synture Solutions</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link href="/" className="hover:text-indigo-600 transition-colors">
              Home
            </Link>

            <a 
              href="#how-it-works" 
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('how-it-works');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Features
            </a>

            <Link href="/pricing" className="hover:text-indigo-600 transition-colors">
              Pricing
            </Link>
            <Link href="#about" className="hover:text-indigo-600 transition-colors">
              About
            </Link>
            <button 
              onClick={(e) => { e.preventDefault(); setIsContactModalOpen(true); }}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {loading ? (
              <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            ) : user ? (
              <Link
                href={getPortalHref()}
                className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-full transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="text-sm font-medium text-slate-700 bg-white border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50 px-5 py-2 rounded-full transition-all shadow-sm"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-5.5 py-2 rounded-full transition-all shadow-md shadow-indigo-500/20"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-4">
            <nav className="flex flex-col space-y-3 font-medium text-slate-700">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">
                Home
              </Link>
              
              <a 
                href="#how-it-works" 
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  const el = document.getElementById('how-it-works');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }} 
                className="hover:text-indigo-600 py-1 cursor-pointer"
              >
                Features
              </a>

              <Link href="#pricing" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">
                Pricing
              </Link>
              <Link href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">
                About
              </Link>
              <button 
                onClick={(e) => { 
                  e.preventDefault(); 
                  setMobileMenuOpen(false); 
                  setIsContactModalOpen(true); 
                }} 
                className="hover:text-indigo-600 py-1 text-left cursor-pointer"
              >
                Contact Us
              </button>
            </nav>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/login"
                className="w-full text-center py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 rounded-xl border border-slate-200"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                className="w-full text-center py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl shadow"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* --- HERO SECTION --- */}
      <main className="flex-1 flex flex-col">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-16 lg:pt-14 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-6 flex flex-col items-start text-left pr-0 lg:pr-4">
              
              {/* Badge Tag */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold tracking-wide mb-6">
                <span>All-In-One HRMS Solution</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
                Simplify HR. Empower Your People.
              </h1>

              {/* Subtitle */}
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl mb-8">
                WorkAxis is a modern HRMS platform that helps you manage your people, processes, and performance — all in one place. From attendance to payroll, leaves to helpdesk, we've got you covered.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-12">
                {user ? (
                  <Link
                    href={getPortalHref()}
                    className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all text-base flex items-center justify-center gap-2"
                  >
                    Go to Dashboard <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    href="/auth/register"
                    className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all text-base flex items-center justify-center gap-2"
                  >
                    Get Started Free
                  </Link>
                )}

                <Link
                  href="#how-it-works"
                  className="px-6 py-3.5 bg-white text-slate-700 font-semibold rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-base shadow-sm flex items-center justify-center gap-2.5 group"
                >
                  <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center transition-transform group-hover:scale-110">
                    <Play className="w-3 h-3 fill-indigo-600 ml-0.5" />
                  </span>
                  Watch Demo
                </Link>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/80 w-full max-w-md">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">1000+</div>
                  <div className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">Happy Teams</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">50+</div>
                  <div className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">Features</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">99.9%</div>
                  <div className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">Uptime</div>
                </div>
              </div>

            </div>

            {/* Right Visual Graphic Column */}
            <div className="lg:col-span-6 relative mt-4 lg:mt-0">
              
              {/* Soft Blue Backdrop Container */}
              <div className="relative bg-gradient-to-tr from-indigo-100/70 via-indigo-50/60 to-indigo-50/80 rounded-[2.5rem] shadow-sm border border-indigo-100/60">
                
                {/* Main Hero Photo Container */}
                <div className="relative rounded-[2.5rem] overflow-hidden shadow-md aspect-[4/3] bg-slate-100">
                  <img
                    src="/images/hero_vitaly.jpg"
                    alt="WorkAxis HR Management Platform"
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Subtle dark gradient overlay at bottom for card visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating Glassmorphic Dashboard Preview Card */}
                <div className="absolute -bottom-6 sm:-bottom-8 -left-2 sm:-left-8 w-[94%] sm:w-[370px] bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-100 z-20">
                  
                  {/* Floating Card Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <img src="/WorkAxis-logo-HRMS.png" alt="Logo" className="h-4 w-auto" />
                      <span className="text-xs font-bold text-slate-800">WorkAxis</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Search className="w-3.5 h-3.5" />
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <Maximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* User Greeting */}
                  <h4 className="text-sm font-bold text-slate-900 mb-3">
                    Good Morning!
                  </h4>

                  {/* 3 Metric Cards Row */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                    
                    {/* Metric 1: Attendance */}
                    <div className="bg-slate-50/80 border border-slate-100 p-2.5 rounded-xl flex flex-col justify-between">
                      <span className="text-[11px] font-semibold text-slate-600 mb-1">Attendance</span>
                      <div>
                        <span className="inline-block px-1.5 py-0.5 bg-emerald-50 text-emerald-600 font-semibold text-[11px] rounded mb-0.5">
                          Present
                        </span>
                        <div className="text-[10px] text-slate-400">Today</div>
                      </div>
                    </div>

                    {/* Metric 2: Leaves */}
                    <div className="bg-slate-50/80 border border-slate-100 p-2.5 rounded-xl flex flex-col justify-between">
                      <span className="text-[11px] font-semibold text-slate-600 mb-1">Leaves</span>
                      <div>
                        <div className="text-base font-bold text-rose-500 leading-tight">2</div>
                        <div className="text-[10px] text-slate-400">Pending</div>
                      </div>
                    </div>

                    {/* Metric 3: Pending Tasks */}
                    <div className="bg-slate-50/80 border border-slate-100 p-2.5 rounded-xl flex flex-col justify-between">
                      <span className="text-[11px] font-semibold text-slate-600 mb-1">Pending Tasks</span>
                      <div>
                        <div className="text-base font-bold text-indigo-600 leading-tight">3</div>
                        <Link href={getPortalHref()} className="text-[10px] font-semibold text-indigo-600 hover:underline">
                          View
                        </Link>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>
        </section>

        {/* --- FEATURES PREVIEW SECTION --- */}
        <section id="how-it-works" className="w-full bg-white border-t border-slate-100 py-20 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            
            {/* Section Header */}
            <div className="text-center mb-14 max-w-2xl mx-auto">
              <span className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-2 inline-block">
                FEATURES
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                Built for Every HR Need
              </h2>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                WorkAxis brings all your HR operations together — so you can focus on what really matters: your people.
              </p>
            </div>

            {/* 8 Feature Cards Grid (4x2 on Desktop, 2x4 on Mobile) */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              
              {/* Card 1: Payroll */}
              <div id="payroll" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5 group-hover:text-indigo-600 transition-colors">Payroll</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Automate salary processing, tax calculations and compliance with ease.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 2: Attendance & Geo-fencing */}
              <div id="attendance" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Attendance & Geo-fencing</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Track attendance, enforce location rules, and manage shifts effortlessly.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 3: Leave Management */}
              <div id="leave-management" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Leave Management</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Manage leave requests, balances and approvals in one place.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 4: Onboarding */}
              <div id="onboarding" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Onboarding</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Simplify your hiring process with digital onboarding and document management.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 5: Timesheet */}
              <div id="timesheet" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <Timer className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Timesheet</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Track project hours, manage tasks and improve productivity.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 6: Helpdesk */}
              <div id="helpdesk" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Helpdesk</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Resolve employee queries faster with a centralized support system.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 7: Engagement Survey */}
              <div id="engagement-survey" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <Smile className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Engagement Survey</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Collect feedback, boost engagement and build a positive culture.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card 8: Holiday Management */}
              <div id="holiday-management" className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 group flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <Gift className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">Holiday Management</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Plan and manage company holidays with ease.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

            </div>

            {/* --- PAYROLL SPOTLIGHT SECTION --- */}
            <div className="mt-20 lg:mt-24 bg-white border border-slate-100 rounded-[2rem] p-8 lg:p-12 shadow-[0_0_40px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden group">
              <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
                {/* Left Content */}
                <div>
                  <span className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-4 inline-block bg-indigo-50 px-3 py-1 rounded-full">PAYROLL</span>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-5 leading-[1.15]">
                    Automate Payroll, Ensure Compliance
                  </h3>
                  <p className="text-slate-600 text-base leading-relaxed mb-8 max-w-lg">
                    Process salaries, calculate taxes, and stay compliant with all statutory requirements — all from a single platform. Save time, reduce errors and build trust with your team.
                  </p>
                  
                  <ul className="space-y-4 mb-10">
                    {[
                      'Automated salary calculation',
                      'PF, ESIC, PT, TDS & more',
                      'Payslip generation & distribution',
                      'Statutory reports & compliance',
                      'Custom salary structures'
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3.5">
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm font-semibold text-slate-700">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-4">
                    <Link href="/contact" className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5">
                      Request Demo
                    </Link>
                    <Link href="#contact" className="px-7 py-3.5 bg-white text-indigo-600 border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 font-bold text-sm rounded-xl transition-all shadow-sm">
                      Learn More
                    </Link>
                  </div>
                </div>

                {/* Right Mockup */}
                <div className="relative">
                  {/* Decorative background blur */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] h-[110%] bg-gradient-to-tr from-indigo-100 to-indigo-50 rounded-full blur-3xl opacity-50 -z-10"></div>
                  
                  <div className="bg-white rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden transform transition-transform duration-700 group-hover:-translate-y-1">
                    {/* Mockup Header */}
                    <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
                      <div className="flex items-center gap-2.5">
                        <img src="/WorkAxis-logo-HRMS.png" alt="WorkAxis Logo" className="h-5 w-auto" />
                        <span className="text-sm font-extrabold text-slate-900 tracking-tight">WorkAxis</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                         <span className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer transition-colors">
                           April 2025 <ChevronDown className="w-3 h-3" />
                         </span>
                      </div>
                    </div>
                    
                    {/* Mockup Body */}
                    <div className="flex flex-col sm:flex-row">
                      {/* Sidebar */}
                      <div className="hidden sm:block w-1/4 min-w-[140px] border-r border-slate-100 p-3 space-y-1.5 bg-slate-50/50">
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><SlidersHorizontal className="w-3.5 h-3.5" /> Dashboard</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><Users className="w-3.5 h-3.5" /> Employees</div>
                        <div className="text-[11px] font-semibold text-indigo-700 bg-indigo-50/80 rounded-lg flex items-center gap-2.5 p-2 shadow-sm border border-indigo-100/50"><CreditCard className="w-3.5 h-3.5" /> Payroll</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><ShieldCheck className="w-3.5 h-3.5" /> Compliance</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><Activity className="w-3.5 h-3.5" /> Reports</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors mt-4"><Smile className="w-3.5 h-3.5" /> Settings</div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 p-5 bg-white">
                        <h4 className="text-sm font-bold text-slate-900 mb-4">Payroll Overview</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                           <div className="border border-slate-100 rounded-xl p-3 bg-white shadow-sm hover:border-indigo-100 transition-colors">
                             <div className="text-[10px] font-medium text-slate-500 mb-1.5">Total Employees</div>
                             <div className="text-sm font-extrabold text-slate-900">248</div>
                           </div>
                           <div className="border border-slate-100 rounded-xl p-3 bg-white shadow-sm hover:border-indigo-100 transition-colors">
                             <div className="text-[10px] font-medium text-slate-500 mb-1.5">Total Gross Salary</div>
                             <div className="text-sm font-extrabold text-slate-900">₹ 42,80,000</div>
                           </div>
                           <div className="border border-slate-100 rounded-xl p-3 bg-white shadow-sm hover:border-indigo-100 transition-colors">
                             <div className="text-[10px] font-medium text-slate-500 mb-1.5">Total Deductions</div>
                             <div className="text-sm font-extrabold text-slate-900">₹ 8,12,000</div>
                           </div>
                           <div className="border border-slate-100 rounded-xl p-3 bg-white shadow-sm hover:border-indigo-100 transition-colors">
                             <div className="text-[10px] font-medium text-slate-500 mb-1.5">Net Salary</div>
                             <div className="text-sm font-extrabold text-slate-900">₹ 34,60,000</div>
                           </div>
                        </div>
                        
                        <h4 className="text-xs font-bold text-slate-900 mb-3">Salary Details</h4>
                        <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white flex flex-col h-[180px]">
                           {/* Header */}
                           <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-100 text-slate-600 text-[11px] font-semibold z-10 relative">
                             <div className="px-4 py-2.5">Employee</div>
                             <div className="px-4 py-2.5">Gross Salary</div>
                             <div className="px-4 py-2.5">Deductions</div>
                             <div className="px-4 py-2.5">Net Salary</div>
                           </div>
                           
                           {/* Scrolling Body */}
                           <div className="flex-1 overflow-hidden relative">
                             {/* The inner div contains two identical sets of rows. We animate it up by exactly half its height (-50%), then it instantly resets to 0%, creating a seamless loop. */}
                             <motion.div
                               className="absolute w-full"
                               animate={{ y: ["0%", "-50%"] }}
                               transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                               whileHover={{ animationPlayState: "paused" }}
                             >
                               {[...Array(2)].map((_, i) => (
                                 <div key={i} className="w-full">
                                   {[
                                     { name: 'Amit Sharma', gross: '₹ 45,000', ded: '₹ 8,500', net: '₹ 36,500' },
                                     { name: 'Neha Patil', gross: '₹ 38,000', ded: '₹ 7,200', net: '₹ 30,800' },
                                     { name: 'Rohit Chauhan', gross: '₹ 42,000', ded: '₹ 8,000', net: '₹ 34,000' },
                                     { name: 'Sneha More', gross: '₹ 50,000', ded: '₹ 9,800', net: '₹ 40,200' },
                                     { name: 'Kiran Desai', gross: '₹ 55,000', ded: '₹ 11,000', net: '₹ 44,000' }
                                   ].map((emp, j) => (
                                     <div key={j} className="grid grid-cols-4 text-[11px] border-b border-slate-100/50 hover:bg-slate-50 transition-colors bg-white">
                                       <div className="px-4 py-3 font-semibold text-slate-800">{emp.name}</div>
                                       <div className="px-4 py-3 text-slate-600">{emp.gross}</div>
                                       <div className="px-4 py-3 text-slate-600">{emp.ded}</div>
                                       <div className="px-4 py-3 font-bold text-slate-900">{emp.net}</div>
                                     </div>
                                   ))}
                                 </div>
                               ))}
                             </motion.div>
                           </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 3-column feature row */}
              <div className="mt-12 lg:mt-16 bg-slate-50/50 rounded-2xl py-6 sm:py-10 border border-slate-100/50 overflow-hidden relative">
                {/* Gradient fades for smooth edges */}
                <div className="absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-slate-50/50 to-transparent z-10 pointer-events-none"></div>
                <div className="absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-slate-50/50 to-transparent z-10 pointer-events-none"></div>
                
                <div className="flex w-max animate-marquee hover:[animation-play-state:paused] items-center">
                  {[...Array(2)].map((_, idx) => (
                    <div key={idx} className="flex gap-8 sm:gap-12 px-6 sm:px-12 items-center">
                      <div className="text-left w-[280px] shrink-0 border-l border-slate-100 pl-6 first:border-0 first:pl-0">
                        <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-2">Stay Compliant</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">Automate statutory calculations and filings.</p>
                      </div>
                      <div className="text-left w-[280px] shrink-0 border-l border-slate-100 pl-12">
                        <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                          <Clock className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-2">Save Time</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">Reduce manual work and errors.</p>
                      </div>
                      <div className="text-left w-[280px] shrink-0 border-l border-slate-100 pl-12">
                        <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                          <Heart className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-2">Build Trust</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">On-time payments and transparent payslips.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* --- ATTENDANCE SPOTLIGHT SECTION --- */}
            <div className="mt-20 lg:mt-24 bg-white border border-slate-100 rounded-[2rem] p-8 lg:p-12 shadow-[0_0_40px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden group">
              <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
                {/* Left Content */}
                <div>
                  <span className="text-xs font-bold text-indigo-600 tracking-widest uppercase mb-4 inline-block bg-indigo-50 px-3 py-1 rounded-full">ATTENDANCE & GEO-FENCING</span>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-5 leading-[1.15]">
                    Track Attendance, Anywhere
                  </h3>
                  <p className="text-slate-600 text-base leading-relaxed mb-8 max-w-lg">
                    Use geo-fencing, biometric or mobile check-ins to track attendance in real-time. Ensure your team is where they need to be, when they need to be.
                  </p>
                  
                  <ul className="space-y-4 mb-10">
                    {[
                      'Geo-fencing & location tracking',
                      'Multiple check-in methods (web/mobile/biometric)',
                      'Shift & schedule management',
                      'Late coming & early leaving alerts',
                      'Detailed attendance reports'
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3.5">
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm font-semibold text-slate-700">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-4">
                    <Link href="/contact" className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5">
                      Request Demo
                    </Link>
                    <Link href="#contact" className="px-7 py-3.5 bg-white text-indigo-600 border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 font-bold text-sm rounded-xl transition-all shadow-sm">
                      Learn More
                    </Link>
                  </div>
                </div>

                {/* Right Mockup */}
                <div className="relative">
                  {/* Decorative background blur */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] h-[110%] bg-gradient-to-tr from-indigo-100 to-indigo-50 rounded-full blur-3xl opacity-50 -z-10"></div>
                  
                  <div className="bg-white rounded-2xl shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden transform transition-transform duration-700 group-hover:-translate-y-1">
                    {/* Mockup Header */}
                    <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
                      <div className="flex items-center gap-2.5">
                        <img src="/WorkAxis-logo-HRMS.png" alt="WorkAxis Logo" className="h-5 w-auto" />
                        <span className="text-sm font-extrabold text-slate-900 tracking-tight">WorkAxis</span>
                      </div>
                    </div>
                    
                    {/* Mockup Body */}
                    <div className="flex flex-col sm:flex-row">
                      {/* Sidebar */}
                      <div className="hidden sm:block w-1/4 min-w-[140px] border-r border-slate-100 p-3 space-y-1.5 bg-slate-50/50">
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><SlidersHorizontal className="w-3.5 h-3.5" /> Dashboard</div>
                        <div className="text-[11px] font-semibold text-indigo-700 bg-indigo-50/80 rounded-lg flex items-center gap-2.5 p-2 shadow-sm border border-indigo-100/50"><ShieldCheck className="w-3.5 h-3.5" /> Attendance</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><Calendar className="w-3.5 h-3.5" /> Leave</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors"><CreditCard className="w-3.5 h-3.5" /> Payroll</div>
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-100 transition-colors mt-4"><Smile className="w-3.5 h-3.5" /> Settings</div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 p-5 bg-white">
                        <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-sm mb-4">
                          <h4 className="text-xs font-bold text-slate-900 mb-1">Attendance Today</h4>
                          <p className="text-[10px] text-slate-500 mb-3">Thu, 17 Apr 2025</p>
                          <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                             <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                 <Clock className="w-4 h-4" />
                               </div>
                               <div>
                                 <div className="text-[10px] text-slate-500">Check In</div>
                                 <div className="text-sm font-bold text-emerald-600">09:12 AM</div>
                               </div>
                             </div>
                             <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-md">On Time</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-sm">
                             <h4 className="text-xs font-bold text-slate-900 mb-3">Live Location</h4>
                             <div className="bg-slate-100 rounded-lg h-24 relative overflow-hidden flex items-center justify-center border border-slate-200">
                               <Map className="w-24 h-24 text-slate-300 absolute opacity-50" />
                               <MapPin className="w-6 h-6 text-indigo-600 relative z-10" />
                               <div className="absolute bottom-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded shadow-sm border border-slate-200 text-[9px] flex items-center gap-1.5 z-10">
                                 <MapPin className="w-2.5 h-2.5 text-emerald-600" />
                                 <div>
                                   <span className="font-bold text-slate-800">Office Premises</span>
                                   <span className="block text-slate-500">Within Geo-fence</span>
                                 </div>
                               </div>
                             </div>
                          </div>

                          <div className="border border-slate-100 rounded-xl p-4 bg-white shadow-sm">
                             <h4 className="text-xs font-bold text-slate-900 mb-3">Today's Summary</h4>
                             <div className="space-y-2.5 text-[10px]">
                               <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div><span className="text-slate-600">Present</span></div>
                                 <span className="font-bold text-slate-900">42</span>
                               </div>
                               <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div><span className="text-slate-600">Absent</span></div>
                                 <span className="font-bold text-rose-600">3</span>
                               </div>
                               <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div><span className="text-slate-600">Late</span></div>
                                 <span className="font-bold text-amber-600">2</span>
                               </div>
                               <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div><span className="text-slate-600">Work From Home</span></div>
                                 <span className="font-bold text-slate-900">5</span>
                               </div>
                             </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 3-column feature row */}
              <div className="mt-12 lg:mt-16 bg-indigo-50/50 rounded-2xl py-6 sm:py-10 border border-indigo-100/50 overflow-hidden relative">
                {/* Gradient fades for smooth edges */}
                <div className="absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-indigo-50/50 to-transparent z-10 pointer-events-none"></div>
                <div className="absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-indigo-50/50 to-transparent z-10 pointer-events-none"></div>
                
                <div className="flex w-max animate-marquee hover:[animation-play-state:paused] items-center">
                  {[...Array(2)].map((_, idx) => (
                    <div key={idx} className="flex gap-8 sm:gap-12 px-6 sm:px-12 items-center">
                      <div className="text-left w-[280px] shrink-0 border-l border-indigo-100 pl-6 first:border-0 first:pl-0">
                        <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-indigo-100">
                          <MapPin className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-2">Real-time Tracking</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">Know where your team is at all times.</p>
                      </div>
                      <div className="text-left w-[280px] shrink-0 border-l border-indigo-100 pl-12">
                        <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-indigo-100">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-2">Better Discipline</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">Reduce proxy & false check-ins.</p>
                      </div>
                      <div className="text-left w-[280px] shrink-0 border-l border-indigo-100 pl-12">
                        <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center mb-4 shadow-sm border border-indigo-100">
                          <Wallet className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900 mb-2">Accurate Payroll</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">Get correct working hours for salary processing.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* --- LIGHT BLUE CTA BANNER WITH DASHBOARD SHOWCASE --- */}
            <div className="mt-20 lg:mt-24 bg-gradient-to-r from-indigo-50/90 via-indigo-50/80 to-indigo-100/70 rounded-[2rem] p-8 sm:p-12 border border-indigo-100/80 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10 shadow-sm">
              
              {/* Left Content */}
              <div className="lg:max-w-md text-left z-10">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
                  A complete HR solution for modern businesses.
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-8">
                  Whether you have 50 employees or 5000, WorkAxis scales with your needs.
                </p>
                
                {user ? (
                  <Link
                    href={getPortalHref()}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all inline-flex items-center gap-2"
                  >
                    Go to Dashboard <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    href="/auth/register"
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all inline-flex items-center gap-2"
                  >
                    Get Started
                  </Link>
                )}
              </div>

              {/* Right Mockup Graphic Showcase */}
              <div className="relative w-full lg:w-1/2 flex items-center justify-center lg:justify-end">
                <div className="relative flex items-end gap-3 sm:gap-4 max-w-full">
                  
                  {/* Mobile Device Mockup */}
                  <div className="w-24 sm:w-32 bg-slate-900 p-1.5 rounded-[1.2rem] shadow-xl border border-slate-700 shrink-0 z-20 transform -rotate-3 hover:rotate-0 transition-transform">
                    <div className="bg-white rounded-lg p-2 overflow-hidden text-[9px] font-sans space-y-1.5">
                      <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                        <span className="font-bold text-slate-800">WorkAxis</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                      </div>
                      <div className="bg-indigo-50 p-1.5 rounded text-indigo-700 font-medium">
                        <div>Good Morning</div>
                        <div className="font-bold text-[10px]">Priya</div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8px] bg-slate-50 p-1 rounded">
                          <span>Present</span>
                          <span className="text-emerald-600 font-bold">100%</span>
                        </div>
                        <div className="flex justify-between text-[8px] bg-slate-50 p-1 rounded">
                          <span>Tasks</span>
                          <span className="text-indigo-600 font-bold">3 New</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Laptop Mockup */}
                  <div className="w-full sm:w-[380px] bg-slate-900 p-2 sm:p-2.5 rounded-xl shadow-2xl border border-slate-700 z-10">
                    {/* Top Laptop Notch */}
                    <div className="flex items-center justify-between px-2 pb-1.5">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                      </div>
                      <div className="text-[9px] text-slate-400 font-mono">app.workaxis.com</div>
                    </div>

                    {/* Screen Content */}
                    <div className="bg-white rounded-lg p-3 sm:p-4 text-slate-800 font-sans shadow-inner">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <img src="/WorkAxis-logo-HRMS.png" alt="Logo" className="h-3.5 w-auto" />
                          <span className="text-xs font-bold text-slate-900">WorkAxis HR</span>
                        </div>
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-semibold">Active</span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mb-2.5">
                        <div className="bg-indigo-50/60 p-1.5 rounded border border-indigo-100">
                          <div className="text-[9px] text-slate-500">Total Staff</div>
                          <div className="text-xs font-bold text-slate-900">1,248</div>
                        </div>
                        <div className="bg-emerald-50/60 p-1.5 rounded border border-emerald-100">
                          <div className="text-[9px] text-slate-500">Attendance</div>
                          <div className="text-xs font-bold text-emerald-600">98.4%</div>
                        </div>
                        <div className="bg-indigo-50/60 p-1.5 rounded border border-indigo-100">
                          <div className="text-[9px] text-slate-500">Payroll</div>
                          <div className="text-xs font-bold text-indigo-600">Processed</div>
                        </div>
                      </div>

                      {/* Mini Data Rows */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[9px] bg-slate-50 p-1.5 rounded">
                          <span className="font-medium text-slate-700">Salary Payouts</span>
                          <span className="text-emerald-600 font-bold">Done</span>
                        </div>
                        <div className="flex items-center justify-between text-[9px] bg-slate-50 p-1.5 rounded">
                          <span className="font-medium text-slate-700">Leave Approvals</span>
                          <span className="text-indigo-600 font-bold">2 Pending</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </section>

        {/* --- ABOUT SECTION --- */}
        <section id="about" className="py-20 bg-slate-50 relative border-t border-slate-200/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto"
            >
              <span className="text-sm font-bold text-indigo-600 tracking-widest uppercase mb-4 inline-block bg-indigo-100/50 px-4 py-1.5 rounded-full">About Us</span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl mb-6">
                A Professional HRMS Designed for Your Growth
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                WorkAxis is more than just software. It’s your complete, professional HR Management System built to simplify operations, engage employees, and empower your HR team to focus on what truly matters: your people. We believe in providing an enterprise-grade experience tailored to modern, dynamic businesses.
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-[#0f172a] text-slate-300 py-16 relative overflow-hidden">
        {/* Subtle background pattern/gradient */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-800/40 via-transparent to-transparent pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Top Section: Logo & Newsletter */}
          <div className="flex flex-col lg:flex-row justify-between items-center border-b border-slate-800/80 pb-10 mb-12 gap-8 lg:gap-12">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, type: "spring", bounce: 0.5 }}
              viewport={{ once: false, margin: "-10px" }}
              className="flex items-center gap-3"
            >
              <div className="bg-white p-2 rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                <img src="/WorkAxis-logo-HRMS.png" alt="WorkAxis Logo" className="h-7 w-auto" />
              </div>
              <span className="text-3xl font-extrabold text-white tracking-tight">WorkAxis</span>
            </motion.div>
          </div>

          {/* Main Links Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-x-8 gap-y-12">
            
            {/* Features Column (Takes up more space) */}
            <div className="col-span-2 xl:col-span-2">
              <h4 className="text-white font-bold text-lg mb-6">Features</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                {[
                  'Payroll', 'Attendance & Geo-fencing', 'Leave Management', 
                  'Onboarding', 'Timesheet', 'Helpdesk', 
                  'Engagement Survey', 'Holiday Management'
                ].map(feature => (
                  <Link key={feature} href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-slate-600"></span> {feature}
                  </Link>
                ))}
              </div>
            </div>

            {/* Solutions Column */}
            <div>
              <h4 className="text-white font-bold text-lg mb-6">Solutions</h4>
              <ul className="space-y-3">
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">For CHRO</Link></li>
                <li>
                  <button 
                    onClick={(e) => { e.preventDefault(); setIsContactModalOpen(true); }}
                    className="text-sm text-slate-400 hover:text-indigo-400 transition-colors text-left"
                  >
                    Contact Us
                  </button>
                </li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">Employee</Link></li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">CXO</Link></li>
                <li className="pt-2"><h5 className="text-white font-bold text-base mb-3 mt-2">WorkAxis Labs</h5></li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">InboxForHR™</Link></li>
              </ul>
            </div>

            {/* Resources Column */}
            <div>
              <h4 className="text-white font-bold text-lg mb-6">Resources</h4>
              <ul className="space-y-3">
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">HR Blogs</Link></li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">HR Commune™</Link></li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">Guides</Link></li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">HR Glossary</Link></li>
                <li><Link href="/login" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">Templates</Link></li>
              </ul>
            </div>

            {/* Connect & Trust Column */}
            <div className="col-span-2 md:col-span-4 xl:col-span-1 flex flex-col md:flex-row xl:flex-col justify-between xl:justify-start gap-8">
              <div>
                <h4 className="text-white font-bold text-lg mb-6">Connect With Us</h4>
                <div className="flex items-center gap-4">
                  <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all">
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-400 hover:text-white hover:border-indigo-400 transition-all">
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-pink-600 hover:text-white hover:border-pink-600 transition-all">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-700 hover:text-white hover:border-indigo-700 transition-all">
                    <Linkedin className="w-4 h-4" />
                  </a>
                </div>
              </div>

            </div>

          </div>

          {/* Bottom Bar */}
          <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} WorkAxis. All rights reserved.</p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</Link>
              <Link href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</Link>
              <Link href="#" className="hover:text-indigo-400 transition-colors">Cookie Policy</Link>
              <Link href="#" className="hover:text-indigo-400 transition-colors">Security</Link>
            </div>
          </div>
        </div>
      </footer>
      {/* Contact Us Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsContactModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 sm:p-8 animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setIsContactModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Contact Us</h3>
            <p className="text-sm text-slate-500 mb-6">Fill out the form below and our team will get in touch with you shortly.</p>
            
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsContactModalOpen(false); alert('Your request has been submitted successfully!'); }}>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Organization Name</label>
                <input required type="text" pattern="^[a-zA-Z\s\.\,\-]+$" title="Please enter a valid organization name using only letters and spaces." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm" placeholder="e.g. Acme Corp" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Team Size</label>
                <select required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm text-slate-700">
                  <option value="">Select size...</option>
                  <option value="1-10">1-10 Employees</option>
                  <option value="11-50">11-50 Employees</option>
                  <option value="51-200">51-200 Employees</option>
                  <option value="201-500">201-500 Employees</option>
                  <option value="500+">500+ Employees</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Official Organization Email ID</label>
                <input required type="email" pattern="^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$" title="Please enter a valid email address." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm" placeholder="name@company.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mobile No.</label>
                <input required type="tel" pattern="^[0-9]{10}$" maxLength="10" onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }} title="Please enter a valid 10-digit phone number." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm" placeholder="1234567890" />
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm shadow-indigo-600/20 transition-all hover:-translate-y-0.5">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

