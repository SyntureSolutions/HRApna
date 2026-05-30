'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/context/SessionContext';
import { 
  ArrowRight, ShieldCheck, Users, CreditCard, 
  FileSpreadsheet, Sparkles, CheckSquare, Zap, Activity
} from 'lucide-react';

export default function LandingPage() {
  const { user, loading } = useSession();
  const router = useRouter();

  // Helper to determine portal destination based on role
  const getPortalHref = () => {
    if (!user) return '/login';
    const role = user.role?.toLowerCase();
    if (role === 'admin' || role === 'hr') return '/payroll/employees';
    if (role === 'employee') return '/payroll/my-payslip';
    if (role === 'supervisor') return '/payroll/attendance';
    if (role === 'attendance_only') return '/payroll/attendance';
    if (user.isSales) return '/sales-dashboard/accounts';
    return '/payroll/employees';
  };

  const features = [
    {
      title: "Employee Roster Hub",
      desc: "Manage modern structural departments, operational business units, and high-density employee profiles.",
      icon: Users,
      color: "from-blue-600 to-indigo-600",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-100"
    },
    {
      title: "Bulk Sheet Importer",
      desc: "Process monthly Excel attendance records in seconds with real-time preview data grids and smart error checking.",
      icon: FileSpreadsheet,
      color: "from-indigo-600 to-purple-600",
      badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-100"
    },
    {
      title: "Precision Payroll System",
      desc: "Configure salaries, generate automated payslips, select tax regimes, and calculate advanced bonuses.",
      icon: CreditCard,
      color: "from-emerald-600 to-teal-600",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-100"
    },
    {
      title: "Sales Pipeline CRM",
      desc: "Seamless lead pipeline tracking, quotation records, team analytics boards, and account directories.",
      icon: CheckSquare,
      color: "from-orange-600 to-amber-600",
      badgeColor: "bg-orange-50 text-orange-700 border-orange-100"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans text-slate-800 flex flex-col justify-between">
      {/* Background Decorative Blurs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-br from-indigo-200/40 to-blue-200/40 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-purple-200/30 to-indigo-200/30 blur-[120px] pointer-events-none z-0" />

      {/* Top Navbar Header */}
      <header className="relative w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <img
            src="/WorkAxis-logo-HRMS.png"
            alt="WorkAxis Logo"
            className="h-9 w-auto object-contain shrink-0"
          />
          <span className="text-xl font-bold text-slate-900 tracking-tight">WorkAxis HRMS</span>
        </div>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-600 hidden sm:inline">
                Welcome back, <strong className="text-slate-900">{user.name || "User"}</strong>
              </span>
              <Link
                href={getPortalHref()}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-100 hover:shadow-lg transition-all"
              >
                Go to Portal <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors px-3 py-2"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center px-4.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold transition-all shadow-sm"
              >
                Register Now
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative flex-1 flex flex-col justify-center items-center px-6 py-12 z-10 text-center max-w-5xl mx-auto">
        {/* Glow Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-150 rounded-full text-xs font-bold text-indigo-700 uppercase tracking-wider mb-6 animate-pulse shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          Enterprise-Ready Suite
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
          Streamlined HR Management & <br />
          <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
            Automated Payroll Workflows
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mb-10 leading-relaxed">
          WorkAxis HRMS gives your organization modular control over employee profiles, excel spreadsheets attendance imports, financial claim tracking, and sales pipelines CRM directories.
        </p>

        {/* Hero Action CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full sm:w-auto mb-16">
          {loading ? (
            <div className="h-12 w-48 bg-slate-200 animate-pulse rounded-xl" />
          ) : user ? (
            <Link
              href={getPortalHref()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-base shadow-lg shadow-indigo-100 hover:shadow-xl hover:translate-y-[-1px] transition-all"
            >
              Enter Workspaces Portal
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-base shadow-lg shadow-indigo-100 hover:shadow-xl hover:translate-y-[-1px] transition-all"
              >
                Sign In to Workspace
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/auth/register"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl border border-slate-200 shadow-sm hover:shadow transition-all"
              >
                Register Account
              </Link>
            </>
          )}
        </div>

        {/* Feature Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl text-left">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <div 
                key={index}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 hover:shadow-lg hover:border-slate-300 transition-all flex gap-4 shadow-sm group hover:-translate-y-0.5"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 bg-gradient-to-br ${feat.color} text-white shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="relative w-full max-w-7xl mx-auto px-6 py-8 border-t border-slate-200/60 text-center z-10 mt-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} WorkAxis HRMS. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Secure Enterprise Data Encryption Enabled</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
