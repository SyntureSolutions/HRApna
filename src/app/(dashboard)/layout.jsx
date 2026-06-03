"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Cog,
  Users,
  CreditCard,
  CheckSquare,
  BarChart3,
  Menu,
  X,
  Award,
  ChevronDown,
  Home,

  User,
  Shield,
  Calculator,
  FileText,
  List,
  Plus,
  Target,
  Calendar,
  LogOut,
  UserCheck,
  Eye,
  ShoppingCart,
  History,
  Banknote,
  Aperture,
  BanknoteArrowUp,
  CalculatorIcon,
  File,
  Building2,
  ShieldCheck,
  Contact,
  CalendarRange,
  Receipt,
  Clock,
  Lock,
  GitGraph,
  Settings2,
  Briefcase,
  Bell,
  Monitor,
  BookOpen,
  MessageSquare,
  ListTodo,
} from "lucide-react";
import "../globals.css";
import { useSession } from "@/context/SessionContext";
import { useLanguage } from "@/context/LanguageContext";
import Image from "next/image";
import {
  Languages,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [role, setRole] = useState(null);
  const [loadingRole, setLoadingRole] = useState(true);


  const { user, isLoading, logout } = useSession();
  const { locale, changeLanguage, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  console.log("User From Layout: - ", user, "IsLoading: - ", isLoading);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (user) {
      setRole(user.role);
      setLoadingRole(false);
      fetchUnreadNotifications();
    }
  }, [user, isLoading, router, pathname]);

  // Poll for notifications every minute
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchUnreadNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const fetchUnreadNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.success) {
        const unread = data.notifications.filter(n => !n.read).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  const toggleMenu = (menuName) => {
    setOpenMenu(openMenu === menuName ? null : menuName);
  };

  const isActive = (href) => {
    if (!pathname) return false;
    // Exact match
    if (pathname === href) return true;
    // For child routes, only match if there's a trailing slash after the href
    // This prevents /finance from matching /finance/expenses
    if (pathname.startsWith(href + "/")) {
      // Additional check: if href is a base route like /finance, 
      // only return true if we're checking a child item, not the parent
      return true;
    }
    return false;
  };

  // Helper to check if any child route is active (for parent menu highlighting)
  const isParentActive = (item) => {
    if (!pathname || !item.children) return false;
    // Check if any child is active
    return item.children.some(child => isActive(child.href));
  };

  const adminNavigation = [
    { name: t("employeeDirectory"), href: "/payroll/employees", icon: Users },
    {
      name: t("payrollManagement"),
      href: "/payroll",
      icon: CreditCard,
      children: [
        {
          name: t("attendanceDirectory"),
          href: "/payroll/attendance",
          icon: UserCheck,
        },
        {
          name: t("holidayManagement"),
          href: "/payroll/holidays",
          icon: Calendar,
        },
        {
          name: t("shiftManagement"),
          href: "/payroll/shifts",
          icon: Clock,
        },
        {
          name: t("rosterPlanning"),
          href: "/payroll/roster",
          icon: CalendarRange,
        },
        {
          name: t("payslipGeneration"),
          href: "/payroll/payslip",
          icon: FileText,
        },
        {
          name: t("payrollRun"),
          href: "/payroll/run",
          icon: Banknote,
        },
        {
          name: t("salaryComponents"),
          href: "/payroll/components",
          icon: CalculatorIcon,
        },
        {
          name: t("loansAdvances"),
          href: "/payroll/loans",
          icon: BanknoteArrowUp,
        },
        {
          name: t("bonusIncentives"),
          href: "/payroll/bonuses",
          icon: Award,
        },
        {
          name: t("settings"),
          href: "/payroll/settings",
          icon: Shield,
        },
        {
          name: t("leaveManagement"),
          href: "/payroll/leaves",
          icon: CalendarRange,
        },
        {
          name: t("leaveApprovals"),
          href: "/payroll/leave-approvals",
          icon: CheckSquare,
        },
        {
          name: t("otApprovals"),
          href: "/payroll/ot-approvals",
          icon: Clock,
        },
        {
          name: t("coApprovals"),
          href: "/payroll/co-approvals",
          icon: CalendarRange,
        },
        {
          name: t("investmentReviews"),
          href: "/payroll/investments",
          icon: ShieldCheck,
        },
        {
          name: t("myPortal"),
          href: "/ess",
          icon: Eye,
        },
        {
          name: t("talentManagement"),
          href: "/talent",
          icon: Award,
        },
        {
          name: t("goalsPerformance") || "Goals & Performance",
          href: "/talent/goals",
          icon: Target,
        },
        {
          name: t("comparisonReports"),
          href: "/payroll/reports/comparison",
          icon: BarChart3,
        },
        {
          name: t("analyticsCharts") || "Analytics & Charts",
          href: "/payroll/analytics",
          icon: BarChart3,
        },
        {
          name: t("jvReport") || "JV Report",
          href: "/payroll/reports/jv",
          icon: FileText,
        },
      ],
    },
    {
      name: t("projectTracking"),
      href: "/tasks/projects",
      icon: Briefcase,
      children: [
        { name: t("projects"), href: "/tasks/projects", icon: Briefcase },
        { name: t("timesheetApprovals"), href: "/tasks/approvals", icon: CheckSquare },
      ],
    },
    {
      name: t("crmManagement"),
      href: "/dashboard/crm",
      icon: Cog,
      children: [
        { name: t("organizations"), href: "/crm/organizations", icon: Building2 },
        { name: t("department"), href: "/crm/department", icon: Building2 },
        { name: t("employee"), href: "/crm/employeeType", icon: Contact },
        {
          name: t("attendanceThresholds"),
          href: "/crm/attendance-thresholds",
          icon: Target,
        },
        { name: t("orgChart"), href: "/crm/org-chart", icon: GitGraph },
        { name: t("orgSettings"), href: "/crm/org-settings", icon: Settings2 },
        { name: "User Management", href: "/admin/users", icon: ShieldCheck },
      ],
    },
    {
      name: t("recruitment"),
      href: "/recruitment",
      icon: Briefcase,
      children: [
        { name: t("recruitmentHub"), href: "/recruitment", icon: GitGraph },
        { name: t("applicantTrackingAts"), href: "/recruitment/ats", icon: Users },
        { name: t("interviewScheduling"), href: "/recruitment/interviews", icon: Calendar },
        { name: t("onboardingTracker"), href: "/recruitment/onboarding", icon: UserCheck },
      ],
    },
    {
      name: t("financeAccounting"),
      href: "/finance",
      icon: CreditCard,
      children: [
        { name: t("financeHub"), href: "/finance", icon: GitGraph },
        { name: t("expenseClaims"), href: "/finance/expenses", icon: Receipt },
        { name: t("generalLedger"), href: "/finance/ledger", icon: History },
        { name: t("journalVouchers") || "Journal Vouchers", href: "/finance/jv", icon: Receipt },
        { name: t("vendorManagement"), href: "/finance/vendors", icon: Users },
      ],
    },
    {
      name: t("engagement"),
      href: "/engagement",
      icon: Target,
      children: [
        { name: t("engagementHub"), href: "/engagement", icon: BarChart3 },
        { name: t("socialFeed"), href: "/engagement/feed", icon: GitGraph },
        { name: t("pulseSurveys"), href: "/engagement/surveys", icon: MessageSquare },
      ],
    },
    {
      name: t("notifications"),
      href: "/notifications",
      icon: Bell,
    },
    {
      name: t("assetManagement"),
      href: "/assets",
      icon: Monitor,
    },
    {
      name: t("exitManagement"),
      href: "/exit",
      icon: LogOut,
    },
    {
      name: t("activityLogs"),
      href: "/logs",
      icon: Clock,
    },
  ];

  const supervisorNavigation = [
    {
      name: t("attendanceDirectory"),
      href: "/payroll/attendance",
      icon: UserCheck,
    },
    { name: t("teamGoals") || "Team Goals", href: "/talent/goals", icon: Target },
    { name: t("myPayslip"), href: "/payroll/my-payslip", icon: Receipt },
    { name: t("myPortal"), href: "/ess", icon: Eye },
    { name: t("myLoans"), href: "/payroll/loans", icon: BanknoteArrowUp },
    { name: t("myEngagement"), href: "/engagement", icon: Target },
  ];

  // Employee navigation with only Dashboard and My Payslip
  let employeeNavigation = [
    { name: t("myPortal"), href: "/ess", icon: Eye },
    { name: t("myTimesheet"), href: "/ess?tab=timesheets", icon: ListTodo },
    { name: t("myProjects"), href: "/tasks/projects", icon: Briefcase },
    { name: t("myPayslip"), href: "/payroll/my-payslip", icon: Receipt },
    { name: t("taxRegime") || "Tax Regime", href: "/payroll/tax-calculations/regime-selection", icon: ShieldCheck },
    { name: t("myGoals") || "My Goals", href: "/talent/goals", icon: Target },
    { name: t("myLoans"), href: "/payroll/loans", icon: BanknoteArrowUp },
    { name: t("myAttendance"), href: "/attendance", icon: UserCheck },
    { name: t("exitManagement"), href: "/exit", icon: LogOut },
    { name: t("hrHelpdesk"), href: "/helpdesk", icon: MessageSquare },
    { name: t("employeeHandbook"), href: "/handbook", icon: BookOpen },
    { name: t("myEngagement"), href: "/engagement", icon: Target },
    { name: t("notifications"), href: "/notifications", icon: Bell },
    { name: t("changePassword"), href: "/change-password", icon: Lock },
  ];

  // Attendance-only user navigation - minimal access
  const attendanceOnlyNavigation = [
    {
      name: t("attendanceDirectory"),
      href: "/payroll/attendance",
      icon: UserCheck,
    },
    { name: t("changePassword"), href: "/change-password", icon: Lock },
  ];

  // Define mapping of permissions to navigation items
  const MODULE_NAV_MAP = {
    'payroll': adminNavigation.find(n => n.name === t("payrollManagement")),
    'finance': adminNavigation.find(n => n.name === t("financeAccounting")),
    'talent': adminNavigation.find(n => n.name === t("talentManagement")) || {
          name: t("talentManagement"),
          href: "/talent",
          icon: Award,
          children: [
            { name: t("goalsPerformance") || "Goals & Performance", href: "/talent/goals", icon: Target },
          ]
        },
    'recruitment': adminNavigation.find(n => n.name === t("recruitment")),
    'attendance': { name: t("attendanceDirectory"), href: "/payroll/attendance", icon: UserCheck },
    'crm': adminNavigation.find(n => n.name === t("crmManagement")),
  };

  // Dynamically add items to navigation based on permissions (for HR, Supervisor, or Employee)
  const applyGranularPermissions = (baseNav) => {
    let newNav = [...baseNav];
    if (user?.modulePermissions?.length > 0) {
      user.modulePermissions.forEach(perm => {
        if (perm.read) {
          const navItem = MODULE_NAV_MAP[perm.moduleName];
          if (navItem && !newNav.some(item => item.href === navItem.href)) {
            newNav.push(navItem);
          }
        }
      });
    }
    return newNav;
  };

  let navigation = [];
  if (role === "admin") {
    navigation = adminNavigation;
  } else if (role === "employee") {
    navigation = applyGranularPermissions(employeeNavigation);
  } else if (role === "supervisor") {
    navigation = applyGranularPermissions(supervisorNavigation);
  } else if (role === "hr") {
    // HR base with full organization management, payroll, and additional modules
    navigation = applyGranularPermissions([
      adminNavigation.find(n => n.name === t("crmManagement")),
      adminNavigation.find(n => n.name === t("employeeDirectory")),
      adminNavigation.find(n => n.name === t("payrollManagement")),
      adminNavigation.find(n => n.name === t("financeAccounting")),
      adminNavigation.find(n => n.name === t("recruitment")),
      adminNavigation.find(n => n.name === t("projectTracking")),
      { name: t("myPortal"), href: "/ess", icon: Eye },
    ]);
  } else if (role === "attendance_only") {
    navigation = attendanceOnlyNavigation;
  } else {
    navigation = [];
  }

  console.log("Navigation :- ", navigation);

  const isAuthRoute =
    pathname?.startsWith("/auth") || pathname === "/login";
  if (isAuthRoute) {
    return <>{children}</>;
  }

  if (isLoading || loadingRole) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-700 font-semibold">
        Loading dashboard...
      </div>
    );
  }

  if (!role) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div
        className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-xl border-r border-indigo-100 transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col h-screen`}
      >
        <div className="flex-shrink-0 p-6 border-b border-indigo-50 bg-white">
          <div className="flex items-center justify-start">
            <Link
              href={
                role === 'admin' ? '/payroll/employees' :
                  role === 'hr' ? '/payroll/employees' :
                    role === 'employee' ? '/payroll/my-payslip' :
                      role === 'supervisor' ? '/payroll/attendance' :
                        role === 'attendance_only' ? '/payroll/attendance' :
                          '/payroll/employees'
              }
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img
                src="/WorkAxis-logo-HRMS.png"
                alt="WorkAxis Logo"
                className="h-8 w-auto object-contain shrink-0"
              />
              <span className="text-lg font-semibold text-slate-900 tracking-tight">WorkAxis HRMS</span>
            </Link>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto no-scrollbar">
          {navigation?.map((item) => (
            <div key={item.name} className="space-y-1">
              {item.children ? (
                <div>
                  <button
                    onClick={() => toggleMenu(item.name)}
                    className={`flex items-center w-full p-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${isParentActive(item)
                      ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200"
                      : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                      }`}
                    aria-expanded={openMenu === item.name}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 transition-colors ${isParentActive(item)
                        ? "bg-indigo-100 text-indigo-600"
                        : "bg-slate-100/50 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                        }`}
                    >
                      <item.icon className="h-4 w-4" />
                    </div>
                    <span className="flex-1 text-left">{item.name}</span>
                    <div
                      className={`transition-transform duration-200 ${openMenu === item.name ? "rotate-180" : ""
                        }`}
                    >
                      <ChevronDown className={`h-4 w-4 ${isParentActive(item) ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500"}`} />
                    </div>
                  </button>

                  {openMenu === item.name && (
                    <div className="ml-4 pl-4 mt-2 space-y-1 border-l-2 border-slate-100">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={`flex items-center p-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${isActive(child.href)
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                            }`}
                        >
                          {child.icon && (
                            <child.icon
                              className={`h-4 w-4 mr-3 ${isActive(child.href)
                                ? "text-indigo-600"
                                : "text-slate-400 group-hover:text-indigo-500"
                                }`}
                            />
                          )}
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={`flex items-center p-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${isActive(item.href)
                    ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200"
                    : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 transition-colors ${isActive(item.href)
                      ? "bg-indigo-100 text-indigo-600"
                      : "bg-slate-100/50 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                      }`}
                  >
                    <item.icon className="h-4 w-4" />
                  </div>
                  {item.name}
                </Link>
              )}
            </div>
          ))}
        </nav>

        <div className="flex-shrink-0 p-4 border-t border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md shadow-indigo-200">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {user?.personalDetails?.firstName ||
                    (role === "admin" ? "Admin User" : "Employee User")}
                </p>
                <p className="text-xs text-indigo-600 font-medium capitalize bg-indigo-50 px-2 py-0.5 rounded-full w-fit mt-0.5">{role}</p>
              </div>
            </div>
            <button
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="lg:ml-80">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm border-b border-indigo-100">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors duration-200"
                  aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
                >
                  {sidebarOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>

                <div className="hidden md:flex flex-col items-start gap-1 ml-2">
                  <h2 className="text-xl font-bold text-slate-800 leading-none">
                    {{
                      '/': t("dashboard"),
                      '/payroll/employees': t("employeeManagement")
                    }[pathname] || (pathname || "").split('/').filter(Boolean).slice(-1)[0]?.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') || t("overview")}
                  </h2>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span suppressHydrationWarning>
                      {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <DropdownMenu>
                  <DropdownMenuTrigger className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors flex items-center gap-2 outline-none">
                    <Languages className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase">{locale}</span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-40 bg-white border border-slate-200 shadow-xl rounded-xl p-1 mt-2">
                    <DropdownMenuItem onClick={() => changeLanguage("en")}>English</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage("hi")}>हिंदी (Hindi)</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage("mr")}>मराठी (Marathi)</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage("kn")}>ಕನ್ನಡ (Kannada)</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage("ta")}>தமிழ் (Tamil)</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <button
                  onClick={() => router.push('/notifications')}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors relative"
                  aria-label="Notifications"
                >
                  <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'text-indigo-600' : ''}`} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping"></span>
                    </span>
                  )}
                </button>

                <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center space-x-3 outline-none group">
                      <div className="text-right hidden sm:block">
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {t("welcome")},{" "}
                          {user?.personalDetails?.firstName ||
                            (role === "admin" ? "Admin" : "Employee")}
                        </p>
                        <p className="text-xs text-slate-500 capitalize">{role}</p>
                      </div>
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md shadow-indigo-200 ring-2 ring-white group-hover:ring-indigo-100 transition-all">
                        <span className="text-white font-bold text-sm">
                          {user?.personalDetails?.firstName
                            ?.charAt(0)
                            ?.toUpperCase() || role?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-white border border-slate-200 shadow-xl rounded-xl p-1 mt-2">
                      <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {t("myAccount")}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="-mx-1 my-1 border-t border-slate-100" />

                      <DropdownMenuItem onClick={() => router.push("/ess")}>
                        <User className="w-4 h-4 mr-2 text-slate-500" />
                        {t("myPortal")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push("/change-password")}>
                        <Lock className="w-4 h-4 mr-2 text-slate-500" />
                        {t("changePassword")}
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="-mx-1 my-1 border-t border-slate-100" />
                      <DropdownMenuItem onClick={() => { logout(); router.push("/login"); }} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                        <LogOut className="w-4 h-4 mr-2" />
                        {t("logout")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="bg-slate-50 min-h-[calc(100vh-80px)]">{children}</main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}