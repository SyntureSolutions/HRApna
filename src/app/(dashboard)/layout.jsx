"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { toast, Toaster as SonnerToaster } from "sonner";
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
  IndianRupee,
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
  Timer,
  Search,
  MapPin,
  LifeBuoy,
} from "lucide-react";
import "../globals.css";
import { useSession } from "@/context/SessionContext";
import SupportChatWidget from "@/components/support/SupportChatWidget";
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
  const [allowedModules, setAllowedModules] = useState(null); // null means "fetching" or "failed to fetch" (failsafe)

  useEffect(() => {
    const fetchPerms = async () => {
        if (role && role !== 'super_admin' && role !== 'admin') {
            try {
                // Fetch with a short timeout to prevent hanging the UI
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                
                const res = await fetch('/api/admin/permissions?_t=' + Date.now(), { 
                    cache: 'no-store',
                    signal: controller.signal
                });
                clearTimeout(timeoutId);

                if (res.ok) {
                    const data = await res.json();
                    const myPerms = data.find(p => String(p.role).toLowerCase() === String(role).toLowerCase());
                    if (myPerms) {
                        setAllowedModules(myPerms.allowedModules || []);
                        return; // Successfully fetched!
                    }
                }
            } catch (e) {
                console.error("Failed to fetch permissions:", e);
            }
            // If it fails or errors, we set a default failsafe array to prevent blank sidebars
            setAllowedModules(["FAILSAFE"]);
        }
    };
    fetchPerms();
  }, [role]);

  const { user, isLoading, logout } = useSession();
  const { locale, changeLanguage, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  console.log("User From Layout: - ", user, "IsLoading: - ", isLoading);

  // --- GLOBAL NOTIFICATION TRACKER ---
  // We define this OUTSIDE the component so it is immune to React strict mode, re-renders, and closure traps.
  const [unreadCount, setUnreadCount] = useState(0);
  const pollingRef = useRef(false); // Prevent double-start in React StrictMode

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (user) {
      setRole(user.role);
    }
    setLoadingRole(false);
  }, [user, isLoading, router, pathname]);

  useEffect(() => {
    if (!user) return;
    if (pollingRef.current) return; // Already running — prevents React StrictMode double-fire
    pollingRef.current = true;

    const STORAGE_KEY = `seen_notifs_${user.id || user._id}`;

    // Load the set of already-seen notification IDs from localStorage
    const getSeen = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? new Set(JSON.parse(raw)) : null; // null = first ever load
      } catch { return null; }
    };

    const saveSeen = (set) => {
      try {
        // Keep only the last 200 IDs to avoid localStorage bloat
        const arr = [...set].slice(-200);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      } catch {}
    };

    const poll = async () => {
      try {
        const res = await fetch('/api/notifications?_t=' + Date.now(), { cache: 'no-store' });
        const data = await res.json();
        
        if (data.success) {
          const unread = data.notifications.filter(n => !n.read).length;
          setUnreadCount(unread);

          const seen = getSeen();

          if (seen === null) {
            // Very first time this user has loaded on this browser — record everything silently
            const firstSet = new Set(data.notifications.map(n => n._id));
            saveSeen(firstSet);
          } else {
            // Normal poll — fire popup only for brand-new unread notifications
            let fired = false;
            data.notifications.forEach(n => {
              if (!n.read && !seen.has(n._id)) {
                seen.add(n._id);
                saveSeen(seen);

                if (!fired) {
                  // Only show ONE popup at a time (the newest one)
                  fired = true;
                  toast.success(n.title, {
                    description: n.message,
                    position: 'top-right',
                    duration: 6000,
                    action: { label: 'View', onClick: () => router.push('/notifications') }
                  });
                }
              }
            });
          }
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    };

    poll();
    const interval = setInterval(poll, 4000);
  return () => {
      clearInterval(interval);
      pollingRef.current = false;
    };
  }, [user, router]);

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

    const supportTicketsNavItem = { name: "Support Tickets", href: "/support-tickets", icon: LifeBuoy };

    // KPI & Performance Management: exactly three sections per role
    const performanceHRNavItem = {
        name: "KPI & Performance",
        href: "/performance",
        icon: Award,
        children: [
            { name: "Dashboard", href: "/performance/dashboard", icon: LayoutDashboard },
            { name: "Review Management", href: "/performance/reviews", icon: CheckSquare },
            { name: "Performance Reports", href: "/performance/reports", icon: BarChart3 },
        ],
    };
    const performanceEmployeeNavItem = {
        name: "KPI & Performance",
        href: "/performance",
        icon: Award,
        children: [
            { name: "Dashboard", href: "/performance/my-dashboard", icon: LayoutDashboard },
            { name: "Monthly Appraisal", href: "/performance/my-appraisal", icon: CheckSquare },
            { name: "Performance History", href: "/performance/my-history", icon: History },
        ],
    };

    const adminNavigation = [
        { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
        { name: t("employeeDirectory"), href: "/payroll/employees", icon: Users },
        { name: t("attendanceDirectory"), href: "/payroll/attendance", icon: UserCheck },
        { name: t("shiftManagement") || "Shift Management", href: "/payroll/shifts", icon: Clock },
        { name: "Holiday Management", href: "/payroll/holidays", icon: Calendar },
        { name: "Project Management", href: "/payroll/projects", icon: Briefcase },
        { name: "Vendor Management", href: "/finance/vendors", icon: Building2 },
        { name: "Recruitment", href: "/recruitment", icon: Briefcase },
        { name: "Leave Stats", href: "/payroll/leaves", icon: CalendarRange },
        { name: "Leave Approvals", href: "/payroll/leave-approvals", icon: CheckSquare },
        { name: "WFH Approvals", href: "/payroll/attendance/wfh-approvals", icon: CheckSquare },
        { name: "Field Visit Approvals", href: "/payroll/attendance/field-visit-approvals", icon: CheckSquare },
        { name: "Field Tracking", href: "/payroll/attendance/field-tracking", icon: MapPin },
        { name: "Timesheet Approvals", href: "/payroll/timesheets", icon: Timer },
        { name: "Run Payroll (Batch)", href: "/payroll/run", icon: CalculatorIcon },
        { name: t("payslipGeneration") || "Payslip Generation", href: "/payroll/payslip/generate", icon: FileText },
        { name: "Tax Documents", href: "/payroll/taxes", icon: FileText },
        { name: "Payroll Settings", href: "/payroll/settings", icon: Settings2 },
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
    ];

    const hrNavigation = [
        { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
        { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
        performanceHRNavItem,
        { name: t("employeeDirectory"), href: "/payroll/employees", icon: Users },
        { name: t("attendanceDirectory"), href: "/payroll/attendance", icon: UserCheck },
        { name: t("shiftManagement") || "Shift Management", href: "/payroll/shifts", icon: Clock },
        { name: "Holiday Management", href: "/payroll/holidays", icon: Calendar },
        { name: "Project Management", href: "/payroll/projects", icon: Briefcase },
        { name: "Vendor Management", href: "/finance/vendors", icon: Building2 },
        { name: "Recruitment", href: "/recruitment", icon: Briefcase },
        { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
        { name: "Leave Stats", href: "/payroll/leaves", icon: CalendarRange },
        { name: "Leave Approvals", href: "/payroll/leave-approvals", icon: CheckSquare },
        { name: "WFH Approvals", href: "/payroll/attendance/wfh-approvals", icon: CheckSquare },
        { name: "Field Visit Approvals", href: "/payroll/attendance/field-visit-approvals", icon: CheckSquare },
        { name: "Field Tracking", href: "/payroll/attendance/field-tracking", icon: MapPin },
        { name: "Timesheet Approvals", href: "/payroll/timesheets", icon: Timer },
        { name: "My Timesheet", href: "/timesheet", icon: Timer },
        { name: "Reimbursement Approvals", href: "/payroll/reimbursements", icon: CheckSquare },
        { name: "My Reimbursements", href: "/my-reimbursements", icon: IndianRupee },
        { name: "Run Payroll (Batch)", href: "/payroll/run", icon: CalculatorIcon },
        { name: t("payslipGeneration") || "Payslip Generation", href: "/payroll/payslip/generate", icon: FileText },
        { name: "Tax Documents", href: "/payroll/taxes", icon: FileText },
        { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },
        { name: "Exit Management", href: "/exit", icon: LogOut },
    ];

    const orgAdminNavigation = [
    { name: "Admin Dashboard", href: "/dashboard/org-admin", icon: LayoutDashboard },
    performanceHRNavItem,
    { name: "Permissions & Access", href: "/admin/permissions", icon: ShieldCheck },
    { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
    { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
    { name: "Field Duty Check-in", href: "/attendance/field-duty", icon: MapPin },
    { name: "My Timesheet", href: "/timesheet", icon: Timer },
    { name: "My Reimbursements", href: "/my-reimbursements", icon: IndianRupee },
    { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },
    { name: t("employeeDirectory") || "Employee Directory", href: "/payroll/employees", icon: Users },
    { name: t("attendanceDirectory"), href: "/payroll/attendance", icon: UserCheck },
    { name: t("shiftManagement") || "Shift Management", href: "/payroll/shifts", icon: Clock },
    { name: "Project Management", href: "/payroll/projects", icon: Briefcase },
    { name: "Leave Stats", href: "/payroll/leaves", icon: CalendarRange },
    { name: "Leave Approvals", href: "/payroll/leave-approvals", icon: CheckSquare },
    { name: "WFH Approvals", href: "/payroll/attendance/wfh-approvals", icon: CheckSquare },
    { name: "Field Visit Approvals", href: "/payroll/attendance/field-visit-approvals", icon: CheckSquare },
    { name: "Field Tracking", href: "/payroll/attendance/field-tracking", icon: MapPin },
    { name: "Timesheet Approvals", href: "/payroll/timesheets", icon: Timer },
    { name: "Reimbursement Approvals", href: "/payroll/reimbursements", icon: CheckSquare },
    { name: "Holiday Management", href: "/payroll/holidays", icon: Calendar },
    { name: "Run Payroll (Batch)", href: "/payroll/run", icon: CalculatorIcon },
    { name: t("payslipGeneration") || "Payslip Generation", href: "/payroll/payslip/generate", icon: FileText },
    { name: "Payroll Reports", href: "/payroll/reports", icon: BarChart3 },
    { name: "Tax Documents", href: "/payroll/taxes", icon: FileText },
    { name: "Geo Location Settings", href: "/payroll/settings", icon: Settings2 },
    { name: "Vendor Management", href: "/finance/vendors", icon: Building2 },
    { name: "Recruitment", href: "/recruitment", icon: Briefcase },
    {
      name: t("crmManagement"),
      href: "/dashboard/crm",
      icon: Cog,
      children: [
        { name: t("organizations"), href: "/crm/organizations", icon: Building2 },
        { name: t("department"), href: "/crm/department", icon: Building2 },
        { name: t("employee"), href: "/crm/employeeType", icon: Contact },
        { name: t("attendanceThresholds"), href: "/crm/attendance-thresholds", icon: Target },
        { name: t("orgChart"), href: "/crm/org-chart", icon: GitGraph },
        { name: t("orgSettings"), href: "/crm/org-settings", icon: Settings2 },
        { name: "User Management", href: "/admin/users", icon: ShieldCheck },
      ],
    },
  ];

  const supervisorNavigation = [
    { name: "My Timesheet", href: "/timesheet", icon: Timer },
  ];

  let employeeNavigation = [
    { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
    { name: t("myLeaves") || "My Leaves", href: "/ess?tab=leaves", icon: CalendarRange },
    { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
    performanceEmployeeNavItem,
    { name: "Field Duty Check-in", href: "/attendance/field-duty", icon: MapPin },
    { name: "My Timesheet", href: "/timesheet", icon: Timer },
    { name: "Reimbursements", href: "/my-reimbursements", icon: IndianRupee },
    { name: t("hrHelpdesk") || "HR Helpdesk", href: "/helpdesk", icon: MessageSquare },
    { name: "Exit Management", href: "/exit", icon: LogOut },
  ];

  const attendanceOnlyNavigation = [
    { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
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
    // God Mode: See everything
    navigation = [
      { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
      { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
      supportTicketsNavItem,
      ...adminNavigation
    ];
  } else if (role === "admin") {
    // Admin gets full management dashboard
    navigation = [performanceHRNavItem, ...adminNavigation];
  } else if (role === "org_admin") {
    // Org Admin gets only CRM and settings, no payroll
    navigation = orgAdminNavigation;
  } else if (role === "hr") {
    // HR only handles employees, attendance, JVs, and leaves (No CRM)
    navigation = hrNavigation;
  } else if (role === "supervisor") {
    // Supervisor gets ESS and limited team management (no payroll)
    navigation = [
      { name: t("myPortal") || "ESS Dashboard", href: "/ess", icon: Eye },
      { name: t("attendance") || "Attendance Punch", href: "/attendance", icon: UserCheck },
      { name: t("attendanceDirectory"), href: "/payroll/attendance", icon: UserCheck },
      { name: t("leaveManagement"), href: "/payroll/leaves", icon: CalendarRange },
      { name: "Leave Approvals", href: "/payroll/leave-approvals", icon: CheckSquare },
      performanceEmployeeNavItem,
    ];
  } else if (role === "employee") {
    navigation = applyGranularPermissions(employeeNavigation);
  } else if (role === "attendance_only") {
    navigation = attendanceOnlyNavigation;
  } else {
    navigation = [];
  }

  console.log("Navigation :- ", navigation);

  // --- FAIL-SAFE RBAC FILTERING ---
  // Only filter if allowedModules is NOT null (meaning it finished fetching) 
  // AND NOT "FAILSAFE" (meaning it crashed and should show everything)
  if (role !== 'super_admin' && role !== 'admin' && allowedModules !== null && !allowedModules.includes("FAILSAFE")) {
      const hasAccess = (navHref, navName) => {
          if (!navHref) return true;
          const href = navHref.toLowerCase();
          
          if (href === '/payroll/settings') return allowedModules.includes('Geo Location Settings') || allowedModules.includes('Payroll Settings');
          if (href === '/admin/permissions') return allowedModules.includes('Permissions & Access');
          if (href === '/dashboard/crm' || href.startsWith('/crm')) return allowedModules.includes('CRM Management');
          if (href === '/admin/users') return allowedModules.includes('User Management');
          
          // ESS & Self Service
          if (href === '/ess') return allowedModules.includes('My Portal');
          if (href === '/timesheet') return allowedModules.includes('My Timesheet');
          if (href === '/my-reimbursements') return allowedModules.includes('My Reimbursements');
          if (href === '/helpdesk') return allowedModules.includes('HR Helpdesk');
          if (href === '/attendance') return allowedModules.includes('Attendance Punch');
          
          // Core HR
          if (href === '/payroll/employees') return allowedModules.includes('Employee Directory');
          if (href === '/payroll/attendance') return allowedModules.includes('Attendance Directory');
          if (href === '/payroll/shifts') return allowedModules.includes('Shift Management');
          if (href === '/payroll/projects') return allowedModules.includes('Project Management');
          
          // Leave & Approvals
          if (href === '/payroll/leaves') return allowedModules.includes('Leave Stats');
          if (href === '/payroll/leave-approvals') return allowedModules.includes('Leave Approvals');
          if (href === '/payroll/attendance/wfh-approvals') return allowedModules.includes('WFH Approvals');
          if (href === '/payroll/attendance/field-visit-approvals') return allowedModules.includes('Field Visit Approvals');
          if (href === '/payroll/timesheets') return allowedModules.includes('Timesheet Approvals');
          if (href === '/payroll/reimbursements') return allowedModules.includes('Reimbursement Approvals');
          if (href === '/payroll/holidays') return allowedModules.includes('Holiday Management');
          
          // Payroll & Finance
          if (href === '/payroll/run') return allowedModules.includes('Run Payroll (Batch)');
          if (href === '/payroll/payslip/generate') return allowedModules.includes('Payslip Generation');
          if (href === '/payroll/reports') return allowedModules.includes('Payroll Reports');
          if (href === '/payroll/taxes') return allowedModules.includes('Tax Documents');
          if (href === '/finance/vendors') return allowedModules.includes('Vendor Management');
          
          // Talent
          if (href === '/recruitment') return allowedModules.includes('Recruitment');
          
          return true; // fallback
      };

      navigation = navigation.map(item => {
          if (item.children) {
              return { ...item, children: item.children.filter(child => hasAccess(child.href, child.name)) };
          }
          return item;
      }).filter(item => {
          if (item.children) return item.children.length > 0;
          return hasAccess(item.href, item.name);
      });
  }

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
    <div className="hr-app-theme min-h-screen bg-wa-mist">
      <div
        className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } fixed inset-y-0 left-0 z-50 w-80 bg-gradient-to-b from-[#4B168C] via-[#340C63] to-[#260747] shadow-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col h-screen`}
      >
        <div className="flex-shrink-0 px-6 py-5 flex items-center justify-center">
          <Link
            href={
              role === 'admin' ? '/payroll/employees' :
                role === 'hr' ? '/payroll/employees' :
                  role === 'employee' ? '/ess' :
                    role === 'supervisor' ? '/payroll/attendance' :
                      role === 'attendance_only' ? '/attendance' :
                        '/payroll/employees'
            }
            className="w-full flex items-center justify-center hover:opacity-95 transition-opacity"
          >
            <div className="flex items-center gap-3 px-3 py-1.5 transition-transform hover:scale-105">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-md">
                <img
                  src="/icon.png"
                  alt="HR Apna"
                  className="h-11 w-11 object-contain"
                />
              </span>
              <div className="flex flex-col text-left">
                <span className="text-3xl font-black tracking-tight text-white leading-none">
                  HR{" "}
                  <span className="bg-gradient-to-r from-[#C49BFF] via-[#A97DF0] to-[#85B6F5] bg-clip-text text-transparent">Apna</span>
                </span>
                <span className="text-[11px] font-semibold text-white/70 uppercase tracking-widest mt-1.5">
                  HR & Payroll
                </span>
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto no-scrollbar">
          {navigation?.map((item) => (
            <div key={item.name} className="space-y-1">
              {item.children ? (
                <div>
                  <button
                    onClick={() => toggleMenu(item.name)}
                    className={`flex items-center w-full px-4 py-3 rounded-[14px] text-sm font-semibold transition-all duration-200 group ${isParentActive(item)
                      ? "bg-gradient-to-r from-[#6E35B8] to-[#521A96] text-white ring-1 ring-[#C49BFF]/30 shadow-lg shadow-[#1A0433]/40"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    aria-expanded={openMenu === item.name}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center mr-3 transition-colors ${isParentActive(item)
                        ? "text-white"
                        : "text-white/70 group-hover:text-white"
                        }`}
                    >
                      <item.icon className="h-5 w-5" strokeWidth={2.5} />
                    </div>
                    <span className="flex-1 text-left capitalize">{item.name}</span>
                    <div
                      className={`transition-transform duration-200 ${openMenu === item.name ? "rotate-180" : ""
                        }`}
                    >
                      <ChevronDown className={`h-4 w-4 ${isParentActive(item) ? "text-white" : "text-white/50 group-hover:text-white"}`} />
                    </div>
                  </button>

                  {openMenu === item.name && (
                    <div className="ml-4 pl-4 mt-2 space-y-1 border-l-2 border-slate-100">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center px-4 py-2.5 rounded-[12px] text-sm font-semibold transition-all duration-200 group ${isActive(child.href)
                            ? "bg-white/15 text-white shadow-sm"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                            }`}
                        >
                          {child.icon && (
                            <child.icon
                              className={`h-4 w-4 mr-3 ${isActive(child.href)
                                ? "text-white"
                                : "text-white/70 group-hover:text-white"
                                }`}
                            />
                          )}
                          <span className="capitalize">{child.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 rounded-[14px] text-sm font-semibold transition-all duration-300 group ${isActive(item.href)
                    ? "bg-gradient-to-r from-[#6E35B8] to-[#521A96] text-white ring-1 ring-[#C49BFF]/30 shadow-lg shadow-[#1A0433]/40"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                >
                  <div
                    className={`w-6 h-6 flex items-center justify-center mr-3 transition-colors ${isActive(item.href)
                      ? "text-white"
                      : "text-white/70 group-hover:text-white"
                      }`}
                  >
                    <item.icon className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <span className="capitalize">{item.name}</span>
                </Link>
              )}
            </div>
          ))}
        </nav>

        <div className="flex-shrink-0 p-4 border-t border-white/10">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => { logout(); router.push("/login"); }}>
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <LogOut className="w-5 h-5 text-white transform rotate-180" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  Logout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="lg:ml-80">
        {/* Global Toasters */}
        {/* Removed duplicate SonnerToaster as it's already in src/app/layout.js */}
        
        <header className="sticky top-0 z-40 bg-wa-mist pt-4 px-6 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-white hover:shadow-sm transition-all"
              >
                {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
            
            <div className="flex items-center justify-end w-full lg:w-auto space-x-4">
              {/* Mockup Search Bar */}
              <div className="hidden md:flex relative items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-4" />
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="pl-10 pr-4 py-2.5 w-64 rounded-full bg-white text-sm font-medium outline-none text-slate-600 placeholder:text-slate-400 shadow-sm border border-slate-100 focus:ring-2 focus:ring-wa-primary/20"
                />
              </div>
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
                  <DropdownMenuTrigger className="flex items-center space-x-3 outline-none group cursor-pointer hover:opacity-80 transition-opacity">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-wa-primary font-bold shadow-sm">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="text-left hidden sm:block">
                      <p className="text-sm font-bold text-slate-800 leading-tight">
                        {user?.personalDetails?.firstName || user?.name || "Admin"}
                      </p>
                      <p className="text-[10px] text-slate-500 font-semibold capitalize">{role === "org_admin" ? "Org Admin" : role === "hr" ? "HR Manager" : role === "supervisor" ? "Supervisor" : "Employee"}</p>
                    </div>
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
        </header>
        <main className="bg-wa-mist min-h-[calc(100vh-80px)] p-6">{children}</main>
      </div>

      {/* Floating "?" support chat for ticket requesters; Super Admin uses the sidebar inbox */}
      {["org_admin", "hr", "admin"].includes(role) && <SupportChatWidget user={user} />}

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}