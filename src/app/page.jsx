'use client';

import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/context/SessionContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Menu, X, ChevronLeft, ChevronRight,
  Facebook, Twitter, Instagram, Linkedin 
} from 'lucide-react';

const FEATURE_LIST = [
  {
    name: "Payroll",
    image: "/images/payroll_mgnt.jpg",
    alt: "Payroll Management Dashboard",
    description: "Automate salary processing, tax deductions, and statutory compliance with ease."
  },
  {
    name: "Employee Management",
    image: "/images/emp_mgnt.jpg",
    alt: "Employee Directory & Records",
    description: "Manage employee records, directories, profiles, and team org charts with ease."
  },
  {
    name: "Shift Management",
    image: "/images/shift_mgnt.jpg",
    alt: "Shift Roster & Scheduling",
    description: "Smart shift rosters, rota allocation, and flexible workforce scheduling."
  },
  {
    name: "Payslip Management",
    image: "/images/payslip_mgnt.jpg",
    alt: "Payslips & Tax Documents",
    description: "Automated digital payslip generation, instant downloads, and secure employee access."
  },
  {
    name: "Leave Management",
    image: "/images/leave_mgnt.jpg",
    alt: "Leave Tracking & Approvals",
    description: "Streamlined leave requests, balance tracking, approvals, and custom holiday policies."
  },
  {
    name: "Attendance Management",
    image: "/images/attendance_mgnt.jpg",
    alt: "Real-time Attendance Tracking",
    description: "Real-time clock-in tracking, geolocation check-ins, biometric sync, and instant reports."
  },
  {
    name: "Reimbursement Management",
    image: "/images/reimbursement_mgnt.jpg",
    alt: "Expense Claims & Reimbursements",
    description: "Frictionless expense claims, receipt attachments, policy checks, and rapid settlement."
  },
  {
    name: "Holiday Management",
    image: "/images/holiday_mgnt.jpg",
    alt: "Holiday Calendar & Observances",
    description: "Plan and customize regional, national, and company-wide holiday schedules."
  }
];

export default function LandingPage() {
  const { user, loading } = useSession();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [activeFeatureTab, setActiveFeatureTab] = useState(0);
  const [isPagePreloading, setIsPagePreloading] = useState(true);
  const [isCarouselInView, setIsCarouselInView] = useState(false);

  const scrollContainerRef = useRef(null);
  const featureNavRef = useRef(null);
  const carouselSectionRef = useRef(null);
  const isPausedRef = useRef(false);
  const pauseTimeoutRef = useRef(null);
  const activeFeatureTabRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const scrollRafRef = useRef(null);

  const portalHref = useMemo(() => {
    if (!user) return '/login';
    const role = user.role?.toLowerCase();
    if (role === 'admin' || role === 'hr') return '/payroll/employees';
    if (role === 'employee') return '/attendance';
    if (role === 'supervisor') return '/payroll/attendance';
    if (role === 'attendance_only') return '/payroll/attendance';
    if (user.isSales) return '/sales-dashboard/accounts';
    return '/payroll/employees';
  }, [user]);

  // Auto-redirect if already logged in
  useEffect(() => {
    if (user && !loading) {
      router.push(portalHref);
    }
  }, [user, loading, router, portalHref]);

  // Lock body scroll during preloader or modal open
  useEffect(() => {
    if (isPagePreloading || isContactModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isPagePreloading, isContactModalOpen]);

  // Handle Escape key to close modal or mobile menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isContactModalOpen) setIsContactModalOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isContactModalOpen, mobileMenuOpen]);

  // Preloader timeout for smooth presentation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPagePreloading(false);
    }, 1400);
    return () => clearTimeout(timer);
  }, []);

  // Preload non-first carousel images during idle time to eliminate carousel delay while keeping initial load fast
  useEffect(() => {
    const preloadRest = () => {
      FEATURE_LIST.slice(1).forEach((item) => {
        const img = new window.Image();
        img.src = item.image;
      });
    };

    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        const handle = window.requestIdleCallback(preloadRest, { timeout: 2000 });
        return () => window.cancelIdleCallback(handle);
      } else {
        const timer = setTimeout(preloadRest, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  // Track if carousel section is visible to save CPU & avoid background running
  useEffect(() => {
    const el = carouselSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsCarouselInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsCarouselInView(entry.isIntersecting);
      },
      { rootMargin: '100px 0px', threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Synchronize ref with state
  useEffect(() => {
    activeFeatureTabRef.current = activeFeatureTab;
  }, [activeFeatureTab]);

  // Keep horizontal navbar tab centered and highlighted smoothly
  useEffect(() => {
    const navContainer = featureNavRef.current;
    if (!navContainer) return;
    const navTab = navContainer.children[activeFeatureTab];
    if (navTab) {
      const targetScroll = navTab.offsetLeft - (navContainer.offsetWidth / 2) + (navTab.offsetWidth / 2);
      navContainer.scrollTo({
        left: Math.max(0, targetScroll),
        behavior: 'smooth'
      });
    }
  }, [activeFeatureTab]);

  // Smooth programmatic scroll to feature card with pause safety
  const scrollToFeatureCard = useCallback((idx, smooth = true) => {
    isPausedRef.current = true;
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, 3000);

    isProgrammaticScrollRef.current = true;
    activeFeatureTabRef.current = idx;
    setActiveFeatureTab(idx);

    const container = scrollContainerRef.current;
    if (container) {
      const targetCard = container.children[idx];
      const targetLeft = targetCard ? targetCard.offsetLeft : idx * container.clientWidth;
      container.scrollTo({
        left: targetLeft,
        behavior: smooth ? 'smooth' : 'auto'
      });
    }

    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 450);
  }, []);

  // Auto-scroll through feature images when visible, pausing on user interaction
  useEffect(() => {
    if (!isCarouselInView) return;

    const timer = setInterval(() => {
      if (isPausedRef.current) return;
      if (typeof document !== 'undefined' && document.hidden) return;

      const container = scrollContainerRef.current;
      if (!container) return;

      const nextIdx = (activeFeatureTabRef.current + 1) % FEATURE_LIST.length;
      scrollToFeatureCard(nextIdx, true);
    }, 3000);

    return () => clearInterval(timer);
  }, [isCarouselInView, scrollToFeatureCard]);

  // Hardware-optimized scroll handler with rAF (skips during programmatic scrolling)
  const handleHorizontalScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;

    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (container) {
        const scrollLeft = container.scrollLeft;
        const cardWidth = container.clientWidth;
        if (cardWidth > 0) {
          const newIdx = Math.round(scrollLeft / cardWidth);
          if (newIdx >= 0 && newIdx < FEATURE_LIST.length && newIdx !== activeFeatureTabRef.current) {
            activeFeatureTabRef.current = newIdx;
            setActiveFeatureTab(newIdx);
          }
        }
      }
      scrollRafRef.current = null;
    });
  }, []);

  const handleMouseEnter = () => {
    isPausedRef.current = true;
  };

  const handleMouseLeave = () => {
    isPausedRef.current = false;
  };

  const handleTouchStart = () => {
    isPausedRef.current = true;
  };

  const handleTouchEnd = () => {
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 flex flex-col selection:bg-indigo-100 selection:text-indigo-900 overflow-x-clip">
      {/* --- PAGE PRELOADER --- */}
      <AnimatePresence>
        {isPagePreloading && (
          <motion.div
            key="workaxis-preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.45, ease: 'easeInOut' } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05030a] select-none overflow-hidden px-4 gpu-accelerated"
          >
            {/* Center Background Composition: Glow & Concentric Radar Rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] rounded-full bg-[radial-gradient(circle,_rgba(147,51,234,0.32)_0%,_rgba(99,102,241,0.12)_45%,_transparent_70%)] blur-2xl" />
              <div className="absolute w-[250px] h-[250px] sm:w-[310px] sm:h-[310px] rounded-full border border-purple-400/25" />
            </div>

            {/* Central Squircle Icon Container */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-[28px] sm:rounded-[32px] bg-gradient-to-b from-[#261b44]/90 to-[#150f2a]/95 border border-purple-400/35 shadow-[0_0_40px_rgba(147,51,234,0.35),inset_0_1px_1px_rgba(255,255,255,0.18)] backdrop-blur-xl flex items-center justify-center mb-5"
            >
              <img
                src="/images/workaxis_w_clean.png"
                alt="WorkAxis"
                width={56}
                height={56}
                decoding="async"
                className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_4px_12px_rgba(79,70,229,0.4)]"
              />
            </motion.div>

            {/* Glowing Accent Dot */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.3 }}
              className="relative z-10 w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_14px_rgba(192,132,252,1)] mb-4"
            />

            {/* Brand Title */}
            <motion.h2
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="relative z-10 text-white font-bold tracking-[0.38em] sm:tracking-[0.45em] text-lg sm:text-xl uppercase select-none text-center pl-[0.38em] sm:pl-[0.45em]"
            >
              WORKAXIS
            </motion.h2>

            {/* Subtitle Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.4 }}
              className="relative z-10 text-purple-300/80 font-medium tracking-[0.25em] sm:tracking-[0.32em] text-[10px] sm:text-xs uppercase mt-2.5 text-center pl-[0.25em] sm:pl-[0.32em]"
            >
              Synture Solutions
            </motion.p>

            {/* Progress Bar Container */}
            <div className="relative z-10 w-60 sm:w-72 h-1 bg-white/10 rounded-full overflow-hidden mt-8">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.25, ease: "easeInOut" }}
                className="h-full bg-gradient-to-r from-purple-500 via-indigo-400 to-purple-300 shadow-[0_0_14px_rgba(168,85,247,0.9)] rounded-full"
              />
            </div>

            {/* Caption Text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="relative z-10 text-slate-400/70 text-xs italic font-light mt-3.5 tracking-wide text-center"
            >
              Empowering modern workforce experiences...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- STICKY NAVBAR --- */}
      <header className="sticky top-0 z-50 w-full bg-[#1A0033]/95 backdrop-blur-md border-b border-white/10 gpu-accelerated">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link href="/" className="hover:text-white transition-colors">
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
              className="hover:text-white transition-colors cursor-pointer"
            >
              Features
            </a>

            <Link href="/pricing" className="hover:text-white transition-colors">
              Pricing
            </Link>
            <a 
              href="#about" 
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('about');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About
            </a>
            <button 
              onClick={(e) => { e.preventDefault(); setIsContactModalOpen(true); }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {loading ? (
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            ) : user ? (
              <Link
                href={portalHref}
                className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-full transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="text-sm font-medium text-white hover:text-slate-200 px-3 py-2 rounded-full transition-all"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="relative group inline-flex items-center justify-center p-[2px] rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.7),0_0_35px_rgba(168,85,247,0.5)] shadow-md cursor-pointer"
                >
                  <span className="absolute inset-[-200%] bg-[conic-gradient(from_0deg,#e2e8f0_0%,#fff_25%,#c084fc_50%,#fff_75%,#e2e8f0_100%)] animate-border-shine opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute inset-0 rounded-full bg-white/30 group-hover:opacity-0 transition-opacity duration-300" />
                  <span className="relative z-10 px-5 py-2 text-sm font-semibold text-[#1A0033] bg-white group-hover:bg-slate-50 rounded-full transition-colors block">
                    Get Started
                  </span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 focus:outline-none ml-auto"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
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

              <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">
                Pricing
              </Link>
              <a 
                href="#about" 
                onClick={(e) => { 
                  e.preventDefault(); 
                  setMobileMenuOpen(false); 
                  const el = document.getElementById('about');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }} 
                className="hover:text-indigo-600 py-1 cursor-pointer"
              >
                About
              </a>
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
              {user ? (
                <Link
                  href={portalHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl shadow"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 rounded-xl border border-slate-200"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl shadow"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* --- HERO SECTION --- */}
      <main className="flex-1 flex flex-col">
        <section className="w-full bg-gradient-to-b from-[#1A0033] via-[#7F00FF] to-[#B875FF] pt-8 sm:pt-10 lg:pt-12 pb-8 sm:pb-10 lg:pb-12 relative overflow-hidden flex items-center justify-center min-h-[500px] lg:min-h-[560px]">
          
          {/* Backdrop Illustration */}
          <div className="absolute inset-0 flex items-end justify-center pointer-events-none select-none z-0 overflow-hidden">
            <div className="absolute w-[600px] sm:w-[900px] h-[350px] sm:h-[450px] bg-purple-400/20 blur-[100px] rounded-full bottom-0" />
            
            <img
              src="/images/HRMS-img.png"
              alt="WorkAxis HR Management Team"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              width={1376}
              height={768}
              className="w-full max-w-5xl h-auto object-contain object-bottom opacity-35 lg:opacity-40 scale-100 sm:scale-105 transform translate-y-6 sm:translate-y-8 filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            />

            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(26,0,51,0.72)_0%,_rgba(26,0,51,0.45)_55%,_rgba(127,0,255,0.12)_100%)]" />
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center -mt-6 sm:-mt-10 lg:-mt-12">
            
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.2] mb-3 sm:mb-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
              Run your workforce smarter<br />Grow your business faster
            </h1>
            
            <p className="w-full max-w-5xl mx-auto text-center text-white text-xs sm:text-base lg:text-[17px] leading-relaxed mb-10 sm:mb-12 lg:mb-14 font-normal drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center space-y-0.5 px-2 sm:px-0">
              <span className="w-full text-center block">
                WorkAxis brings HR, attendance, payroll, performance, and employee management into one powerful workspace.
              </span>
              <span className="w-full text-center block">
                Simplify everyday operations, reduce manual work, and keep your workforce connected and organized.
              </span>
              <span className="w-full text-center block">
                Work smarter, manage better, and grow your business with confidence.
              </span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-4">
              <Link
                href="/auth/register"
                className="w-full sm:w-auto min-w-[155px] text-center px-5 py-2.5 sm:px-6 sm:py-2.5 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition-all text-sm sm:text-base shadow-xl hover:scale-[1.02]"
              >
                Get a free trial
              </Link>
              
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById('how-it-works');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto min-w-[155px] text-center px-5 py-2.5 sm:px-6 sm:py-2.5 bg-black hover:bg-neutral-900 text-white font-semibold transition-all text-sm sm:text-base shadow-xl border border-white/20 hover:border-white/40 hover:scale-[1.02] cursor-pointer"
              >
                See it in action
              </a>
            </div>
          </div>
        </section>

        {/* --- FEATURES PREVIEW SECTION --- */}
        <section 
          id="how-it-works" 
          ref={carouselSectionRef} 
          className="w-full bg-white border-t border-slate-100 py-24 relative"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            
            {/* Section Header */}
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
                Built for Every HR Need
              </h2>
              <p className="text-slate-500 text-base sm:text-lg leading-relaxed">
                WorkAxis brings all your HR operations together — so you can focus on what really matters: your people.
              </p>
            </div>

            {/* Horizontal Feature Navbar - contained strictly within this section */}
            <div className="relative py-3 mb-8 w-full max-w-5xl xl:max-w-6xl mx-auto">
              <div 
                ref={featureNavRef}
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                className="relative bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl shadow-sm sm:shadow-md shadow-slate-100/80 p-2 overflow-x-auto no-scrollbar flex items-center gap-1.5 sm:gap-2 scroll-smooth touch-pan-x overscroll-x-contain"
              >
                {FEATURE_LIST.map((item, idx) => {
                  const isActive = activeFeatureTab === idx;
                  return (
                    <button
                      key={idx}
                      id={`feature-nav-tab-${idx}`}
                      onClick={() => scrollToFeatureCard(idx, true)}
                      className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-2 shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#1A0033] text-white shadow-md shadow-purple-950/20 scale-[1.01]'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span
                        className={`rounded-full transition-all duration-200 ${
                          isActive
                            ? 'w-2 h-2 bg-purple-300 ring-2 ring-purple-400/40 animate-pulse'
                            : 'w-1.5 h-1.5 bg-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feature Showcase Carousel */}
            <div 
              className="w-full max-w-5xl xl:max-w-6xl mx-auto flex flex-col justify-between"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                ref={scrollContainerRef}
                onScroll={handleHorizontalScroll}
                className="relative flex overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white shadow-xl touch-pan-y overscroll-x-contain"
                style={{ 
                  scrollbarWidth: 'none', 
                  msOverflowStyle: 'none',
                  willChange: 'scroll-position',
                  contain: 'paint'
                }}
              >
                {FEATURE_LIST.map((item, idx) => (
                  <div
                    key={idx}
                    id={`feature-card-${idx}`}
                    data-feature-index={idx}
                    className="w-full shrink-0 snap-start snap-always"
                  >
                    {/* Large Showcase Image */}
                    <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] min-h-[340px] sm:min-h-[460px] lg:min-h-[520px] max-h-[620px] bg-slate-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading={idx === 0 ? "eager" : "lazy"}
                        fetchPriority={idx === 0 ? "high" : "low"}
                        decoding="async"
                        width={1600}
                        height={893}
                        className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-700"
                      />

                      {/* Dark gradient overlay for text & CTA contrast */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />

                      {/* Floating Title & "Learn more" CTA Button */}
                      <div className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 right-4 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 z-20">
                        <div className="max-w-md">
                          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-xs font-semibold tracking-wide uppercase mb-2">
                            Feature {idx + 1} of {FEATURE_LIST.length}
                          </span>
                          <h3 className="text-white text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight drop-shadow-sm">
                            {item.name}
                          </h3>
                          <p className="text-slate-200 text-xs sm:text-sm mt-1.5 leading-relaxed drop-shadow-sm line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        <Link
                          href={user ? portalHref : "/auth/register"}
                          className="self-start sm:self-auto px-5 py-2 sm:px-7 sm:py-3 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold text-xs sm:text-base rounded-xl shadow-lg shadow-purple-900/30 hover:shadow-purple-900/40 hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2 shrink-0 cursor-pointer"
                        >
                          Learn more <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Horizontal Navigation Controls: Dots & Arrows */}
              <div className="flex items-center justify-between pt-5 px-1">
                {/* Dot Indicators */}
                <div className="flex items-center gap-2">
                  {FEATURE_LIST.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      onClick={() => scrollToFeatureCard(dotIdx, true)}
                      aria-label={`Go to ${FEATURE_LIST[dotIdx].name}`}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        activeFeatureTab === dotIdx
                          ? 'w-8 bg-slate-900'
                          : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>

                {/* Prev / Next Arrows */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => scrollToFeatureCard(Math.max(0, activeFeatureTab - 1), true)}
                    disabled={activeFeatureTab === 0}
                    aria-label="Previous feature"
                    className="p-2.5 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => scrollToFeatureCard(Math.min(FEATURE_LIST.length - 1, activeFeatureTab + 1), true)}
                    disabled={activeFeatureTab === FEATURE_LIST.length - 1}
                    aria-label="Next feature"
                    className="p-2.5 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* --- LIGHT BLUE CTA BANNER WITH DASHBOARD SHOWCASE --- */}
            <div 
              className="mt-20 lg:mt-24 bg-gradient-to-r from-indigo-50/90 via-indigo-50/80 to-indigo-100/70 rounded-[2rem] p-6 sm:p-12 border border-indigo-100/80 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10 shadow-sm"
              style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 550px' }}
            >
              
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
                    href={portalHref}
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
                          <img 
                            src="/images/workaxis_icon_transparent.png" 
                            alt="Logo" 
                            width={14} 
                            height={14} 
                            loading="lazy" 
                            decoding="async" 
                            className="h-3.5 w-auto" 
                          />
                          <span className="text-xs font-bold text-slate-900">WorkAxis</span>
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
        <section 
          id="about" 
          className="py-20 bg-slate-50 relative border-t border-slate-200/60" 
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 320px' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              viewport={{ once: true, margin: "-50px" }}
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
      <footer 
        className="bg-[#0f172a] text-slate-300 py-16 relative overflow-hidden" 
        style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 480px' }}
      >
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-800/40 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Top Section: Logo */}
          <div className="flex flex-col lg:flex-row justify-between items-center border-b border-slate-800/80 pb-10 mb-12 gap-8 lg:gap-12">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              viewport={{ once: true }}
              className="flex items-center gap-3"
            >
              <div className="bg-white px-3 py-1.5 rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                <img 
                  src="/images/workaxis_logo_white_card.png" 
                  alt="WorkAxis" 
                  width={120} 
                  height={32} 
                  loading="lazy" 
                  decoding="async" 
                  className="h-7 sm:h-8 w-auto object-contain" 
                />
              </div>
            </motion.div>
          </div>

          {/* Main Links Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-x-8 gap-y-12">
            
            {/* Features Column */}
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
                    className="text-sm text-slate-400 hover:text-indigo-400 transition-colors text-left cursor-pointer"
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
                  <a href="#" aria-label="WorkAxis on Facebook" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all">
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a href="#" aria-label="WorkAxis on Twitter" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-400 hover:text-white hover:border-indigo-400 transition-all">
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a href="#" aria-label="WorkAxis on Instagram" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-pink-600 hover:text-white hover:border-pink-600 transition-all">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="#" aria-label="WorkAxis on LinkedIn" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-700 hover:text-white hover:border-indigo-700 transition-all">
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
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            onClick={() => setIsContactModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 sm:p-8 animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setIsContactModalOpen(false)}
              aria-label="Close contact modal"
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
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
                <input required type="tel" pattern="^[0-9]{10}$" maxLength={10} onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }} title="Please enter a valid 10-digit phone number." className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm" placeholder="1234567890" />
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm shadow-indigo-600/20 transition-all hover:-translate-y-0.5 cursor-pointer">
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
