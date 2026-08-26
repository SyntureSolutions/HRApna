"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
    LayoutDashboard,
    FileText,
    ShieldCheck,
    Calculator,
    Download,
    Eye,
    TrendingUp,
    Calendar,
    ArrowUpRight,
    Search,
    ChevronRight,
    CheckCircle2,
    AlertTriangle,
    PlusCircle,
    Info,
    Wallet,
    Percent,
    Trophy,
    Clock,
    CalendarDays,
    Building,
    History,
    FilePlus2,
    X,
    ListTodo,
    Plus,
    ChevronLeft,
    Receipt,
    LogIn,
    LogOut,
    Timer,
    CheckCheck,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { format } from "date-fns";
import { useSession } from "@/context/SessionContext";
import { useLanguage } from "@/context/LanguageContext";
import ESSLeaveManagement from "@/components/payroll/ess-leave-management";
import ESSTalentDashboard from "@/components/talent/ess-talent-dashboard";
import ESSReimbursement from "@/components/payroll/ess-reimbursement";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { generatePayslipPDF } from "@/lib/utils/payslipPdfGenerator";

const TabButton = ({ active, label, icon: Icon, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all duration-300 border-b-2 ${active
            ? 'border-indigo-600 text-indigo-600'
            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
    >
        <Icon className={`w-4 h-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
        {label}
    </button>
);

const Card = ({ children, className = "" }) => (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
        {children}
    </div>
);

const StatCard = ({ title, value, sub, icon: Icon, color = "indigo" }) => {
    const colors = {
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100 shadow-indigo-100/50",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 shadow-emerald-100/50",
        amber: "bg-amber-50 text-amber-600 border-amber-100 shadow-amber-100/50",
    };
    return (
        <Card className="p-6 border-none shadow-lg">
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${colors[color]} border`}>
                    <Icon className="w-6 h-6" />
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</h4>
                    <p className="text-2xl font-black text-slate-900 leading-tight mt-0.5">{value}</p>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">{sub}</p>
                </div>
            </div>
        </Card>
    );
};

function ESSDashboardContent() {
    const searchParams = useSearchParams();
    const tabParam = searchParams.get("tab");
    const { user, loading: sessionLoading } = useSession();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState(tabParam || "overview");

    useEffect(() => {
        if (tabParam) {
            setActiveTab(tabParam);
        }
    }, [tabParam]);
    const [loading, setLoading] = useState(true);
    const [employee, setEmployee] = useState(null);
    const [payslips, setPayslips] = useState([]);
    const [investments, setInvestments] = useState(null);
    const [taxDocuments, setTaxDocuments] = useState([]);
    const [assignedAssets, setAssignedAssets] = useState([]);

    const [showPolicyModal, setShowPolicyModal] = useState(false);
    const [selectedFY, setSelectedFY] = useState("2025-26");
    const [selectedMonth, setSelectedMonth] = useState("All");
    const [previewSlip, setPreviewSlip] = useState(null);
    const [userRoster, setUserRoster] = useState([]);
    const [otRequests, setOtRequests] = useState([]);
    const [coRequests, setCoRequests] = useState([]);
    const [coBalance, setCoBalance] = useState(0);

    // Attendance Punch States
    const [punchStatus, setPunchStatus] = useState(null); // null | 'in' | 'out'
    const [punchInTime, setPunchInTime] = useState(null);
    const [punchOutTime, setPunchOutTime] = useState(null);
    const [isPunching, setIsPunching] = useState(false);
    const [liveTime, setLiveTime] = useState(new Date());
    const [workedSeconds, setWorkedSeconds] = useState(0);
    const [employeeShift, setEmployeeShift] = useState(null); // { name, startTime, endTime }

    // Timesheet States
    const [projects, setProjects] = useState([]);
    const [timesheet, setTimesheet] = useState(null);
    const [timesheetEntries, setTimesheetEntries] = useState([]);
    const [weekStartDate, setWeekStartDate] = useState(() => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday
        const monday = new Date(d.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return monday;
    });
    const [isSavingTimesheet, setIsSavingTimesheet] = useState(false);


    const fetchRequests = async (empId) => {
        try {
            if (!empId) return;
            const [otRes, coRes] = await Promise.all([
                fetch(`/api/payroll/overtime?employeeId=${empId}`),
                fetch(`/api/payroll/comp-off?employeeId=${empId}`)
            ]);
            const otData = await otRes.json();
            const coData = await coRes.json();
            if (otData.success) setOtRequests(otData.requests);
            if (coData.success) {
                setCoRequests(coData.requests);
                setCoBalance(coData.balance);
            }
        } catch (error) {
            console.error("Error fetching requests:", error);
        }
    };

    const fetchProjects = async () => {
        try {
            const res = await fetch('/api/tasks/projects?status=Active');
            const data = await res.json();
            if (data.success) setProjects(data.projects);
        } catch (error) {
            console.error("Error fetching projects:", error);
        }
    };

    const fetchTimesheet = async (empId, weekDate) => {
        try {
            const res = await fetch(`/api/tasks/timesheets?employeeId=${empId}&weekStartDate=${weekDate.toISOString()}`);
            const data = await res.json();
            if (data.success) {
                setTimesheet(data.timesheet);
                setTimesheetEntries(data.entries || []);
            } else {
                setTimesheet(null);
                setTimesheetEntries([]);
            }
        } catch (error) {
            console.error("Error fetching timesheet:", error);
        }
    };

    // Live clock ticker
    useEffect(() => {
        const ticker = setInterval(() => {
            setLiveTime(new Date());
            if (punchStatus === 'in' && punchInTime) {
                const diff = Math.floor((new Date() - new Date(punchInTime)) / 1000);
                setWorkedSeconds(diff);
            }
        }, 1000);
        return () => clearInterval(ticker);
    }, [punchStatus, punchInTime]);

    useEffect(() => {
        if (user?.id) {
            fetchDashboardData(user.id);
            fetchUserRoster(user.id);
            fetchRequests(user.id);
            fetchProjects();
            fetchTimesheet(user.id, weekStartDate);
            fetchTodayPunchStatus(user.id);
            fetchEmployeeShift(user.id);
        } else if (!sessionLoading && !user) {
            setLoading(false);
        }
    }, [user, sessionLoading, weekStartDate]);



    const fetchEmployeeShift = async (empId) => {
        try {
            const res = await fetch(`/api/payroll/employees/${empId}`);
            const data = await res.json();
            const shiftId = data?.jobDetails?.defaultShift;
            if (shiftId) {
                const shiftRes = await fetch(`/api/payroll/shifts/${shiftId}`);
                const shiftData = await shiftRes.json();
                if (shiftData.success && shiftData.shift) {
                    setEmployeeShift(shiftData.shift);
                }
            } else {
                // Fall back to the org default shift
                const defRes = await fetch('/api/payroll/shifts?isDefault=true');
                const defData = await defRes.json();
                if (defData.success && defData.shifts?.length > 0) {
                    setEmployeeShift(defData.shifts[0]);
                }
            }
        } catch (err) {
            console.error('Failed to fetch employee shift:', err);
        }
    };

    const fetchTodayPunchStatus = async (empId) => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const res = await fetch(`/api/payroll/attendance?employeeId=${empId}&date=${today}`);
            const data = await res.json();
            const record = Array.isArray(data.attendance) ? data.attendance[0] : (Array.isArray(data.records) ? data.records[0] : data.record);
            if (record) {
                if (record.checkOut) {
                    setPunchStatus('out');
                    setPunchInTime(record.checkIn);
                    setPunchOutTime(record.checkOut);
                } else if (record.checkIn) {
                    setPunchStatus('in');
                    setPunchInTime(record.checkIn);
                }
            }
        } catch (err) {
            console.error('Failed to fetch punch status:', err);
        }
    };

    const handlePunch = async () => {
        if (isPunching) return;
        setIsPunching(true);

        const executePunch = async (locationData = null) => {
            try {
                const now = new Date().toISOString();
                const today = new Date().toISOString().split('T')[0];
                
                const payload = {
                    employeeId: user.id,
                    employee: user.id, // For fallback compatibility
                    date: today,
                    attendanceMethod: 'Web',
                };
                
                if (locationData) {
                    payload.location = {
                        type: 'Point',
                        coordinates: [locationData.lng, locationData.lat],
                        accuracy: locationData.accuracy
                    };
                }

                if (punchStatus !== 'in') {
                    // PUNCH IN
                    payload.checkIn = now;
                    payload.status = 'Present';
                    
                    const res = await fetch('/api/payroll/attendance', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Punch-in failed');
                    setPunchStatus('in');
                    setPunchInTime(now);
                    setWorkedSeconds(0);
                    toast.success('Punched In successfully!');
                } else {
                    // PUNCH OUT - use PUT to update existing record
                    payload.checkOut = now;
                    const res = await fetch('/api/payroll/attendance', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Punch-out failed');
                    setPunchStatus('out');
                    setPunchOutTime(now);
                    toast.success('Punched Out successfully!');
                }
            } catch (err) {
                toast.error(err.message);
            } finally {
                setIsPunching(false);
            }
        };

        // Get location before punching
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    executePunch({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    console.warn("Geolocation error:", error);
                    // Execute without location if they deny, backend might reject if geofencing is enabled
                    executePunch();
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        } else {
            executePunch();
        }
    };

    const formatWorkedTime = (secs) => {
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    };

    const changeWeek = (offset) => {        const newDate = new Date(weekStartDate);
        newDate.setDate(newDate.getDate() + (offset * 7));
        setWeekStartDate(newDate);
    };

    const handleSaveTimesheet = async (isSubmit = false) => {
        setIsSavingTimesheet(true);
        try {
            const res = await fetch('/api/tasks/timesheets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee: user.id,
                    weekStartDate: weekStartDate.toISOString(),
                    entries: timesheetEntries,
                    status: isSubmit ? 'Submitted' : 'Draft'
                })
            });
            const data = await res.json();
            if (data.success) {
                toast.success(`Timesheet ${isSubmit ? 'Submitted' : 'Saved'}`);
                fetchTimesheet(user.id, weekStartDate);
            } else {
                toast.error(data.error || "Failed to save");
            }
        } catch (error) {
            toast.error("Failed to save timesheet");
        } finally {
            setIsSavingTimesheet(false);
        }
    };

    const addTimesheetEntry = () => {
        setTimesheetEntries([...timesheetEntries, {
            project: '',
            task: '',
            date: new Date(weekStartDate).toISOString(),
            hours: 0,
            description: ''
        }]);
    };

    const updateTimesheetEntry = (index, field, value) => {
        const newEntries = [...timesheetEntries];
        newEntries[index][field] = value;
        setTimesheetEntries(newEntries);
    };

    const removeTimesheetEntry = (index) => {
        setTimesheetEntries(timesheetEntries.filter((_, i) => i !== index));
    };

    const fetchUserRoster = async (empId) => {
        try {
            const start = new Date().toISOString();
            const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
            const res = await fetch(`/api/payroll/roster?employeeId=${empId}&startDate=${start}&endDate=${end}`);
            const data = await res.json();
            if (data.success) setUserRoster(data.roster || []);
        } catch (error) {
            console.error("Failed to fetch roster", error);
        }
    };

    const handleDownload = (filename, content) => {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast.success(`Downloaded ${filename}`);
    };

    const handleDownloadPDF = (slip) => {
        try {
            generatePayslipPDF(slip, employee);
            toast.success("Payslip PDF Downloaded");
        } catch (error) {
            console.error("PDF Generation Error:", error);
            toast.error("Failed to generate PDF");
        }
    };

    const fetchDashboardData = async (employeeId) => {
        try {
            setLoading(true);
            const [empRes, slipsRes, invRes, taxDocsRes] = await Promise.all([
                fetch(`/api/payroll/employees/${employeeId}`),
                fetch(`/api/payroll/payslip?employeeId=${employeeId}&status=Final`),
                fetch(`/api/payroll/investments?employeeId=${employeeId}&financialYear=2025-26`),
                fetch(`/api/payroll/taxes/documents?employeeId=${employeeId}`)
            ]);

            const empData = await empRes.json();
            const slipsData = await slipsRes.json();
            const invData = await invRes.json();
            const taxDocsData = await taxDocsRes.json();

            setEmployee(empData);
            setPayslips(slipsData.payslips || []);
            setInvestments(invData);
            if (taxDocsData.success) {
                setTaxDocuments(taxDocsData.documents || []);
            }
            
            // Fetch assets assigned to this employee
            if (empData?.employeeId) {
                try {
                    const assetsRes = await fetch(`/api/assets?assignedTo=${empData.employeeId}`);
                    const assetsData = await assetsRes.json();
                    setAssignedAssets(Array.isArray(assetsData) ? assetsData : (assetsData?.assets || []));
                } catch (assetErr) {
                    console.error("Failed to fetch assets", assetErr);
                }
            }
        } catch (error) {
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    const [form80C, setForm80C] = useState({ ppf: 0, elss: 0, lic: 0, others: 0 });
    const [form80D, setForm80D] = useState({ mediclaimSelf: 0 });
    const [hraData, setHraData] = useState({ annualRent: 0, landlordPan: '' });

    useEffect(() => {
        if (investments?.sections) {
            setForm80C(investments.sections.section80C || { ppf: 0, elss: 0, lic: 0, others: 0 });
            setForm80D(investments.sections.section80D || { mediclaimSelf: 0 });
            setHraData(investments.sections.hra || { annualRent: 0, landlordPan: '' });
        }
    }, [investments]);

    if (loading || sessionLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const latestPayslip = payslips[0] || null;

    const handleSaveDeclaration = async (submit = false) => {
        try {
            const res = await fetch('/api/payroll/investments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId: user?.id,
                    financialYear: "2025-26",
                    sections: {
                        section80C: form80C,
                        section80D: form80D,
                        hra: hraData
                    },
                    submit
                })
            });

            if (!res.ok) throw new Error("Failed to save");
            toast.success(submit ? "Declaration submitted for review!" : "Draft saved successfully");
            fetchDashboardData(user?.id);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const getMonthName = (monthNumber) => {
        const date = new Date();
        date.setMonth(monthNumber - 1);
        return date.toLocaleString('en-US', { month: 'long' });
    };

    const safeFormatDate = (year, month) => {
        if (!year || !month) return 'N/A';
        try {
            const date = new Date(year, month - 1, 1);
            return format(date, 'MMM yyyy');
        } catch (e) {
            return 'N/A';
        }
    };

    const StatusBadge = ({ status, label }) => {
        const styles = {
            'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
            'Approved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
            'Rejected': 'bg-rose-50 text-rose-700 border-rose-200',
            'Earn': 'bg-emerald-50 text-emerald-700 border-emerald-200',
            'Use': 'bg-indigo-50 text-indigo-700 border-indigo-200'
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${styles[status]}`}>
                {label || status}
            </span>
        );
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header Welcome Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                            {t("welcomeBack")}, {employee?.personalDetails?.firstName}! 👋
                        </h1>
                        <p className="text-slate-500 mt-2 flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            Your payroll and tax profile is compliant for FY 2025-26
                        </p>
                    </div>
                </div>

                {/* Main Navigation Tabs */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
                    <nav className="flex px-2 overflow-x-auto no-scrollbar">
                        <TabButton
                            active={activeTab === "overview"}
                            label={t("overview")}
                            icon={LayoutDashboard}
                            onClick={() => setActiveTab("overview")}
                        />
                        <TabButton
                            active={activeTab === "payslips"}
                            label={t("payslipsGallery")}
                            icon={FileText}
                            onClick={() => setActiveTab("payslips")}
                        />
                        <TabButton
                            active={activeTab === "tax"}
                            label={t("taxAndInvestments")}
                            icon={ShieldCheck}
                            onClick={() => setActiveTab("tax")}
                        />
                        <TabButton
                            active={activeTab === "projection"}
                            label={t("salaryProjection")}
                            icon={Calculator}
                            onClick={() => setActiveTab("projection")}
                        />
                        <TabButton
                            active={activeTab === "leaves"}
                            label={t("myLeaves")}
                            icon={Calendar}
                            onClick={() => setActiveTab("leaves")}
                        />
                        <TabButton
                            active={activeTab === "talent"}
                            label={t("talentMatrix")}
                            icon={Trophy}
                            onClick={() => setActiveTab("talent")}
                        />
                        <TabButton
                            active={activeTab === 'shifts'}
                            onClick={() => setActiveTab('shifts')}
                            icon={Clock}
                            label={t("myShifts")}
                        />
                        <TabButton
                            active={activeTab === 'ot-coff'}
                            onClick={() => setActiveTab('ot-coff')}
                            icon={History}
                            label={t("otAndCOff")}
                        />
                        <TabButton
                            active={activeTab === 'timesheets'}
                            onClick={() => setActiveTab('timesheets')}
                            icon={ListTodo}
                            label={t("myTimesheets")}
                        />
                    </nav>
                </div>

                {activeTab === "overview" && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column: Key Stats */}
                        <div className="md:col-span-2 space-y-8">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <Card className="p-6 bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none shadow-indigo-100">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-2 bg-white/20 rounded-lg">
                                            <Wallet className="w-5 h-5 text-white" />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-1 rounded">Latest Pay</span>
                                    </div>

                                    <h3 className="text-3xl font-black mb-1">₹{latestPayslip?.netSalary?.toLocaleString() || '0'}</h3>
                                    <p className="text-indigo-100 text-sm">Disbursed for {latestPayslip ? safeFormatDate(latestPayslip.year, latestPayslip.month) : 'N/A'}</p>
                                    <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center text-xs">
                                        <span className="opacity-80">Gross: ₹{latestPayslip?.grossSalary?.toLocaleString() || '0'}</span>
                                        <button type="button" onClick={() => setActiveTab("payslips")} className="flex items-center gap-1 hover:underline">View Breakdown <ChevronRight className="w-3 h-3" /></button>
                                    </div>
                                </Card>

                                <Card className="p-6">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-2 bg-emerald-50 rounded-lg">
                                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total YTD Earnings</span>
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 mb-1">₹1,24,500</h3>
                                    <p className="text-slate-500 text-sm">For Financial Year 2025-26</p>
                                    <div className="mt-6 pt-6 border-t border-slate-100 flex items-center gap-2">
                                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                            <div className="bg-emerald-500 h-full w-[35%]"></div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400">35%</span>
                                    </div>
                                </Card>
                            </div>

                            {/* Recent Activity / Announcements */}
                            <Card className="p-0 overflow-hidden">
                                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                                    <h3 className="font-bold text-slate-900">Recent Payroll Events</h3>
                                    <button onClick={() => setShowPolicyModal(true)} className="text-xs text-indigo-600 font-semibold hover:underline">Check Policy</button>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    <div className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-blue-600 shrink-0">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-slate-900">December 2025 Payslip Generated</p>
                                            <p className="text-[10px] text-slate-500">December 31, 2025</p>
                                        </div>
                                        <button onClick={() => handleDownload('Payslip-Dec-2025.txt', 'Payslip Content for December 2025...')} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                                        <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                                            <Percent className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-slate-900">80C Declaration Approved</p>
                                            <p className="text-[10px] text-slate-500">December 28, 2025</p>
                                        </div>
                                        <div className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">Success</div>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Right Column: Mini Widgets */}
                        <div className="space-y-8">
                            {/* Attendance Punch Widget */}
                            <Card className={`p-6 border-2 transition-all duration-500 ${
                                punchStatus === 'in'
                                    ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300'
                                    : punchStatus === 'out'
                                    ? 'bg-gradient-to-br from-slate-50 to-gray-50 border-slate-200'
                                    : 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200'
                            }`}>
                                {/* Live Clock */}
                                <div className="text-center mb-3">
                                    <p className="text-3xl font-black text-slate-800 tracking-tight font-mono">
                                        {liveTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </p>
                                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                                        {liveTime.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </p>
                                </div>

                                {/* Shift Time */}
                                {employeeShift && (
                                    <div className="flex items-center justify-center gap-2 mb-4 py-2 px-3 bg-white/70 rounded-lg border border-white/50">
                                        <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                        <span className="text-xs font-bold text-indigo-700">
                                            {employeeShift.name}: {employeeShift.startTime} – {employeeShift.endTime}
                                        </span>
                                        {/* Late indicator */}
                                        {!punchStatus && (() => {
                                            const [sh, sm] = employeeShift.startTime.split(':').map(Number);
                                            const shiftStart = new Date();
                                            shiftStart.setHours(sh, sm, 0, 0);
                                            return liveTime > shiftStart ? (
                                                <span className="text-[9px] font-black text-rose-600 bg-rose-100 px-1.5 py-0.5 rounded">LATE</span>
                                            ) : null;
                                        })()}
                                    </div>
                                )}

                                {/* Status Badge */}
                                <div className="flex justify-center mb-4">
                                    {punchStatus === 'in' && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
                                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                            Working — {formatWorkedTime(workedSeconds)}
                                        </span>
                                    )}
                                    {punchStatus === 'out' && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">
                                            <CheckCheck className="w-3 h-3" /> Day Complete
                                        </span>
                                    )}
                                    {!punchStatus && (
                                        <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">
                                            <Timer className="w-3 h-3" /> Not Punched In
                                        </span>
                                    )}
                                </div>

                                {/* Punch-in / Punch-out Times */}
                                {(punchInTime || punchOutTime) && (
                                    <div className="flex justify-around text-center mb-4 bg-white/60 rounded-xl p-3">
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">In</p>
                                            <p className="text-sm font-black text-emerald-700">
                                                {punchInTime ? new Date(punchInTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '--'}
                                            </p>
                                        </div>
                                        <div className="w-px bg-slate-200" />
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Out</p>
                                            <p className="text-sm font-black text-rose-600">
                                                {punchOutTime ? new Date(punchOutTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '--'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Punch Button */}
                                {punchStatus !== 'out' ? (
                                    <button
                                        onClick={handlePunch}
                                        disabled={isPunching}
                                        className={`w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all duration-200 shadow-md active:scale-95 ${
                                            punchStatus === 'in'
                                                ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-200'
                                                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200'
                                        } disabled:opacity-60 disabled:cursor-not-allowed`}
                                    >
                                        {isPunching ? (
                                            <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                                        ) : punchStatus === 'in' ? (
                                            <><LogOut className="w-4 h-4" /> Punch Out</>
                                        ) : (
                                            <><LogIn className="w-4 h-4" /> Punch In</>
                                        )}
                                    </button>
                                ) : (
                                    <div className="w-full py-3 bg-slate-100 rounded-xl text-sm font-bold text-slate-500 flex items-center justify-center gap-2">
                                        <CheckCheck className="w-4 h-4 text-emerald-500" /> Attendance Recorded
                                    </div>
                                )}
                            </Card>


                            {/* Tax Tip Widget */}
                            <Card className="p-6 bg-blue-50/50">
                                <div className="flex items-center gap-3 mb-4">
                                    <AlertTriangle className="w-5 h-5 text-blue-600" />
                                    <h4 className="font-bold text-slate-900 text-sm">Tax Season Reminder</h4>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                                    Final investment proofs must be submitted by Feb 15th to avoid higher TDS in March payroll.
                                </p>
                                <button
                                    onClick={() => setActiveTab("tax")}
                                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                                >
                                    Upload Proofs <ArrowUpRight className="w-3 h-3" />
                                </button>
                            </Card>

                            {/* Assigned Assets Widget */}
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-bold text-slate-900 text-sm">My Assets</h4>
                                    <ShieldCheck className="w-4 h-4 text-indigo-600" />
                                </div>
                                <div className="space-y-3">
                                    {assignedAssets.length > 0 ? (
                                        assignedAssets.map((asset, i) => (
                                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors">
                                                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-indigo-50 text-indigo-600">
                                                    <Building className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-bold text-slate-800">{asset.name}</p>
                                                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">{asset.assetId}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-4 text-xs text-slate-500 bg-slate-50 rounded-lg">
                                            No assets assigned to you yet.
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {/* My Shifts Widget */}
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-bold text-slate-900 text-sm">
                                        {userRoster.length > 0 ? "My Upcoming Shifts" : "Standard Schedule"}
                                    </h4>
                                    <Clock className="w-4 h-4 text-indigo-600" />
                                </div>
                                <div className="space-y-3">
                                    {userRoster.length > 0 ? (
                                        userRoster.slice(0, 3).map((r, i) => (
                                            <div key={i} className="flex items-center gap-3 p-2 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors">
                                                <div className="w-8 h-8 rounded-lg flex flex-col items-center justify-center bg-slate-100 text-[10px] font-bold">
                                                    <span className="text-slate-400 leading-none">{format(new Date(r.date), 'MMM')}</span>
                                                    <span className="text-slate-700 leading-none mt-0.5">{format(new Date(r.date), 'dd')}</span>
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs font-bold text-slate-900">{r.shiftId?.name}</p>
                                                    <p className="text-[10px] text-slate-500 font-medium">{r.shiftId?.startTime} - {r.shiftId?.endTime}</p>
                                                </div>
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: r.shiftId?.color || '#4f46e5' }} />
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                                                    <Calendar className="w-5 h-5 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-900">{employee?.jobDetails?.defaultShift?.name || "General Shift"}</p>
                                                    <p className="text-[10px] text-slate-500 font-medium">
                                                        {employee?.jobDetails?.defaultShift?.startTime || "09:00"} - {employee?.jobDetails?.defaultShift?.endTime || "18:00"}
                                                    </p>
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-indigo-600 font-medium mt-3 bg-white/50 p-1.5 rounded-lg text-center">
                                                {employee?.jobDetails?.defaultShift ? "Default shift assigned to your profile" : "Standard working hours"}
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <p className="text-[10px] text-slate-400 mt-4 text-center font-medium italic">Contact HR for change requests</p>
                            </Card>

                            {/* Profile Snapshot */}
                            <Card className="p-6">
                                <h4 className="font-bold text-slate-900 text-sm mb-4">Profile Snapshot</h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500">Employee ID</span>
                                        <span className="font-semibold text-slate-900 font-mono">{employee?.employeeId}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500">Designation</span>
                                        <span className="font-semibold text-slate-900">{employee?.jobDetails?.designation}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500">PAN</span>
                                        <span className="font-semibold text-slate-900 font-mono">XXXXX{String(employee?.salaryDetails?.panNumber || '').slice(-4)}</span>
                                    </div>
                                    {employee?.jobDetails && (
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500">Working Shift</span>
                                            <span className="font-semibold text-indigo-600">{employee.jobDetails.defaultShift?.name || "General Shift"}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-6 pt-6 border-t border-slate-100">
                                    <div className="p-3 bg-indigo-50 rounded-xl flex items-center gap-3 text-xs text-indigo-700 font-medium">
                                        <Calendar className="w-4 h-4" />
                                        <span>Next payday: Feb 01, 2026</span>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}

                {activeTab === "payslips" && (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-900">Historic Payslips</h2>
                            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-1.5 shadow-sm">
                                <select
                                    value={selectedMonth}
                                    onChange={(e) => setSelectedMonth(e.target.value)}
                                    className="text-xs bg-transparent border-none focus:ring-0 pr-8"
                                >
                                    <option value="All">All Months</option>
                                    {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                        <option key={m} value={m}>{getMonthName(m)}</option>
                                    ))}
                                </select>
                                <div className="w-px h-4 bg-slate-200"></div>
                                <select
                                    value={selectedFY}
                                    onChange={(e) => setSelectedFY(e.target.value)}
                                    className="text-xs bg-transparent border-none focus:ring-0 pr-8"
                                >
                                    <option value="2026-27">2026-27</option>
                                    <option value="2025-26">2025-26</option>
                                    <option value="2024-25">2024-25</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {payslips.filter(slip => {
                                const fyStart = slip.month >= 4 ? slip.year : slip.year - 1;
                                const fyString = `${fyStart}-${(fyStart + 1).toString().slice(-2)}`;
                                const matchesFY = fyString === selectedFY;
                                const matchesMonth = selectedMonth === "All" || slip.month.toString() === selectedMonth.toString();
                                return matchesFY && matchesMonth;
                            }).map((slip, idx) => (
                                <Card key={slip._id} className="p-0 overflow-hidden group">
                                    <div className={`h-2 ${idx === 0 ? 'bg-indigo-600' : 'bg-slate-200'} group-hover:h-3 transition-all duration-300`}></div>
                                    <div className="p-5">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="font-bold text-slate-900">{getMonthName(slip.month)} {slip.year}</h4>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mt-1">{slip.payslipId}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-lg font-black text-slate-900">₹{slip.netSalary?.toLocaleString()}</p>
                                                <p className="text-[10px] text-emerald-600 font-bold">DISBURSED</p>
                                            </div>
                                        </div>
                                        <div className="py-4 border-y border-slate-50 flex justify-between items-center text-xs">
                                            <span className="text-slate-500">Basic: ₹{slip.basicSalary?.toLocaleString()}</span>
                                            <span className="text-slate-500">Tax Paid: ₹{slip.taxDeduction || 0}</span>
                                        </div>
                                        <div className="mt-5 flex gap-2">
                                            <button
                                                onClick={() => setPreviewSlip(slip)}
                                                className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <Eye className="w-3 h-3" /> View
                                            </button>
                                            <button
                                                onClick={() => handleDownloadPDF(slip)}
                                                className="p-2 border border-slate-200 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                            {payslips.filter(slip => {
                                const fyStart = slip.month >= 4 ? slip.year : slip.year - 1;
                                const fyString = `${fyStart}-${(fyStart + 1).toString().slice(-2)}`;
                                const matchesFY = fyString === selectedFY;
                                const matchesMonth = selectedMonth === "All" || slip.month.toString() === selectedMonth.toString();
                                return matchesFY && matchesMonth;
                            }).length === 0 && (
                                    <div className="col-span-full p-12 text-center text-slate-400">
                                        <p>No payslips found for {selectedMonth !== "All" ? `${getMonthName(parseInt(selectedMonth))} ` : ''}{selectedFY}</p>
                                    </div>
                                )}
                        </div>
                    </div>
                )}

                {activeTab === "tax" && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                                    <ShieldCheck className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900">Declaration for FY 2025-26</h2>
                                    <p className="text-slate-500 text-sm">Submit your tax-saving investments to reduce TDS deductions.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                {/* Form Left */}
                                <div className="space-y-8">
                                    <div>
                                        <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">Section 80C <span className="text-[10px] font-medium text-slate-400 font-mono">(Max ₹1.5L)</span></h4>
                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase">Provider Fund (PPF)</label>
                                                <input
                                                    type="number"
                                                    value={form80C.ppf || 0}
                                                    onChange={(e) => setForm80C({ ...form80C, ppf: parseInt(e.target.value) || 0 })}
                                                    placeholder="0"
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase">ELSS Mutual Funds</label>
                                                <input
                                                    type="number"
                                                    value={form80C.elss || 0}
                                                    onChange={(e) => setForm80C({ ...form80C, elss: parseInt(e.target.value) || 0 })}
                                                    placeholder="0"
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase">LIC/Life Insurance</label>
                                                <input
                                                    type="number"
                                                    value={form80C.lic || 0}
                                                    onChange={(e) => setForm80C({ ...form80C, lic: parseInt(e.target.value) || 0 })}
                                                    placeholder="0"
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">Section 80D <span className="text-[10px] font-medium text-slate-400 font-mono">(Health Ins.)</span></h4>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-slate-500 uppercase">Mediclaim (Self/Family)</label>
                                            <input
                                                type="number"
                                                value={form80D.mediclaimSelf || 0}
                                                onChange={(e) => setForm80D({ ...form80D, mediclaimSelf: parseInt(e.target.value) || 0 })}
                                                placeholder="0"
                                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Form Right */}
                                <div className="space-y-8 border-l border-slate-100 md:pl-12">
                                    <div>
                                        <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">HRA Exemption <span className="text-[10px] font-medium text-slate-400 font-mono">(House Rent)</span></h4>
                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase">Annual House Rent Paid</label>
                                                <input
                                                    type="number"
                                                    value={hraData.annualRent || 0}
                                                    onChange={(e) => setHraData({ ...hraData, annualRent: parseInt(e.target.value) || 0 })}
                                                    placeholder="0"
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-slate-500 uppercase">Landlord PAN</label>
                                                <input
                                                    type="text"
                                                    value={hraData.landlordPan || ''}
                                                    onChange={(e) => setHraData({ ...hraData, landlordPan: e.target.value })}
                                                    placeholder="ABCDE1234F"
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm uppercase focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                        <h4 className="font-black text-slate-900 mb-4 text-center">Summary</h4>
                                        <div className="space-y-4">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-slate-500">Total Declared</span>
                                                <span className="font-bold text-slate-900">₹{((form80C.ppf || 0) + (form80C.elss || 0) + (form80C.lic || 0) + (form80C.others || 0) + (form80D.mediclaimSelf || 0) + (hraData.annualRent || 0)).toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-xs">
                                                <span className="text-slate-500">Status</span>
                                                <span className={`font-bold ${investments?.status === 'Approved' ? 'text-emerald-600' : 'text-amber-600'}`}>{investments?.status || 'Not Started'}</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleSaveDeclaration(false)}
                                                    className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
                                                >
                                                    Save Draft
                                                </button>
                                                <button
                                                    onClick={() => handleSaveDeclaration(true)}
                                                    className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-black shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                                                >
                                                    Submit <ArrowUpRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Form 16 Documents Section */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm mt-8">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                                    <FileText className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900">Official Tax Documents</h2>
                                    <p className="text-slate-500 text-sm">Download your official Form 16 provided by the employer.</p>
                                </div>
                            </div>

                            {taxDocuments.length === 0 ? (
                                <div className="p-12 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center">
                                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                                    <h3 className="font-bold text-slate-900 mb-1">No Documents Available</h3>
                                    <p className="text-sm text-slate-500">Your Form 16 has not been uploaded yet for this financial year.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {taxDocuments.map((doc, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-emerald-200 hover:bg-emerald-50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-900">{doc.fileName || 'Form 16'}</h4>
                                                    <p className="text-xs text-slate-500">FY {doc.financialYear} • Uploaded {new Date(doc.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <a 
                                                href={doc.fileUrl} 
                                                download
                                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2"
                                            >
                                                <Download className="w-4 h-4" /> Download
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === "projection" && (
                    <div className="max-w-4xl mx-auto py-12 text-center space-y-6">
                        <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600 mx-auto">
                            <Calculator className="w-10 h-10" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 italic">Coming Soon!</h2>
                        <p className="text-slate-500 max-w-md mx-auto">
                            The "What-if" calculator is being calibrated. Soon you'll be able to simulate your Net Take-home pay based on different investment scenarios and regimes.
                        </p>
                        <div className="flex justify-center gap-4 pt-6">
                            <div className="px-4 py-2 bg-white rounded-full border border-slate-200 text-xs font-bold text-slate-400 flex items-center gap-2">
                                <PlusCircle className="w-4 h-4" /> New Tax Regime
                            </div>
                            <div className="px-4 py-2 bg-white rounded-full border border-slate-200 text-xs font-bold text-slate-400 flex items-center gap-2">
                                <PlusCircle className="w-4 h-4" /> Old Tax Regime
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "leaves" && (
                    <ESSLeaveManagement employeeId={user?.id} />
                )}

                {activeTab === "talent" && (
                    <ESSTalentDashboard employeeId={user?.id} />
                )}

                {activeTab === 'ot-coff' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard
                                title="C-Off Balance"
                                value={`${employee?.compOffBalance || 0} Days`}
                                sub="Available to use"
                                icon={Calendar}
                                color="emerald"
                            />
                            <StatCard
                                title="Pending OT"
                                value={otRequests.filter(r => r.status === 'Pending').length}
                                sub="Requires Approval"
                                icon={Clock}
                                color="amber"
                            />
                            <StatCard
                                title="Approved OT"
                                value={`${otRequests.filter(r => r.status === 'Approved').reduce((acc, r) => acc + r.hours, 0)} Hrs`}
                                sub="This Month"
                                icon={TrendingUp}
                                color="indigo"
                            />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* OT Requests Section */}
                            <Card className="p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">Overtime Requests</h3>
                                        <p className="text-sm text-slate-500">Track and request extra working hours</p>
                                    </div>
                                    <button
                                        onClick={() => window.openOTModal()}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all"
                                    >
                                        <FilePlus2 size={16} /> Request OT
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    {otRequests.length > 0 ? otRequests.map((r, i) => (
                                        <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-slate-200 shadow-sm">
                                                    <Clock className="w-5 h-5 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{format(new Date(r.date), 'MMM dd, yyyy')}</p>
                                                    <p className="text-[10px] text-slate-500 font-medium">{r.hours} Hours • {r.reason}</p>
                                                </div>
                                            </div>
                                            <StatusBadge status={r.status === 'Pending' ? 'Half Day' : r.status === 'Approved' ? 'Present' : 'Absent'} label={r.status} />
                                        </div>
                                    )) : (
                                        <div className="text-center py-12 text-slate-400">
                                            <History className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p className="text-sm">No overtime requests found.</p>
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {/* C-Off Requests Section */}
                            <Card className="p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">Compensatory Offs</h3>
                                        <p className="text-sm text-slate-500">Earn and use C-Off balances</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => window.openCOModal('Earn')}
                                            className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all"
                                        >
                                            Earn
                                        </button>
                                        <button
                                            onClick={() => window.openCOModal('Use')}
                                            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all"
                                        >
                                            Use
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {coRequests.length > 0 ? coRequests.map((r, i) => (
                                        <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm ${r.type === 'Earn' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-indigo-50 border-indigo-100 text-indigo-600'}`}>
                                                    <Calendar className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">{format(new Date(r.date), 'MMM dd, yyyy')}</p>
                                                    <p className="text-[10px] text-slate-500 font-medium">
                                                        <span className={`font-bold ${r.type === 'Earn' ? 'text-emerald-600' : 'text-indigo-600'}`}>[{r.type}]</span> {r.days} Day • {r.reason}
                                                    </p>
                                                </div>
                                            </div>
                                            <StatusBadge status={r.status === 'Pending' ? 'Half Day' : r.status === 'Approved' ? 'Present' : 'Absent'} label={r.status} />
                                        </div>
                                    )) : (
                                        <div className="text-center py-12 text-slate-400">
                                            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                            <p className="text-sm">No C-Off requests found.</p>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>
                    </div>
                )}

                {activeTab === 'timesheets' && (
                    <div className="space-y-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                                    <ListTodo className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Weekly Timesheet</h3>
                                    <p className="text-xs text-slate-500">Log your project hours for this week</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <button onClick={() => changeWeek(-1)} className="p-2 hover:bg-slate-50 rounded-lg border border-slate-100 transition-all">
                                    <ChevronLeft className="w-5 h-5 text-slate-600" />
                                </button>
                                <div className="px-4 py-2 bg-slate-50 rounded-lg border border-slate-100 text-sm font-bold text-slate-700 min-w-[200px] text-center">
                                    {format(weekStartDate, 'MMM dd')} - {format(new Date(new Date(weekStartDate).setDate(weekStartDate.getDate() + 6)), 'MMM dd, yyyy')}
                                </div>
                                <button onClick={() => changeWeek(1)} className="p-2 hover:bg-slate-50 rounded-lg border border-slate-100 transition-all">
                                    <ChevronRight className="w-5 h-5 text-slate-600" />
                                </button>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleSaveTimesheet(false)}
                                    disabled={isSavingTimesheet || timesheet?.status === 'Approved'}
                                    className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all"
                                >
                                    Save Draft
                                </button>
                                <button
                                    onClick={() => handleSaveTimesheet(true)}
                                    disabled={isSavingTimesheet || timesheet?.status === 'Approved' || timesheetEntries.length === 0}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
                                >
                                    Submit <ArrowUpRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <Card className="p-0 overflow-hidden">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project</th>
                                        <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                                        <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hours</th>
                                        <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</th>
                                        <th className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {timesheetEntries.map((entry, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4">
                                                <select
                                                    disabled={timesheet?.status === 'Approved'}
                                                    value={typeof entry.project === 'object' ? entry.project._id : entry.project}
                                                    onChange={(e) => updateTimesheetEntry(idx, 'project', e.target.value)}
                                                    className="w-full p-2 bg-transparent border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                >
                                                    <option value="">Select Project</option>
                                                    {projects.map(p => (
                                                        <option key={p._id} value={p._id}>{p.name}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="p-4">
                                                <select
                                                    disabled={timesheet?.status === 'Approved'}
                                                    value={new Date(entry.date).toISOString().split('T')[0]}
                                                    onChange={(e) => updateTimesheetEntry(idx, 'date', new Date(e.target.value).toISOString())}
                                                    className="w-full p-2 bg-transparent border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                >
                                                    {Array.from({ length: 7 }, (_, i) => {
                                                        const d = new Date(weekStartDate);
                                                        d.setDate(d.getDate() + i);
                                                        const dStr = d.toISOString().split('T')[0];
                                                        return <option key={dStr} value={dStr}>{format(d, 'EEE, MMM dd')}</option>
                                                    })}
                                                </select>
                                            </td>
                                            <td className="p-4 w-24">
                                                <input
                                                    disabled={timesheet?.status === 'Approved'}
                                                    type="number"
                                                    min="0"
                                                    max="24"
                                                    step="0.5"
                                                    value={entry.hours}
                                                    onChange={(e) => updateTimesheetEntry(idx, 'hours', e.target.value)}
                                                    className="w-full p-2 bg-transparent border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </td>
                                            <td className="p-4">
                                                <input
                                                    disabled={timesheet?.status === 'Approved'}
                                                    type="text"
                                                    value={entry.description}
                                                    onChange={(e) => updateTimesheetEntry(idx, 'description', e.target.value)}
                                                    placeholder="Task details..."
                                                    className="w-full p-2 bg-transparent border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                                />
                                            </td>
                                            <td className="p-4 text-center">
                                                <button
                                                    disabled={timesheet?.status === 'Approved'}
                                                    onClick={() => removeTimesheetEntry(idx)}
                                                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-30"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {timesheetEntries.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="p-12 text-center text-slate-400 italic text-sm">
                                                No entries for this week yet. Click the button below to add your first log.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                            <div className="p-4 bg-slate-50 border-t border-slate-100">
                                <button
                                    disabled={timesheet?.status === 'Approved'}
                                    onClick={addTimesheetEntry}
                                    type="button"
                                    className="flex items-center gap-2 text-indigo-600 font-bold text-xs hover:text-indigo-700 transition-colors disabled:opacity-30"
                                >
                                    <Plus size={16} /> Add New Entry
                                </button>
                            </div>
                        </Card>

                        <div className="flex justify-between items-center bg-slate-100/50 p-4 rounded-xl border border-dashed border-slate-200">
                            <div className="text-xs text-slate-500 font-medium">
                                Status: <StatusBadge status={timesheet?.status || 'Draft'} />
                                {timesheet?.status === 'Approved' && <span className="ml-2 text-emerald-600">Verified by Manager</span>}
                            </div>
                            <div className="text-sm font-black text-slate-900">
                                Total Hours: {timesheetEntries.reduce((acc, e) => acc + (parseFloat(e.hours) || 0), 0)} Hrs
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'shifts' && (
                    <div className="space-y-6">
                        <Card className="p-8">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                                    <Clock className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-900">Shift Information</h3>
                                    <p className="text-slate-500">Your assigned working hours and roster details</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Default Shift</h4>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center border border-slate-200 shadow-sm">
                                                <Building className="w-6 h-6 text-indigo-600" />
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold text-slate-900">{employee?.jobDetails?.defaultShift?.name || "General Shift"}</p>
                                                <p className="text-sm font-medium text-slate-500">
                                                    {employee?.jobDetails?.defaultShift?.startTime || "09:00 AM"} - {employee?.jobDetails?.defaultShift?.endTime || "06:00 PM"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                                        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4">Shift Details</h4>
                                        <div className="space-y-4">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Weekly Offs</span>
                                                <span className="font-bold text-slate-900">Saturday, Sunday</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Working Hours</span>
                                                <span className="font-bold text-slate-900">9 Hours / Day</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Grace Period</span>
                                                <span className="font-bold text-slate-900">15 Minutes</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Upcoming Roster</h4>
                                        {userRoster.length > 0 ? (
                                            <div className="space-y-3">
                                                {userRoster.slice(0, 5).map((r, i) => (
                                                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-50 hover:bg-slate-50 transition-all">
                                                        <div className="w-10 h-10 rounded-lg flex flex-col items-center justify-center bg-indigo-50 text-[10px] font-bold">
                                                            <span className="text-indigo-400 leading-none">{format(new Date(r.date), 'MMM')}</span>
                                                            <span className="text-indigo-700 leading-none mt-0.5">{format(new Date(r.date), 'dd')}</span>
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-xs font-bold text-slate-900">{r.shiftId?.name}</p>
                                                            <p className="text-[10px] text-slate-500 font-medium">{r.shiftId?.startTime} - {r.shiftId?.endTime}</p>
                                                        </div>
                                                        <div className="px-2 py-1 bg-green-50 text-green-600 rounded text-[10px] font-bold">Confirmed</div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8">
                                                <CalendarDays className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                                <p className="text-sm font-medium text-slate-400">No specific roster assigned for the upcoming days.</p>
                                                <p className="text-[10px] text-slate-400 mt-1">Following standard schedule</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                )}
            </div>

            {/* Policy Modal */}
            {showPolicyModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden scale-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Payroll Policy 2025-26</h3>
                                <p className="text-xs text-slate-500">Effective from April 1st, 2025</p>
                            </div>
                            <button onClick={() => setShowPolicyModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 text-sm text-slate-600 leading-relaxed">
                            <p><strong className="text-slate-900">1. Payment Cycle:</strong> Salaries are processed on the last working day of every month. Pay slips are available for download by the 1st of the following month.</p>
                            <p><strong className="text-slate-900">2. Tax Deductions (TDS):</strong> TDS is deducted based on the investment declaration submitted by the employee. You can switch between Old and New Tax Regimes at the start of the financial year.</p>
                            <p><strong className="text-slate-900">3. Reimbursements:</strong> All expense claims must be submitted by the 20th of the month to be included in that month's payout. Late submissions will be processed in the subsequent cycle.</p>
                            <p><strong className="text-slate-900">4. Leaves & LOP:</strong> Unpaid leaves (Loss of Pay) will be deducted from the gross salary on a pro-rata basis. Leave balances are updated daily.</p>
                            <p><strong className="text-slate-900">5. Variable Pay:</strong> Performance bonuses and incentives are disbursed quarterly based on the company's performance appraisal policy.</p>
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50 text-right">
                            <button
                                onClick={() => handleDownload('Payroll_Policy_2025.txt', 'Full Payroll Policy Content...')}
                                className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 transition-colors"
                            >
                                Download Policy
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payslip Preview Modal */}
            {previewSlip && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden scale-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Payslip Preview</h3>
                                <p className="text-xs text-slate-500">{getMonthName(previewSlip.month)} {previewSlip.year}</p>
                            </div>
                            <button onClick={() => setPreviewSlip(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="text-center p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
                                <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1">Net Pay</p>
                                <h2 className="text-3xl font-black text-indigo-900">₹{previewSlip.netSalary?.toLocaleString()}</h2>
                                <p className="text-[10px] text-slate-400 mt-2 font-mono">ID: {previewSlip.payslipId}</p>
                            </div>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm p-3 bg-slate-50 rounded-lg">
                                    <span className="text-slate-600">Basic Salary</span>
                                    <span className="font-bold text-slate-900">₹{previewSlip.basicSalary?.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm p-3 bg-slate-50 rounded-lg">
                                    <span className="text-slate-600">Tax Deducted (TDS)</span>
                                    <span className="font-bold text-rose-600">- ₹{previewSlip.taxDeduction?.toLocaleString() || 0}</span>
                                </div>
                                <div className="flex justify-between text-sm p-3 bg-slate-50 rounded-lg border-t-2 border-slate-200">
                                    <span className="font-bold text-slate-900">Gross Earnings</span>
                                    <span className="font-bold text-slate-900">₹{((previewSlip.basicSalary || 0)).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                            <button
                                onClick={() => setPreviewSlip(null)}
                                className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => handleDownloadPDF(previewSlip)}
                                className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                            >
                                <Download className="w-4 h-4" /> Download
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Modals for OT and CO */}
            <OTRequestModal employeeId={user?.id} onSuccess={fetchRequests} />
            <CORequestModal employeeId={user?.id} onSuccess={fetchRequests} balance={employee?.compOffBalance || 0} />
        </div>
    );
}

export default function ESSDashboard() {
    return (
        <Suspense fallback={
            <div className="flex h-[80vh] items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        }>
            <ESSDashboardContent />
        </Suspense>
    );
}

function safeFormatDate(y, m) {
    if (!y || !m || isNaN(m)) return 'N/A';
    try {
        return format(new Date(y, m - 1, 1), 'MMMM yyyy');
    } catch (e) {
        return 'N/A';
    }
}

function getMonthName(m) {
    if (!m || isNaN(m)) return '';
    try {
        return format(new Date(2000, m - 1, 1), "MMMM");
    } catch {
        return '';
    }
}

const OTRequestModal = ({ employeeId, onSuccess }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ date: format(new Date(), 'yyyy-MM-dd'), hours: 1, reason: '' });

    useEffect(() => {
        window.openOTModal = () => setIsOpen(true);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/payroll/overtime', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employee: employeeId, ...formData })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("OT Request Submitted");
                setIsOpen(false);
                onSuccess(employeeId);
            } else {
                toast.error(data.error);
            }
        } catch (error) {
            toast.error("Failed to submit request");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">Request Overtime</h3>
                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Date</label>
                        <input
                            type="date"
                            required
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Hours</label>
                        <input
                            type="number"
                            required
                            min="0.5"
                            step="0.5"
                            value={formData.hours}
                            onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Reason</label>
                        <textarea
                            required
                            value={formData.reason}
                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none h-24 resize-none"
                            placeholder="Why did you work late?"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl text-sm hover:bg-indigo-700 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const CORequestModal = ({ employeeId, onSuccess, balance }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [type, setType] = useState('Earn'); // 'Earn' or 'Use'
    const [formData, setFormData] = useState({ date: format(new Date(), 'yyyy-MM-dd'), days: 1, reason: '' });

    useEffect(() => {
        window.openCOModal = (modalType) => {
            setType(modalType);
            setIsOpen(true);
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (type === 'Use' && formData.days > balance) {
            toast.error("Insufficient C-Off balance");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch('/api/payroll/comp-off', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employee: employeeId, type, ...formData })
            });
            const data = await res.json();
            if (data.success) {
                toast.success(`C-Off ${type === 'Earn' ? 'Request' : 'Leave'} Submitted`);
                setIsOpen(false);
                onSuccess(employeeId);
            } else {
                toast.error(data.error);
            }
        } catch (error) {
            toast.error("Failed to submit request");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center text-slate-900">
                    <div>
                        <h3 className="text-lg font-bold">{type === 'Earn' ? 'Earn Compensatory Off' : 'Use Compensatory Off'}</h3>
                        <p className="text-xs text-slate-500">{type === 'Earn' ? 'Worked on a holiday/weekend' : `Current balance: ${balance} Days`}</p>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Date</label>
                        <input
                            type="date"
                            required
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Days</label>
                        <input
                            type="number"
                            required
                            min="0.5"
                            max={type === 'Use' ? balance : 5}
                            step="0.5"
                            value={formData.days}
                            onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Reason</label>
                        <textarea
                            required
                            value={formData.reason}
                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none h-24 resize-none"
                            placeholder={type === 'Earn' ? "Mention the holiday you worked on" : "Reason for leave"}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 ${type === 'Earn' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

