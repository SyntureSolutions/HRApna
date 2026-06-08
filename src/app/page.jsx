'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from '@/context/SessionContext';
import { 
  ArrowRight, Users, CreditCard, 
  Clock, Activity, CheckCircle2
} from 'lucide-react';

export default function LandingPage() {
  const { user, loading } = useSession();
  const router = useRouter();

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

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-slate-800 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* --- MINIMAL NAVBAR --- */}
      <header className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/WorkAxis-logo-HRMS.png"
              alt="WorkAxis Logo"
              className="h-8 w-auto object-contain shrink-0"
            />
            <span className="text-xl font-bold tracking-tight text-slate-900">WorkAxis</span>
          </div>

          <div className="flex items-center gap-4">
            {loading ? (
              <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            ) : user ? (
              <Link
                href={getPortalHref()}
                className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-5 py-2 rounded-full transition-all shadow-sm hover:shadow-md"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                  Log in
                </Link>
                <Link
                  href="/auth/register"
                  className="text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 px-5 py-2 rounded-full transition-all shadow-sm hover:shadow"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* --- PAGE 1 / FOLD 1: HERO --- */}
      <main className="flex-1 flex flex-col relative">
        {/* Background blobs for aesthetic */}
        <div className="absolute top-0 inset-x-0 h-[500px] overflow-hidden -z-10 pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-indigo-50/50 blur-[100px]" />
          <div className="absolute top-20 -left-20 w-[400px] h-[400px] rounded-full bg-blue-50/50 blur-[100px]" />
        </div>

        <section className="w-full max-w-6xl mx-auto px-6 pt-24 pb-20 flex flex-col items-center text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight max-w-4xl leading-[1.1]">
            Run payroll in minutes. <br className="hidden md:block" />
            <span className="text-indigo-600">Not days.</span>
          </h1>
          
          <p className="mt-6 text-lg md:text-xl text-slate-600 max-w-2xl leading-relaxed">
            Stop fighting with messy Excel sheets and compliance headaches. We built a straightforward HR and payroll system that actually works the way you do.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            {user ? (
               <Link
               href={getPortalHref()}
               className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-full shadow-lg shadow-indigo-600/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-lg flex items-center justify-center gap-2"
             >
               Open Dashboard <ArrowRight className="w-5 h-5" />
             </Link>
            ) : (
              <Link
                href="/auth/register"
                className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-full shadow-lg shadow-indigo-600/20 hover:shadow-xl hover:-translate-y-0.5 transition-all text-lg"
              >
                Get started for free
              </Link>
            )}
            <Link
              href="#how-it-works"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-slate-700 font-medium rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-lg"
            >
              See how it works
            </Link>
          </div>

          <div className="mt-16 flex items-center justify-center gap-8 text-sm text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Cancel anytime
            </div>
          </div>
        </section>

        {/* --- PAGE 2 / FOLD 2: FEATURES --- */}
        <section id="how-it-works" className="w-full bg-white border-t border-slate-100 py-24 relative overflow-hidden">
           <div className="max-w-6xl mx-auto px-6">
             <div className="mb-16 md:w-2/3">
               <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-4">
                 Everything you need to manage your team.
               </h2>
               <p className="text-lg text-slate-600 leading-relaxed">
                 We cut out the confusing jargon and focused on the tools you actually use every single month. From tracking time off to hitting the final "pay" button.
               </p>
             </div>

             <div className="grid md:grid-cols-3 gap-8">
               {/* Feature 1 */}
               <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-colors group">
                 <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                   <Users className="w-6 h-6 text-indigo-600" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 mb-3">Employee Directory</h3>
                 <p className="text-slate-600 leading-relaxed">
                   Keep all your employee documents, contact info, and bank details neatly organized in one secure place. No more digging through email threads.
                 </p>
               </div>

               {/* Feature 2 */}
               <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-colors group">
                 <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                   <Clock className="w-6 h-6 text-blue-600" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 mb-3">Attendance & Leave</h3>
                 <p className="text-slate-600 leading-relaxed">
                   Employees can request time off directly from their phone. Managers approve it in one click. It automatically syncs with payroll.
                 </p>
               </div>

               {/* Feature 3 */}
               <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/30 transition-colors group">
                 <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                   <CreditCard className="w-6 h-6 text-emerald-600" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 mb-3">One-Click Payroll</h3>
                 <p className="text-slate-600 leading-relaxed">
                   Taxes, deductions, and final payouts are calculated automatically. Generate professional payslips and accounting reports instantly.
                 </p>
               </div>
             </div>
           </div>
        </section>
      </main>

      {/* --- MINIMAL FOOTER --- */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-slate-900 rounded flex items-center justify-center">
              <Activity className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-sm">WorkAxis</span>
          </div>
          
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} WorkAxis. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
