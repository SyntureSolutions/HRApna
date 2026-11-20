'use client';

import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/context/SessionContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Menu, X, ChevronLeft, ChevronRight, ChevronDown,
  Facebook, Twitter, Instagram, Linkedin,
  AlertTriangle, CheckCircle2, FileCheck, Check, ShieldCheck,
  Play, ExternalLink,
  BookOpen, Tv, FileText, Mic, TrendingUp, Mail, Palmtree, CalendarClock, Download, Sparkles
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

const SYNTURE_LETTERS = "SYNTURE SOLUTIONS".split("");

export default function LandingPage() {
  const { user, loading } = useSession();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [resourcesDropdownOpen, setResourcesDropdownOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState('Resource Library');
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [activeFeatureTab, setActiveFeatureTab] = useState(0);
  const [isPagePreloading, setIsPagePreloading] = useState(true);
  const [isCarouselInView, setIsCarouselInView] = useState(true);
  const [syntureAnimKey, setSyntureAnimKey] = useState(0);
  const [isLetterAnimationActive, setIsLetterAnimationActive] = useState(false);
  const resourcesDropdownTimeoutRef = useRef(null);
  const resourcesMenuRef = useRef(null);
  const [demoForm, setDemoForm] = useState({
    fullName: '',
    email: '',
    employeeCount: '51 - 200 Employees',
    preferredTime: 'Afternoon (02:00 PM)'
  });
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  // Trigger letter-by-letter loading animation immediately when landing page reveals on refresh
  useEffect(() => {
    if (!isPagePreloading) {
      const timer = setTimeout(() => {
        setIsLetterAnimationActive(true);
        setSyntureAnimKey(prev => prev + 1);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isPagePreloading]);

  // Recurring gentle replay for SYNTURE SOLUTIONS letter-by-letter animation
  useEffect(() => {
    if (!isLetterAnimationActive) return;
    const timer = setInterval(() => {
      setSyntureAnimKey(prev => prev + 1);
    }, 6500);
    return () => clearInterval(timer);
  }, [isLetterAnimationActive]);

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setDemoSubmitted(true);
  };

  const scrollContainerRef = useRef(null);
  const featureNavRef = useRef(null);
  const carouselSectionRef = useRef(null);
  const isPausedRef = useRef(false);
  const pauseTimeoutRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const programmaticScrollTimeoutRef = useRef(null);
  const activeFeatureTabRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const scrollRafRef = useRef(null);

  // Resources dropdown mouse handlers with smooth debounce
  const handleResourcesMouseEnter = () => {
    if (resourcesDropdownTimeoutRef.current) {
      clearTimeout(resourcesDropdownTimeoutRef.current);
    }
    setResourcesDropdownOpen(true);
  };

  const handleResourcesMouseLeave = () => {
    resourcesDropdownTimeoutRef.current = setTimeout(() => {
      setResourcesDropdownOpen(false);
    }, 200);
  };

  const handleResourceItemClick = (resourceName) => {
    setResourcesDropdownOpen(false);
    setMobileMenuOpen(false);
    setSelectedResource(resourceName);
    setIsResourceModalOpen(true);
  };

  const handleSolutionItemClick = (type) => {
    setResourcesDropdownOpen(false);
    setMobileMenuOpen(false);
    if (type === 'performance') {
      const el = document.getElementById('demo');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      const el = document.getElementById('how-it-works');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      if (type === 'payroll') scrollToFeatureCard(0, true, true);
      else if (type === 'leave') scrollToFeatureCard(4, true, true);
      else if (type === 'attendance') scrollToFeatureCard(5, true, true);
      else if (type === 'statutory') scrollToFeatureCard(0, true, true);
    }
  };

  // Close resources dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (resourcesMenuRef.current && !resourcesMenuRef.current.contains(e.target)) {
        setResourcesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cleanup carousel & dropdown timers on unmount
  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (programmaticScrollTimeoutRef.current) clearTimeout(programmaticScrollTimeoutRef.current);
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
      if (resourcesDropdownTimeoutRef.current) clearTimeout(resourcesDropdownTimeoutRef.current);
    };
  }, []);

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
    if (isPagePreloading || isContactModalOpen || isResourceModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isPagePreloading, isContactModalOpen, isResourceModalOpen]);

  // Handle Escape key to close modal or mobile menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isContactModalOpen) setIsContactModalOpen(false);
        if (isResourceModalOpen) setIsResourceModalOpen(false);
        if (resourcesDropdownOpen) setResourcesDropdownOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isContactModalOpen, isResourceModalOpen, resourcesDropdownOpen, mobileMenuOpen]);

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

  // Track if carousel section is visible to optimize performance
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
      { rootMargin: '300px 0px', threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Synchronize ref with state
  useEffect(() => {
    activeFeatureTabRef.current = activeFeatureTab;
  }, [activeFeatureTab]);

  // Keep horizontal navbar tab centered and highlighted smoothly whenever activeFeatureTab changes
  useEffect(() => {
    const syncTabScroll = () => {
      const navContainer = featureNavRef.current;
      if (!navContainer) return;
      const navTab = document.getElementById(`feature-nav-tab-${activeFeatureTab}`) || navContainer.children[activeFeatureTab];
      if (navTab) {
        let tabOffset = navTab.offsetLeft;
        if (navTab.offsetParent !== navContainer) {
          const containerRect = navContainer.getBoundingClientRect();
          const tabRect = navTab.getBoundingClientRect();
          tabOffset = navContainer.scrollLeft + (tabRect.left - containerRect.left);
        }
        const targetScroll = tabOffset - (navContainer.clientWidth / 2) + (navTab.offsetWidth / 2);

        navContainer.scrollTo({
          left: Math.max(0, targetScroll),
          behavior: 'smooth'
        });
      }
    };

    syncTabScroll();
    const rafId = requestAnimationFrame(syncTabScroll);
    return () => cancelAnimationFrame(rafId);
  }, [activeFeatureTab]);

  // Smooth programmatic scroll to feature card with pause safety only for user interactions
  const scrollToFeatureCard = useCallback((idx, smooth = true, isUserAction = false) => {
    if (isUserAction) {
      isPausedRef.current = true;
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
      pauseTimeoutRef.current = setTimeout(() => {
        isPausedRef.current = false;
      }, 5000);
    }

    isProgrammaticScrollRef.current = true;
    if (programmaticScrollTimeoutRef.current) {
      clearTimeout(programmaticScrollTimeoutRef.current);
    }
    programmaticScrollTimeoutRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 900);

    activeFeatureTabRef.current = idx;
    setActiveFeatureTab(idx);

    const container = scrollContainerRef.current;
    if (container) {
      const targetCard = document.getElementById(`feature-card-${idx}`) || container.children[idx];
      let targetLeft = idx * container.clientWidth;
      if (targetCard && typeof targetCard.offsetLeft === 'number') {
        targetLeft = targetCard.offsetLeft;
      }
      container.scrollTo({
        left: targetLeft,
        behavior: smooth ? 'smooth' : 'auto'
      });
    }
  }, []);

  // Auto-scroll through feature images when visible, pausing temporarily on user interaction
  useEffect(() => {
    if (!isCarouselInView) return;

    const timer = setInterval(() => {
      if (isPausedRef.current) return;
      if (typeof document !== 'undefined' && document.hidden) return;

      const container = scrollContainerRef.current;
      if (!container) return;

      const nextIdx = (activeFeatureTabRef.current + 1) % FEATURE_LIST.length;
      scrollToFeatureCard(nextIdx, true, false);
    }, 3500);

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
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, 3500);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    isPausedRef.current = false;
  };

  const handleTouchStart = () => {
    isPausedRef.current = true;
  };

  const handleTouchEnd = () => {
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, 3000);
  };

  const scrollToPricing = useCallback((e) => {
    if (e) e.preventDefault();
    setMobileMenuOpen(false);
    const el = document.getElementById('pricing');
    if (el) {
      const navbarOffset = 76;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navbarOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth'
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#pricing') {
      const timer = setTimeout(() => {
        scrollToPricing();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [scrollToPricing]);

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
      <header className="sticky top-0 z-50 w-full bg-[#33155e]/90 backdrop-blur-md border-b border-white/15 gpu-accelerated">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between relative">
          
          {/* Logo on Left */}
          <a 
            href="#hero" 
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onMouseEnter={() => setSyntureAnimKey(prev => prev + 1)}
            className="flex items-center gap-2 z-20 group shrink-0 cursor-pointer"
          >
            <div className="flex flex-col items-start justify-center gap-1 sm:gap-1.5 py-0.5 transition-all duration-300 group-hover:opacity-95">
              <img
                src="/images/workaxis_nav_brand_white.png"
                alt="WorkAxis HRMS"
                width={112}
                height={26}
                className="h-[21px] sm:h-[23px] w-auto object-contain block leading-none select-none pointer-events-none drop-shadow-sm"
                decoding="async"
              />
              <div className="overflow-hidden leading-none pt-0.5">
                {isLetterAnimationActive ? (
                  <motion.div
                    key={syntureAnimKey}
                    initial="hidden"
                    animate="visible"
                    className="flex items-center tracking-[0.24em] sm:tracking-[0.28em] font-black text-[7.5px] sm:text-[8px] uppercase select-none text-purple-200/90 leading-none drop-shadow-xs pl-0.5"
                  >
                    {SYNTURE_LETTERS.map((char, index) => (
                      <motion.span
                        key={index}
                        variants={{
                          hidden: { opacity: 0, y: 2, filter: 'blur(1px)' },
                          visible: {
                            opacity: 1,
                            y: 0,
                            filter: 'blur(0px)',
                            transition: {
                              delay: index * 0.055,
                              duration: 0.28,
                              ease: [0.22, 1, 0.36, 1],
                            },
                          },
                        }}
                        className={char === ' ' ? 'inline-block w-1 sm:w-1.5' : 'inline-block'}
                      >
                        {char === ' ' ? '\u00A0' : char}
                      </motion.span>
                    ))}
                  </motion.div>
                ) : (
                  <div className="h-[9px]" />
                )}
              </div>
            </div>
          </a>

          {/* Desktop Navigation Links - Centered in Middle */}
          <nav className="hidden md:flex items-center justify-center gap-6 lg:gap-8 text-base lg:text-[17px] font-semibold text-slate-200 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
            <a 
              href="#hero" 
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </a>

            <a 
              href="#pricing" 
              onClick={scrollToPricing}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Pricing
            </a>

            {/* Resources with Interactive Mega-Menu Dropdown */}
            <div 
              ref={resourcesMenuRef}
              className="relative"
              onMouseEnter={handleResourcesMouseEnter}
              onMouseLeave={handleResourcesMouseLeave}
            >
              <button 
                type="button"
                onClick={() => setResourcesDropdownOpen(prev => !prev)}
                className="hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 py-1.5 font-semibold text-slate-200 group"
                aria-expanded={resourcesDropdownOpen}
                aria-haspopup="true"
              >
                <span>Resources</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${resourcesDropdownOpen ? 'rotate-180 text-white' : 'text-slate-300 group-hover:text-white'}`} />
              </button>

              {/* Mega-Menu Dropdown matching user screenshot */}
              <AnimatePresence>
                {resourcesDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-2.5 z-50 w-[700px] lg:w-[740px] max-w-[95vw]"
                    onMouseEnter={handleResourcesMouseEnter}
                    onMouseLeave={handleResourcesMouseLeave}
                  >
                    <div className="bg-white rounded-2xl shadow-2xl shadow-purple-950/20 border border-slate-200/90 p-6 sm:p-7 text-left text-slate-800">
                      <div className="grid grid-cols-[1.35fr_auto_1.15fr] gap-6 items-stretch">
                        
                        {/* Left Column: Resource Library, Webinars, Listicles, Podcasts */}
                        <div className="flex flex-col justify-between">
                          <div className="grid grid-cols-2 gap-4">
                            
                            {/* Resource Library & Indented Sub-items */}
                            <div>
                              <button
                                type="button"
                                onClick={() => handleResourceItemClick('Resource Library')}
                                className="flex items-center gap-2.5 text-slate-900 font-bold text-[15px] sm:text-base hover:text-purple-600 transition-colors cursor-pointer group mb-3.5"
                              >
                                <BookOpen className="w-5 h-5 text-purple-600 shrink-0 group-hover:scale-110 transition-transform stroke-[1.8]" />
                                <span>Resource Library</span>
                              </button>

                              <div className="pl-7 space-y-3">
                                {['Blogs', 'Guides', 'Templates', 'Reports & Insights', 'Ebooks'].map((item) => (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() => handleResourceItemClick(item)}
                                    className="block text-slate-700 hover:text-purple-600 text-sm font-medium transition-colors text-left cursor-pointer"
                                  >
                                    {item}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Webinars & Listicles */}
                            <div className="space-y-4 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handleResourceItemClick('Webinars')}
                                className="flex items-center gap-2.5 text-slate-900 font-semibold text-[15px] hover:text-purple-600 transition-colors cursor-pointer group"
                              >
                                <Tv className="w-5 h-5 text-purple-600 shrink-0 group-hover:scale-110 transition-transform stroke-[1.8]" />
                                <span>Webinars</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleResourceItemClick('Listicles')}
                                className="flex items-center gap-2.5 text-slate-900 font-semibold text-[15px] hover:text-purple-600 transition-colors cursor-pointer group"
                              >
                                <FileText className="w-5 h-5 text-purple-600 shrink-0 group-hover:scale-110 transition-transform stroke-[1.8]" />
                                <span>Listicles</span>
                              </button>
                            </div>
                          </div>

                          {/* Podcasts at Bottom Left */}
                          <div className="pt-6">
                            <button
                              type="button"
                              onClick={() => handleResourceItemClick('Podcasts')}
                              className="flex items-center gap-2.5 text-slate-900 font-semibold text-[15px] hover:text-purple-600 transition-colors cursor-pointer group"
                            >
                              <Mic className="w-5 h-5 text-purple-600 shrink-0 group-hover:scale-110 transition-transform stroke-[1.8]" />
                              <span>Podcasts</span>
                            </button>
                          </div>
                        </div>

                        {/* Vertical Divider Line */}
                        <div className="w-px bg-slate-200 self-stretch my-1" />

                        {/* Right Column: HR Solutions */}
                        <div className="space-y-4 py-0.5 flex flex-col justify-between">
                          {[
                            { name: 'Performance Management', icon: TrendingUp, type: 'performance' },
                            { name: 'Payroll Management', icon: Mail, type: 'payroll' },
                            { name: 'Leave Management', icon: Palmtree, type: 'leave' },
                            { name: 'Attendance Management', icon: CalendarClock, type: 'attendance' },
                            { name: 'Statutory Compliances', icon: ShieldCheck, type: 'statutory' },
                          ].map(({ name, icon: Icon, type }) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => handleSolutionItemClick(type)}
                              className="w-full flex items-center gap-3 text-slate-800 hover:text-purple-600 font-medium text-[15px] transition-colors py-1 cursor-pointer group text-left"
                            >
                              <Icon className="w-5 h-5 text-purple-600 shrink-0 group-hover:scale-110 transition-transform stroke-[1.8]" />
                              <span>{name}</span>
                            </button>
                          ))}
                        </div>

                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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
          <div className="hidden md:flex items-center gap-3 ml-auto">
            {loading ? (
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            ) : user ? (
              <Link
                href={portalHref}
                className="text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-full transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="text-base font-medium text-white hover:text-slate-200 px-3.5 py-2 rounded-full transition-all"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="relative group inline-flex items-center justify-center p-[2px] rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.7),0_0_35px_rgba(168,85,247,0.5)] shadow-md cursor-pointer"
                >
                  <span className="absolute inset-[-200%] bg-[conic-gradient(from_0deg,#e2e8f0_0%,#fff_25%,#c084fc_50%,#fff_75%,#e2e8f0_100%)] animate-border-shine opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="absolute inset-0 rounded-full bg-white/30 group-hover:opacity-0 transition-opacity duration-300" />
                  <span className="relative z-10 px-5 py-2 text-sm sm:text-base font-semibold text-[#1A0033] bg-white group-hover:bg-slate-50 rounded-full transition-colors block">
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
              <a 
                href="#hero" 
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }} 
                className="hover:text-indigo-600 py-1 cursor-pointer"
              >
                Home
              </a>
              
              <a 
                href="#pricing" 
                onClick={scrollToPricing} 
                className="hover:text-indigo-600 py-1 cursor-pointer"
              >
                Pricing
              </a>

              {/* Expandable Mobile Resources Accordion */}
              <div className="py-1">
                <button 
                  type="button"
                  onClick={() => setMobileResourcesOpen(prev => !prev)}
                  className="w-full flex items-center justify-between hover:text-indigo-600 py-1 text-left cursor-pointer font-medium"
                >
                  <span>Resources</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileResourcesOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`} />
                </button>

                {mobileResourcesOpen && (
                  <div className="pl-3 pt-2 pb-2 space-y-3.5 border-l-2 border-indigo-200 ml-1 mt-1 text-sm bg-slate-50/60 rounded-r-xl p-2.5">
                    {/* Resource Library */}
                    <div>
                      <button
                        type="button"
                        onClick={() => handleResourceItemClick('Resource Library')}
                        className="font-bold text-slate-900 flex items-center gap-2 hover:text-purple-600 text-left w-full mb-1.5"
                      >
                        <BookOpen className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Resource Library</span>
                      </button>
                      <div className="pl-6 space-y-1.5 text-slate-600 text-[13px]">
                        {['Blogs', 'Guides', 'Templates', 'Reports & Insights', 'Ebooks'].map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleResourceItemClick(item)}
                            className="block hover:text-purple-600 py-0.5 text-left w-full"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Webinars, Listicles, Podcasts */}
                    <div className="space-y-2 text-slate-800 font-medium pt-1 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => handleResourceItemClick('Webinars')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left"
                      >
                        <Tv className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Webinars</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResourceItemClick('Listicles')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left"
                      >
                        <FileText className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Listicles</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResourceItemClick('Podcasts')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left"
                      >
                        <Mic className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Podcasts</span>
                      </button>
                    </div>

                    {/* HR Solutions */}
                    <div className="space-y-2 text-slate-800 font-medium pt-2 border-t border-slate-200/70">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">HR Solutions</div>
                      <button
                        type="button"
                        onClick={() => handleSolutionItemClick('performance')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left text-[13px]"
                      >
                        <TrendingUp className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Performance Management</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSolutionItemClick('payroll')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left text-[13px]"
                      >
                        <Mail className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Payroll Management</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSolutionItemClick('leave')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left text-[13px]"
                      >
                        <Palmtree className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Leave Management</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSolutionItemClick('attendance')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left text-[13px]"
                      >
                        <CalendarClock className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Attendance Management</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSolutionItemClick('statutory')}
                        className="flex items-center gap-2 hover:text-purple-600 py-0.5 w-full text-left text-[13px]"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Statutory Compliances</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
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
        <section 
          id="hero"
          className="w-full bg-gradient-to-b from-[#1A0033] via-[#7F00FF] to-[#B875FF] pt-8 sm:pt-10 lg:pt-12 pb-8 sm:pb-10 lg:pt-12 relative overflow-hidden flex items-center justify-center min-h-[500px] lg:min-h-[560px]"
        >
          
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

        {/* --- WHY WORKAXIS / LEGACY VS AUTOMATED SECTION --- */}
        <section 
          id="why-workaxis" 
          className="w-full bg-[#f8fafc] py-10 sm:py-12 lg:py-14 border-t border-slate-200/60 relative"
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 520px' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            
            {/* Section Header */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              viewport={{ once: true, margin: "-40px" }}
              className="text-center max-w-2xl mx-auto mb-6 sm:mb-8"
            >
              <span className="inline-block px-3 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full text-[10px] sm:text-[11px] font-bold tracking-widest uppercase mb-2 shadow-xs">
                WHY WORKAXIS
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2 sm:mb-2.5">
                Transform Legacy Friction into Automated Flow
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Manual Excel calculations and detached biometric finger scanners cost HR teams hundreds of hours every quarter. WorkAxis unifies the entire employee lifecycle under one single pane of glass.
              </p>
            </motion.div>

            {/* Comparison Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 max-w-5xl xl:max-w-6xl mx-auto items-stretch">
              
              {/* Left Card: Legacy Fragmented Spreadsheets */}
              <motion.div
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                viewport={{ once: true, margin: "-40px" }}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-rose-100/90 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center gap-3 mb-3.5 pb-2.5 border-b border-rose-50">
                    <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-100/80 flex items-center justify-center gap-1 shrink-0">
                      <span className="w-1.5 h-4 bg-rose-500 rounded-full" />
                      <span className="w-1.5 h-2.5 bg-rose-400 rounded-full" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        Legacy Fragmented Spreadsheets
                      </h3>
                      <span className="text-[10px] font-bold text-rose-500 tracking-wider uppercase block mt-0.5">
                        THE COST OF FRICTION
                      </span>
                    </div>
                  </div>

                  {/* Pain Points List */}
                  <ul className="space-y-2 sm:space-y-2.5 mb-3.5">
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-3.5 bg-rose-500 rounded-full shrink-0 mt-1" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Unlinked Shift Records:</strong> Punch discrepancies leading to endless email exchanges between managers and staff at month-end.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-3.5 bg-rose-500 rounded-full shrink-0 mt-1" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Spreadsheet Formula Errors:</strong> Human calculation mistakes in basic salary, HRA, PF deductions, and gross tax liability.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-3.5 bg-rose-500 rounded-full shrink-0 mt-1" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Buried Reimbursement Slips:</strong> Paper receipts lost in chat apps and physical folders causing employee dissatisfaction.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-1.5 h-3.5 bg-rose-500 rounded-full shrink-0 mt-1" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Clunky Bank Integrations:</strong> Formatting custom CSV files manually for salary uploads, triggering payment rejections.
                      </p>
                    </li>
                  </ul>
                </div>

                {/* Bottom Result Highlight */}
                <div className="pt-2.5 border-t border-rose-100/90 mt-1 flex items-center gap-2 text-rose-600 text-xs font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                  <span>Result: 18–24 hours wasted per pay cycle with persistent compliance risk.</span>
                </div>
              </motion.div>

              {/* Right Card: WorkAxis Automated Operating System */}
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                viewport={{ once: true, margin: "-40px" }}
                className="bg-gradient-to-br from-white via-indigo-50/20 to-indigo-50/50 rounded-2xl p-4 sm:p-5 border border-indigo-200/80 shadow-md shadow-indigo-100/30 flex flex-col justify-between relative overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Subtle top-right ambient glow */}
                <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-indigo-200/35 via-purple-100/25 to-transparent blur-2xl rounded-full pointer-events-none -mr-10 -mt-10" />

                <div className="relative z-10">
                  {/* Card Header */}
                  <div className="flex items-center gap-3 mb-3.5 pb-2.5 border-b border-indigo-100/60">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/25">
                      <FileCheck className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        WorkAxis Automated Operating System
                      </h3>
                      <span className="text-[10px] font-bold text-indigo-600 tracking-wider uppercase block mt-0.5">
                        ENGINEERED FOR ACCURACY
                      </span>
                    </div>
                  </div>

                  {/* Solutions List */}
                  <ul className="space-y-2 sm:space-y-2.5 mb-3.5">
                    <li className="flex items-start gap-2.5">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.2]" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Real-Time Session Punch-In:</strong> Automatic idle tracking, live consistency streaks, and auto-applied shift rules.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.2]" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">One-Click 144-Column Master Sheet:</strong> Pre-validated basic, HRA, and tax calculations ready for audit and instant bank export.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.2]" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Transparent Reimbursement Approvals:</strong> Clear multi-level hierarchy, receipt previewing, and instant status flags.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.2]" />
                      <p className="text-xs sm:text-[13px] leading-snug text-slate-600">
                        <strong className="font-semibold text-slate-900">Self-Serve Historic Payslip Vault:</strong> Employees instantly view, verify, and download payslips without bothering HR.
                      </p>
                    </li>
                  </ul>
                </div>

                {/* Bottom Highlights Footer */}
                <div className="relative z-10 pt-2.5 border-t border-indigo-100/70 mt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-slate-800 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Payroll executed in under 15 minutes</span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-200/90 text-emerald-700 font-bold text-[9px] tracking-wider rounded-full uppercase shrink-0">
                    100% TAX COMPLIANT
                  </span>
                </div>
              </motion.div>

            </div>

          </div>
        </section>

        {/* --- PRICING SECTION --- */}
        <section 
          id="pricing" 
          className="w-full bg-[#f8fafc] py-12 sm:py-16 border-t border-slate-200/60 relative scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
              
              {/* Header */}
              <div className="text-center max-w-xl mx-auto mb-5 sm:mb-6">
                <div className="inline-block px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full text-[11px] font-bold tracking-wider uppercase mb-1.5 shadow-xs">
                  PLANS &amp; CUSTOMIZATION
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
                  Simple, Transparent Investment for Every Team
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  Predictable per-employee pricing or bespoke custom engineering tailored to your workflow.
                </p>
              </div>

              {/* 3 Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-5xl xl:max-w-6xl mx-auto items-stretch">
                
                {/* 1st Card: 50 Rs Per Employee (Basic Plan) */}
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-indigo-200/90 shadow-md shadow-indigo-100/40 hover:shadow-lg hover:border-indigo-400 transition-all duration-300 flex flex-col justify-between relative group"
                >
                  <div>
                    {/* Badge */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        BASIC PLAN
                      </span>
                      <span className="text-xs font-semibold text-indigo-600/70">Core Essentials</span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-slate-900 mb-0.5">
                      Basic Plan
                    </h4>
                    <p className="text-xs text-slate-500 leading-snug mb-2.5">
                      Essential payroll processing for small businesses.
                    </p>

                    {/* Price Tag */}
                    <div className="flex items-baseline gap-1.5 pb-2 mb-2.5 border-b border-indigo-100">
                      <span className="text-3xl sm:text-4xl font-black text-indigo-600 tracking-tight">₹50</span>
                      <div className="flex flex-col">
                        <span className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">Rs. Per Employee</span>
                        <span className="text-[10px] text-slate-400">billed monthly / transparent</span>
                      </div>
                    </div>

                    {/* Feature List */}
                    <ul className="space-y-1.5 text-xs sm:text-[12.5px] text-slate-600">
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Employee Payroll Records</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Run Payroll (Batch)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Payslip Generation</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Payroll Reports</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Tax Documents</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Employee Onboarding</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-3 mt-2.5">
                    <Link
                      href={user ? portalHref : "/auth/register"}
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
                    >
                      <span>Get Started with ₹50 / Employee</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <p className="text-[10px] text-center text-slate-400 mt-1.5">
                      No setup fees • Instant onboarding
                    </p>
                  </div>
                </motion.div>

                {/* 2nd Card: 70 Rs Per Employee (Professional Plan) */}
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: 0.06 }}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-indigo-200/90 shadow-md shadow-indigo-100/40 hover:shadow-lg hover:border-indigo-400 transition-all duration-300 flex flex-col justify-between relative group"
                >
                  <div>
                    {/* Badge */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        MOST POPULAR
                      </span>
                      <span className="text-xs font-semibold text-indigo-600/70">Growth Plan</span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-slate-900 mb-0.5">
                      Professional Plan
                    </h4>
                    <p className="text-xs text-slate-500 leading-snug mb-2.5">
                      Complete employee and workforce management with payroll.
                    </p>

                    {/* Price Tag */}
                    <div className="flex items-baseline gap-1.5 pb-2 mb-2.5 border-b border-indigo-100">
                      <span className="text-3xl sm:text-4xl font-black text-indigo-600 tracking-tight">₹70</span>
                      <div className="flex flex-col">
                        <span className="text-xs sm:text-sm font-bold text-slate-800 leading-tight">Rs. Per Employee</span>
                        <span className="text-[10px] text-slate-400">billed monthly / all features</span>
                      </div>
                    </div>

                    {/* Feature List */}
                    <ul className="space-y-1.5 text-xs sm:text-[12.5px] text-slate-600">
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span><strong className="font-semibold text-slate-800">Everything in Basic</strong>, plus:</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Employee Directory</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Attendance Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Shift Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Holiday Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Leave Management &amp; Approvals</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>WFH Approvals</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Timesheet Management &amp; Approvals</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Reimbursement Management &amp; Approvals</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-3 mt-2.5">
                    <Link
                      href={user ? portalHref : "/auth/register"}
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
                    >
                      <span>Get Started with ₹70 / Employee</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <p className="text-[10px] text-center text-slate-400 mt-1.5">
                      14-day free trial • Cancel anytime
                    </p>
                  </div>
                </motion.div>

                {/* 3rd Card: Customization According to Your Organization */}
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: 0.12 }}
                  className="bg-gradient-to-br from-[#1A0033] via-[#230545] to-[#120026] text-white rounded-2xl p-4 sm:p-5 border border-purple-500/30 shadow-md shadow-purple-950/20 relative overflow-hidden flex flex-col justify-between group hover:border-purple-400/50 transition-all duration-300"
                >
                  {/* Subtle Background Glow */}
                  <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-purple-500/25 via-indigo-500/15 to-transparent blur-2xl pointer-events-none -mr-8 -mt-8" />

                  <div className="relative z-10">
                    {/* Badge */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-purple-500/20 text-purple-200 border border-purple-400/30 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
                        CUSTOM TAILORED
                      </span>
                      <span className="text-xs font-semibold text-purple-300/80">Enterprise</span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-white mb-0.5">
                      Custom Pricing
                    </h4>
                    <p className="text-xs text-purple-200/80 leading-snug mb-2.5">
                      Advanced organizational management and customized business workflows.
                    </p>

                    {/* Price Tag */}
                    <div className="flex items-baseline gap-1.5 pb-2 mb-2.5 border-b border-white/10">
                      <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">Custom</span>
                      <div className="flex flex-col">
                        <span className="text-xs sm:text-sm font-bold text-purple-200 leading-tight">Tailored to You</span>
                        <span className="text-[10px] text-purple-300/60">volume pricing &amp; dedicated engineer</span>
                      </div>
                    </div>

                    {/* Feature List */}
                    <ul className="space-y-1.5 text-xs sm:text-[12.5px] text-purple-100/90">
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span><strong className="font-semibold text-white">Everything in Advanced</strong>, plus:</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Recruitment Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Exit Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Advanced Role &amp; Permission Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Third-Party API Integration</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Custom Payroll Configuration</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Dedicated Support</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>Asset Management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-4 h-4 rounded bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span>HR Helpdesk</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-3 mt-2.5 relative z-10">
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('demo');
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth' });
                        } else {
                          setIsContactModalOpen(true);
                        }
                      }}
                      className="w-full py-2.5 px-4 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
                    >
                      <span>Customize for Your Organization</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <p className="text-[10px] text-center text-purple-300/60 mt-1.5">
                      Tailored demo with solution engineer
                    </p>
                  </div>
                </motion.div>

              </div>
          </div>
        </section>

        {/* --- SIMPLE 4-STEP ONBOARDING SECTION --- */}
        <section 
          id="onboarding" 
          className="w-full bg-white py-12 sm:py-16 border-t border-slate-100 relative"
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 450px' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Section Header */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              viewport={{ once: true, margin: "-40px" }}
              className="text-center max-w-3xl mx-auto mb-10 sm:mb-12"
            >
              <span className="inline-block px-3.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200/60 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase mb-3.5 shadow-xs">
                SIMPLE 4-STEP ONBOARDING
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight sm:leading-snug mb-3">
                From Setup to First Automated Payroll in<br className="hidden sm:inline" /> Under 1 Hour
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
                No painful 6-month enterprise implementation cycles. WorkAxis is designed for immediate velocity.
              </p>
            </motion.div>

            {/* 4 Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-6xl mx-auto items-stretch">
              {/* Card 01 */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                viewport={{ once: true, margin: "-30px" }}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#818cf8] tracking-tight mb-4">
                    01
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
                    Connect & Import Roster
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
                    Upload employee records via smart CSV or auto-sync directly from your legacy HRIS or Google Workspace.
                  </p>
                </div>
              </motion.div>

              {/* Card 02 */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                viewport={{ once: true, margin: "-30px" }}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#818cf8] tracking-tight mb-4">
                    02
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
                    Define Shift & Tax Rules
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
                    Set grace periods, shift timings, overtime multipliers, and statutory tax slabs customized to your company.
                  </p>
                </div>
              </motion.div>

              {/* Card 03 */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                viewport={{ once: true, margin: "-30px" }}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#818cf8] tracking-tight mb-4">
                    03
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
                    Self-Service Rollout
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
                    Employees receive automated invites to punch in, track daily streaks, and submit digital reimbursement receipts.
                  </p>
                </div>
              </motion.div>

              {/* Card 04 */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                viewport={{ once: true, margin: "-30px" }}
                className="bg-indigo-50/20 rounded-2xl p-6 sm:p-7 border border-indigo-200/90 ring-1 ring-indigo-200/60 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden"
              >
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#4f46e5] tracking-tight mb-4">
                    04
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 leading-snug">
                    1-Click Payroll Run
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed">
                    Reconcile attendance, review flagged claims, generate payslips, and download the 144-column master sheet for bank payouts.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* --- FEATURES PREVIEW SECTION: BUILT FOR EVERY HR NEED --- */}
        <section 
          id="how-it-works" 
          ref={carouselSectionRef} 
          className="w-full bg-white border-t border-slate-100 pt-10 sm:pt-14 pb-12 sm:pb-16 relative scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            
            {/* Section Header */}
            <div className="text-center mb-4 sm:mb-5 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-1.5">
                Built for Every HR Need
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm leading-normal">
                WorkAxis brings all your HR operations together — so you can focus on what really matters: your people.
              </p>
            </div>

            {/* Horizontal Feature Navbar - contained strictly within this section */}
            <div className="relative mb-3.5 sm:mb-4 w-full max-w-5xl xl:max-w-6xl mx-auto">
              <div 
                ref={featureNavRef}
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                className="relative bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-xl shadow-sm sm:shadow-md shadow-slate-100/80 p-1.5 overflow-x-auto no-scrollbar flex items-center gap-1 sm:gap-1.5 touch-pan-x overscroll-x-contain scroll-smooth"
              >
                {FEATURE_LIST.map((item, idx) => {
                  const isActive = activeFeatureTab === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      id={`feature-nav-tab-${idx}`}
                      onClick={() => scrollToFeatureCard(idx, true, true)}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#1A0033] text-white shadow-md shadow-purple-950/20 scale-[1.01]'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span
                        className={`rounded-full transition-all duration-200 ${
                          isActive
                            ? 'w-1.5 h-1.5 bg-purple-300 ring-2 ring-purple-400/40 animate-pulse'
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
                className="relative flex overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar rounded-xl sm:rounded-2xl border border-slate-200/80 bg-white shadow-lg touch-pan-y overscroll-x-contain"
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
                    {/* Widescreen Showcase Image */}
                    <div className="relative w-full aspect-[16/9] min-h-[320px] sm:min-h-[380px] lg:min-h-[420px] max-h-[490px] bg-slate-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading={idx === 0 ? "eager" : "lazy"}
                        fetchPriority={idx === 0 ? "high" : "low"}
                        decoding="async"
                        width={1600}
                        height={893}
                        className="w-full h-full object-cover object-top hover:scale-[1.01] transition-transform duration-700"
                      />

                      {/* Dark gradient overlay for text & CTA contrast */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />

                      {/* Floating Title & "Learn more" CTA Button */}
                      <div className="absolute bottom-2.5 left-3 sm:bottom-4 sm:left-6 right-3 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 z-20">
                        <div className="max-w-md">
                          <span className="inline-block px-2.5 py-0.5 bg-white/20 backdrop-blur-md rounded-full text-white text-[10px] font-semibold tracking-wide uppercase mb-1">
                            Feature {idx + 1} of {FEATURE_LIST.length}
                          </span>
                          <h3 className="text-white text-base sm:text-xl lg:text-2xl font-bold tracking-tight drop-shadow-sm">
                            {item.name}
                          </h3>
                          <p className="text-slate-200 text-xs sm:text-[13px] mt-0.5 leading-snug drop-shadow-sm line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        <Link
                          href={user ? portalHref : "/auth/register"}
                          className="self-start sm:self-auto px-4 py-2 sm:px-5 sm:py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold text-xs sm:text-sm rounded-lg shadow-md hover:shadow-purple-900/40 hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          Learn more <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Horizontal Navigation Controls: Dots & Arrows */}
              <div className="flex items-center justify-between pt-3.5 px-1">
                {/* Dot Indicators */}
                <div className="flex items-center gap-1.5">
                  {FEATURE_LIST.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => scrollToFeatureCard(dotIdx, true, true)}
                      aria-label={`Go to ${FEATURE_LIST[dotIdx].name}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        activeFeatureTab === dotIdx
                          ? 'w-6 bg-slate-900'
                          : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>

                {/* Prev / Next Arrows */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollToFeatureCard(Math.max(0, activeFeatureTab - 1), true, true)}
                    disabled={activeFeatureTab === 0}
                    aria-label="Previous feature"
                    className="p-2 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToFeatureCard(Math.min(FEATURE_LIST.length - 1, activeFeatureTab + 1), true, true)}
                    disabled={activeFeatureTab === FEATURE_LIST.length - 1}
                    aria-label="Next feature"
                    className="p-2 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* --- HR RESOURCES & KNOWLEDGE HUB SECTION --- */}
        <section 
          id="resources"
          className="w-full bg-slate-50/70 py-16 sm:py-20 border-t border-slate-200/70 relative scroll-mt-20"
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 600px' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            {/* Header */}
            <div className="text-center mb-10 sm:mb-12 max-w-3xl mx-auto">
              <span className="inline-block px-3.5 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold tracking-wider uppercase mb-3 border border-purple-200/80 shadow-xs">
                KNOWLEDGE &amp; RESOURCES HUB
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
                Everything You Need to Scale Modern HR
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed">
                Explore our curated library of blogs, statutory guides, ready-to-use policy templates, webinars, podcasts, and operational frameworks.
              </p>
            </div>

            {/* 3 Main Columns / Cards matching the user's dropdown design */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              
              {/* Card 1: Resource Library */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:shadow-lg transition-all group flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100 group-hover:scale-105 transition-transform">
                      <BookOpen className="w-5 h-5 stroke-[1.8]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">Resource Library</h3>
                      <p className="text-xs text-slate-500">Guides, templates &amp; research</p>
                    </div>
                  </div>
                  <div className="space-y-2.5 pt-2">
                    {[
                      { name: 'Blogs', desc: 'Latest HR insights & industry trends' },
                      { name: 'Guides', desc: 'Step-by-step statutory compliance & HR manuals' },
                      { name: 'Templates', desc: 'Ready-to-use offer letters & policy docx/xlsx' },
                      { name: 'Reports & Insights', desc: 'Workforce trends and annual salary benchmarks' },
                      { name: 'Ebooks', desc: 'Comprehensive guides for modern people teams' },
                    ].map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => handleResourceItemClick(item.name)}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50/70 border border-transparent hover:border-purple-100 transition-all cursor-pointer group/sub"
                      >
                        <div className="text-sm font-semibold text-slate-800 group-hover/sub:text-purple-600 transition-colors">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleResourceItemClick('Resource Library')}
                  className="mt-6 w-full py-2.5 px-4 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Explore Library</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Card 2: Interactive Media */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:shadow-lg transition-all group flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100 group-hover:scale-105 transition-transform">
                      <Tv className="w-5 h-5 stroke-[1.8]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">Media &amp; Events</h3>
                      <p className="text-xs text-slate-500">Live sessions, podcasts &amp; articles</p>
                    </div>
                  </div>
                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleResourceItemClick('Webinars')}
                      className="w-full text-left p-3 rounded-xl hover:bg-purple-50/70 border border-transparent hover:border-purple-100 transition-all cursor-pointer group/sub"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 group-hover/sub:text-purple-600 transition-colors mb-1">
                        <Tv className="w-4 h-4 text-purple-600" />
                        <span>Webinars</span>
                      </div>
                      <div className="text-xs text-slate-500">Live masterclasses with HR directors on payroll automation &amp; labour laws.</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleResourceItemClick('Listicles')}
                      className="w-full text-left p-3 rounded-xl hover:bg-purple-50/70 border border-transparent hover:border-purple-100 transition-all cursor-pointer group/sub"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 group-hover/sub:text-purple-600 transition-colors mb-1">
                        <FileText className="w-4 h-4 text-purple-600" />
                        <span>Listicles</span>
                      </div>
                      <div className="text-xs text-slate-500">Curated checklists, top HR software comparisons, and tactical tool breakdowns.</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleResourceItemClick('Podcasts')}
                      className="w-full text-left p-3 rounded-xl hover:bg-purple-50/70 border border-transparent hover:border-purple-100 transition-all cursor-pointer group/sub"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 group-hover/sub:text-purple-600 transition-colors mb-1">
                        <Mic className="w-4 h-4 text-purple-600" />
                        <span>Podcasts</span>
                      </div>
                      <div className="text-xs text-slate-500">Interviews with enterprise people ops leaders sharing real-world growth playbooks.</div>
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleResourceItemClick('Webinars')}
                  className="mt-6 w-full py-2.5 px-4 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Listen &amp; Watch</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Card 3: HR Solutions */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:shadow-lg transition-all group flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100 group-hover:scale-105 transition-transform">
                      <TrendingUp className="w-5 h-5 stroke-[1.8]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">HR Management Solutions</h3>
                      <p className="text-xs text-slate-500">Core workforce modules</p>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2">
                    {[
                      { name: 'Performance Management', icon: TrendingUp, type: 'performance', desc: 'KPIs, reviews & goal tracking' },
                      { name: 'Payroll Management', icon: Mail, type: 'payroll', desc: '100% compliant batch payroll runs' },
                      { name: 'Leave Management', icon: Palmtree, type: 'leave', desc: 'Custom holiday & PTO policies' },
                      { name: 'Attendance Management', icon: CalendarClock, type: 'attendance', desc: 'Biometric & GPS geofenced clock-in' },
                      { name: 'Statutory Compliances', icon: ShieldCheck, type: 'statutory', desc: 'PF, ESI, PT, and TDS tax documents' },
                    ].map(({ name, icon: Icon, type, desc }) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleSolutionItemClick(type)}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50/70 border border-transparent hover:border-purple-100 transition-all cursor-pointer group/sub flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-purple-600 shrink-0" />
                          <div>
                            <div className="text-sm font-semibold text-slate-800 group-hover/sub:text-purple-600 transition-colors">{name}</div>
                            <div className="text-[11px] text-slate-500">{desc}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/sub:text-purple-600 group-hover/sub:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSolutionItemClick('payroll')}
                  className="mt-6 w-full py-2.5 px-4 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View All Modules</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* --- PRODUCT TOUR & DEMO VIDEO SECTION --- */}
        <section 
          id="product-tour"
          className="w-full bg-gradient-to-b from-white via-indigo-50/20 to-slate-50 py-16 sm:py-20 border-t border-slate-200/70 relative overflow-hidden"
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 650px' }}
        >
          {/* Subtle decorative glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
            {/* Header */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              viewport={{ once: true, margin: "-50px" }}
              className="text-center max-w-3xl mx-auto mb-8 sm:mb-12"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-100/70 border border-indigo-200/80 text-indigo-700 rounded-full text-xs font-bold tracking-wider uppercase mb-3.5 shadow-xs">
                <Play className="w-3.5 h-3.5 fill-indigo-600 text-indigo-600" />
                <span>WorkAxis Product Tour</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
                Experience WorkAxis in Action
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                Watch a complete demonstration by Synture Solutions to see how easy workforce management, attendance tracking, and batch payroll can be.
              </p>
            </motion.div>

            {/* Video Container with Modern Glass/Shadow Accent */}
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              viewport={{ once: true, margin: "-40px" }}
              className="relative max-w-4xl mx-auto"
            >
              {/* Outer soft shadow ring */}
              <div className="relative rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 bg-gradient-to-b from-indigo-200/60 via-purple-100/40 to-slate-200/50 shadow-2xl shadow-indigo-950/10 border border-slate-200/90">
                <div className="relative w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-slate-950">
                  <iframe
                    src="https://www.youtube.com/embed/P3AFeNKkCPM?rel=0&modestbranding=1"
                    title="WorkAxis HRMS Demo | Complete HR Management Software by Synture Solutions"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    className="absolute inset-0 w-full h-full border-0"
                  />
                </div>
              </div>

              {/* Bottom Quick Links / Channel Badge */}
              <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-3 px-2 sm:px-4">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Official Demo &bull; Synture Solutions</span>
                </div>
                <a
                  href="https://youtu.be/P3AFeNKkCPM?si=fppEneS-e1rD6vKd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer group bg-white/80 hover:bg-white px-3.5 py-1.5 rounded-full border border-indigo-100 shadow-2xs"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* --- ABOUT SECTION --- */}
        <section 
          id="about" 
          className="py-20 bg-slate-50 relative border-t border-slate-200/60" 
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 400px' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              viewport={{ once: true, margin: "-50px" }}
              className="text-center max-w-4xl mx-auto"
            >
              <span className="text-sm font-bold text-indigo-600 tracking-widest uppercase mb-4 inline-block bg-indigo-100/50 px-4 py-1.5 rounded-full">About Us</span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl mb-6">
                A Professional HRMS Designed for Your Growth
              </h2>
              <div className="space-y-4 text-base sm:text-lg text-slate-600 leading-relaxed text-center">
                <p>
                  Synture Solutions is a technology company focused on building innovative digital solutions. We help businesses turn their ideas into powerful and practical software products.
                </p>
                <p>
                  Our expertise includes website and mobile application development. We build CRM, HRMS, ERP, billing, and custom business management systems. Every solution is designed around the unique needs of each business.
                </p>
                <p>
                  We focus on modern design, reliable performance, and scalable technology. Our goal is to simplify operations and improve business productivity. We work with startups, small businesses, and growing organizations, combining technology, creativity, and business understanding to deliver real value.
                </p>
                <p className="font-medium text-slate-800">
                  With Synture Solutions, your business idea can become a reliable digital solution.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* --- PERSONALISED CONSULTATION & VIP DEMO SECTION --- */}
        <section 
          id="demo" 
          className="w-full bg-slate-50/60 py-20 lg:py-24 border-t border-slate-200/80 relative overflow-hidden" 
          style={{ contentVisibility: 'auto', containIntrinsicSize: '1px 680px' }}
        >
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-100/30 rounded-full blur-3xl pointer-events-none translate-y-1/2" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              {/* Left Column: Heading, Value Props & Testimonial */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                viewport={{ once: true }} 
                transition={{ duration: 0.5 }}
                className="lg:col-span-7"
              >
                <div className="inline-block px-3.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full text-[11px] sm:text-xs font-bold tracking-widest uppercase mb-4 shadow-xs">
                  PERSONALISED CONSULTATION
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-900 tracking-tight leading-[1.15] mb-5">
                  See WorkAxis in Action with an{" "}
                  <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent">
                    HR Operations Specialist
                  </span>
                </h2>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
                  Discover how leading organizations cut payroll run times from 3 days to 15 minutes. We will tailor a live demonstration based on your current workforce structure.
                </p>

                <div className="space-y-4 sm:space-y-5 mb-8">
                  <div className="flex items-start gap-3.5">
                    <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900">Customized 20-Minute Product Walkthrough</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">Tailored directly to your shift patterns, leave policies, and salary components.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900">Complimentary Payroll Compliance Audit</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">Our specialists will review your current formulas to identify tax discrepancies.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900">Transparent Scalable Pricing Plan</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">No hidden implementation fees or per-user surprises. Pay as your team expands.</p>
                    </div>
                  </div>
                </div>

                {/* Testimonial Box */}
                <div className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm flex items-start gap-4 max-w-xl">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0 border border-indigo-200/60 shadow-xs">
                    AD
                  </div>
                  <div className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    <p className="italic">
                      &ldquo;WorkAxis solved our multi-department weekly roster headaches in week one. The 144-column master pay reconciliation alone saves our team 2 days every month.&rdquo;
                    </p>
                    <span className="text-xs font-bold text-slate-900 not-italic block mt-1.5">
                      Abhijit D. — HR Manager
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Right Column: Schedule Your VIP Demo Form */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                viewport={{ once: true }} 
                transition={{ duration: 0.5, delay: 0.15 }} 
                className="lg:col-span-5 w-full"
              >
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl shadow-slate-200/60 relative">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Schedule Your VIP Demo
                    </h3>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full text-xs font-semibold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      11 Slots Open Today
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mb-6">
                    Fast 1-click setup with our senior product engineer.
                  </p>

                  {demoSubmitted ? (
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-6 text-center py-8">
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-xs">
                        <Check className="w-6 h-6 stroke-[3]" />
                      </div>
                      <h4 className="text-base font-bold text-emerald-900 mb-1">Demo Slot Reserved!</h4>
                      <p className="text-xs sm:text-sm text-emerald-700">
                        Thank you, {demoForm.fullName || 'there'}. Our senior HR operations specialist will connect with you via {demoForm.email || 'your email'} shortly.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleDemoSubmit} className="space-y-4">
                      <div>
                        <label className="block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          FULL NAME *
                        </label>
                        <input 
                          type="text" 
                          required 
                          placeholder="e.g. Synture" 
                          value={demoForm.fullName} 
                          onChange={(e) => setDemoForm({...demoForm, fullName: e.target.value})} 
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all" 
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                          WORK EMAIL *
                        </label>
                        <input 
                          type="email" 
                          required 
                          placeholder="name@company.com" 
                          value={demoForm.email} 
                          onChange={(e) => setDemoForm({...demoForm, email: e.target.value})} 
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all" 
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                            EMPLOYEE COUNT
                          </label>
                          <select 
                            value={demoForm.employeeCount} 
                            onChange={(e) => setDemoForm({...demoForm, employeeCount: e.target.value})} 
                            className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all cursor-pointer"
                          >
                            <option value="1 - 50 Employees">1 - 50 Employees</option>
                            <option value="51 - 200 Employees">51 - 200 Employees</option>
                            <option value="201 - 500 Employees">201 - 500 Employees</option>
                            <option value="500+ Employees">500+ Employees</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                            PREFERRED TIME
                          </label>
                          <select 
                            value={demoForm.preferredTime} 
                            onChange={(e) => setDemoForm({...demoForm, preferredTime: e.target.value})} 
                            className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition-all cursor-pointer"
                          >
                            <option value="Morning (10:00 AM)">Morning (10:00 AM)</option>
                            <option value="Afternoon (02:00 PM)">Afternoon (02:00 PM)</option>
                            <option value="Evening (05:00 PM)">Evening (05:00 PM)</option>
                          </select>
                        </div>
                      </div>

                      <button 
                        type="submit" 
                        className="w-full mt-2 py-3.5 px-6 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
                      >
                        <span>Book A Free Demo</span>
                        <span className="text-lg leading-none">→</span>
                      </button>
                    </form>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-5 mt-4 border-t border-slate-100 text-xs font-medium">
                    <div className="flex items-center gap-1.5 text-emerald-600">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span className="text-slate-600">No Credit Card Required</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-600">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span className="text-slate-600">SOC-2 Type II Certified</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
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
              <div className="flex flex-col items-start justify-center gap-1 py-1">
                <img 
                  src="/images/workaxis_nav_brand_white.png" 
                  alt="WorkAxis" 
                  width={112} 
                  height={26} 
                  loading="lazy" 
                  decoding="async" 
                  className="h-6 w-auto object-contain block leading-none select-none pointer-events-none drop-shadow-sm" 
                />
                <span className="text-[7.5px] sm:text-[8px] font-black tracking-[0.24em] text-purple-200/90 uppercase select-none leading-none pl-0.5">
                  SYNTURE SOLUTIONS
                </span>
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

      {/* Resource Hub Modal */}
      {isResourceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
            onClick={() => setIsResourceModalOpen(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 sm:p-8 animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setIsResourceModalOpen(false)}
              aria-label="Close resource modal"
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-purple-600 mb-2">
              <BookOpen className="w-4 h-4" />
              <span className="text-xs font-bold tracking-wider uppercase">WorkAxis Knowledge Center</span>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-2">{selectedResource}</h3>
            <p className="text-sm text-slate-600 mb-5 leading-relaxed">
              Curated free resources, policy templates, and expert compliance materials prepared by the WorkAxis HR operations team.
            </p>

            <div className="space-y-3 mb-6 max-h-[260px] overflow-y-auto pr-1">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:bg-purple-50/40 transition-colors">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">2026 Statutory Compliance &amp; Tax Deductions Guide</h4>
                  <p className="text-xs text-slate-500">Official PF, ESI, PT and TDS calculation sheets with downloadable spreadsheets.</p>
                </div>
                <button 
                  onClick={() => alert(`Downloading ${selectedResource} Package...`)}
                  className="p-2 rounded-lg bg-white border border-slate-200 text-purple-600 hover:bg-purple-50 transition-colors shrink-0 shadow-2xs cursor-pointer"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:bg-purple-50/40 transition-colors">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Modern HR Policy &amp; Offer Letter Master Kit</h4>
                  <p className="text-xs text-slate-500">Ready-to-use DOCX &amp; XLSX templates for employee onboarding and leave rules.</p>
                </div>
                <button 
                  onClick={() => alert(`Downloading ${selectedResource} Package...`)}
                  className="p-2 rounded-lg bg-white border border-slate-200 text-purple-600 hover:bg-purple-50 transition-colors shrink-0 shadow-2xs cursor-pointer"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:bg-purple-50/40 transition-colors">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Payroll Automation Case Study &amp; Playbook</h4>
                  <p className="text-xs text-slate-500">How growing businesses automate attendance sync and reduce run-times by 90%.</p>
                </div>
                <button 
                  onClick={() => alert(`Downloading ${selectedResource} Package...`)}
                  className="p-2 rounded-lg bg-white border border-slate-200 text-purple-600 hover:bg-purple-50 transition-colors shrink-0 shadow-2xs cursor-pointer"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsResourceModalOpen(false);
                  const demoEl = document.getElementById('demo');
                  if (demoEl) demoEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm transition-all text-sm text-center cursor-pointer"
              >
                Book a Live Walkthrough
              </button>
              <button
                type="button"
                onClick={() => setIsResourceModalOpen(false)}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
