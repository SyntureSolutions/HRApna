"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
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
  CalendarDays,
  LayoutDashboard,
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
  Box,
  HelpCircle,
  HeartHandshake,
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
      fetchUnreadNotifications();
    }
    setLoadingRole(false);
  }, [user, isLoading, router, pathname]);

  // Poll for notifications every minute
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchUnreadNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const [prevNotifs, setPrevNotifs] = useState([]);

  const fetchUnreadNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.success) {
        const unread = data.notifications.filter(n => !n.read).length;
        setUnreadCount(unread);

        // Check for new unread notifications and show toast
        if (data.notifications.length > 0) {
            const currentUnreadIds = data.notifications.filter(n => !n.read).map(n => n._id);
            const newUnreadIds = currentUnreadIds.filter(id => !prevNotifs.includes(id));
            
            if (newUnreadIds.length > 0 && prevNotifs.length > 0) {
                // Show toast for the newest notification
                const newestNotif = data.notifications.find(n => n._id === newUnreadIds[0]);
                if (newestNotif) {
                    toast(newestNotif.title, {
                        description: newestNotif.message,
                        icon: '🔔',
                    });
                }
            }
            setPrevNotifs(currentUnreadIds);
        }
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
    { name: "My Portal (ESS)", href: "/ess", icon: Eye },
    { name: t("attendance") ? t("attendance").charAt(0).toUpperCase() + t("attendance").slice(1) : "Attendance Punch", href: "/attendance", icon: UserCheck },
    { name: t("organizations") || "Organizations", href: "/crm/organizations", icon: Building2 },
    { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
    { name: t("employeeDirectory"), href: "/payroll/employees", icon: Users },
    { name: "Engagement & Surveys", href: "/engagement/feed", icon: HeartHandshake },
    { name: "Helpdesk", href: "/helpdesk", icon: HelpCircle },
    {
      name: t("crmManagement"),
      href: "/dashboard/crm",
      icon: Cog,
      children: [],
    },
    { name: "Recruitment", href: "/recruitment", icon: Contact },
  ];

  const hrNavigation = [
    { name: "My Portal (ESS)", href: "/ess", icon: Eye },
    { name: t("attendance") ? t("attendance").charAt(0).toUpperCase() + t("attendance").slice(1) : "Attendance Punch", href: "/attendance", icon: UserCheck },
    { name: t("employeeDirectory"), href: "/payroll/employees", icon: Users },
    { name: t("attendanceDirectory") || "Attendance Directory", href: "/payroll/attendance", icon: UserCheck },
    { name: "Shift Management", href: "/payroll/shifts", icon: Clock },
    { name: "Asset Management", href: "/assets", icon: Box },
    { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
    { name: "Leave Stats", href: "/payroll/leaves", icon: CalendarRange },
    { name: "Leave Approvals", href: "/payroll/leave-approvals", icon: CheckSquare },
    { name: "Reimbursements", href: "/payroll/reimbursements", icon: Receipt },
    { name: "Run Payroll (Batch)", href: "/payroll/run", icon: CalculatorIcon },
    { name: t("payslipGeneration") || "Payslip Generation", href: "/payroll/payslip/generate", icon: FileText },
    { name: "Payslip Viewer", href: "/payroll/payslip", icon: FileText },
    { name: "Tax Documents", href: "/payroll/taxes", icon: FileText },
    { name: "Recruitment", href: "/recruitment", icon: Contact },
    { name: "Engagement & Surveys", href: "/engagement/feed", icon: HeartHandshake },
    { name: "Helpdesk", href: "/helpdesk", icon: HelpCircle },
  ];

  const orgAdminNavigation = [
    { name: "My Portal (ESS)", href: "/ess", icon: Eye },
    { name: t("attendance") ? t("attendance").charAt(0).toUpperCase() + t("attendance").slice(1) : "Attendance Punch", href: "/attendance", icon: UserCheck },
    {
      name: t("crmManagement"),
      href: "/dashboard/crm",
      icon: Cog,
      children: [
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
    { name: "HR & Staff Onboarding", href: "/payroll/employees", icon: Users },
    {
      name: t("payrollManagement") || "Payroll Management",
      href: "/dashboard/payroll",
      icon: Banknote,
      children: [
        { name: "Run Payroll (Batch)", href: "/payroll/run", icon: CalculatorIcon },
        { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
      ]
    },
    { name: "Tax Documents", href: "/payroll/taxes", icon: FileText },
  ];

  const supervisorNavigation = [
    { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
  ];

  let employeeNavigation = [
    { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
    { name: t("attendance") ? t("attendance").charAt(0).toUpperCase() + t("attendance").slice(1) : "Attendance Punch", href: "/attendance", icon: UserCheck },
    { name: "Reimbursements", href: "/my-reimbursements", icon: Receipt },
    { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
    { name: "Engagement & Surveys", href: "/engagement/feed", icon: HeartHandshake },
    { name: "Helpdesk", href: "/helpdesk", icon: HelpCircle },
  ];

  const attendanceOnlyNavigation = [
    { name: t("attendance") ? t("attendance").charAt(0).toUpperCase() + t("attendance").slice(1) : "Attendance Punch", href: "/attendance", icon: UserCheck },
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
  if (role === "super_admin") {
    // Super Admin Dashboard
    navigation = [
      { name: "Verify New Orgs", href: "/admin/organizations", icon: ShieldCheck },
      { name: t("organizations") || "Organizations", href: "/crm/organizations", icon: Building2 },
      { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
      { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
      { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
      { name: t("employeeDirectory"), href: "/payroll/employees", icon: Users },
      {
        name: t("crmManagement"),
        href: "/dashboard/crm",
        icon: Cog,
        children: [
          { name: "System Settings", href: "/dashboard/super-admin", icon: LayoutDashboard },
        ],
      },
    ];
  } else if (role === "admin") {
    // Admin gets full management dashboard
    navigation = [
      { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
      { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
      ...adminNavigation
    ];
  } else if (role === "org_admin") {
    // Org Admin gets only CRM and settings, no payroll
    navigation = orgAdminNavigation;
  } else if (role === "hr") {
    // HR handles employees, attendance, shifts, JVs, leaves (No CRM)
    navigation = hrNavigation;
  } else if (role === "supervisor") {
    // Supervisor: redirect to employee portal (role being phased out)
    navigation = applyGranularPermissions(employeeNavigation);
  } else if (role === "employee") {
    navigation = applyGranularPermissions(employeeNavigation);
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
        <div className="flex-shrink-0 p-6 border-b border-slate-100 bg-white">
          <div className="flex items-center space-x-3 justify-center">
              <Link
              href={
                role === 'admin' ? '/payroll/employees' :
                  role === 'hr' ? '/payroll/employees' :
                    role === 'employee' ? '/ess' :
                      role === 'supervisor' ? '/payroll/attendance' :
                        role === 'attendance_only' ? '/attendance' :
                          '/payroll/employees'
              }
              className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
            >
              <div className="w-9 h-9 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="8" y="16" width="6" height="18" rx="3" transform="rotate(-15 8 16)" fill="url(#logo_grad_1)" />
                  <rect x="18" y="8" width="6" height="26" rx="3" transform="rotate(-15 18 8)" fill="url(#logo_grad_2)" />
                  <rect x="28" y="4" width="6" height="32" rx="3" transform="rotate(-15 28 4)" fill="url(#logo_grad_3)" />
                  <defs>
                    <linearGradient id="logo_grad_1" x1="8" y1="16" x2="14" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#06b6d4" />
                      <stop offset="1" stopColor="#3b82f6" />
                    </linearGradient>
                    <linearGradient id="logo_grad_2" x1="18" y1="8" x2="24" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#a855f7" />
                      <stop offset="1" stopColor="#6366f1" />
                    </linearGradient>
                    <linearGradient id="logo_grad_3" x1="28" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ec4899" />
                      <stop offset="1" stopColor="#db2777" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <span className="text-xl font-black bg-gradient-to-r from-slate-900 to-indigo-950 bg-clip-text text-transparent tracking-tight">WorkAxis</span>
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
                    className={`flex items-center w-full p-3.5 rounded-xl text-sm font-bold transition-all duration-200 group ${isParentActive(item)
                      ? "bg-indigo-50/70 text-indigo-700 shadow-sm"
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
                          className={`flex items-center p-2.5 rounded-xl text-sm font-bold transition-all duration-200 group ${isActive(child.href)
                            ? "bg-gradient-to-r from-[#5046e5] to-[#7c3aed] text-white shadow-sm"
                            : "text-slate-500 hover:bg-indigo-50/40 hover:text-indigo-600"
                            }`}
                        >
                          {child.icon && (
                            <child.icon
                              className={`h-4 w-4 mr-3 ${isActive(child.href)
                                ? "text-white"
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
                  className={`flex items-center p-3.5 rounded-xl text-sm font-bold transition-all duration-300 group ${isActive(item.href)
                    ? "bg-gradient-to-r from-[#5046e5] to-[#7c3aed] text-white shadow-md shadow-indigo-100/50 scale-[1.02]"
                    : "text-slate-500 hover:bg-indigo-50/40 hover:text-indigo-600"
                    }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 transition-colors ${isActive(item.href)
                      ? "bg-white/20 text-white"
                      : "bg-slate-100/50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600"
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
                  {user?.name || user?.personalDetails?.firstName ||
                    (role === "admin" ? "Admin User" : role === "super_admin" ? "Super Admin" : "Employee User")}
                </p>
                <p className="text-xs text-indigo-600 font-medium capitalize bg-indigo-50 px-2 py-0.5 rounded-full w-fit mt-0.5">{role}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Link
                href="/change-password"
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                title="Change Password"
                aria-label="Change Password"
              >
                <Lock className="w-5 h-5" />
              </Link>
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
                  <h2 className="text-xl font-black text-slate-900 leading-none">
                    {t("welcome") || "Hi"},{" "}
                    {user?.name || user?.personalDetails?.firstName ||
                      (role === "admin" ? "Admin" : role === "super_admin" ? "Super Admin" : "Employee")}!
                  </h2>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <span>Here Is Your Overview For Today</span>
                    <span className="text-slate-300">•</span>
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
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
                        <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {user?.name || user?.personalDetails?.firstName ||
                            (role === "admin" ? "Admin" : role === "super_admin" ? "Super Admin" : "Employee")}
                        </p>
                        <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider bg-indigo-50/70 px-2 py-0.5 rounded-full w-fit ml-auto mt-0.5">{role}</p>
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