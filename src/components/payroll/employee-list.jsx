'use client';

import { useState, useEffect } from 'react';
import {
  Plus, Search, Filter, MoreVertical, Edit, Trash2, Eye, Users, Calendar,
  Building, TrendingUp, Grid3X3, List, ChevronDown, Briefcase, RefreshCw, X, Upload,
  Truck, Warehouse, Package, BarChart3, Settings, Bell, MapPin, Phone, Mail,
  FilterX, AlertCircle, CheckCircle, CheckCircle2,
  Download, ChevronLeft, ChevronRight, MoreHorizontal, Loader2, Building2,
  Layers, ChevronUp, Clock, UserCheck, IndianRupee, ShieldCheck
} from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";
import { exportToExcel } from '@/utils/exportToExcel';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import QuickOnboardModal from './QuickOnboardModal';

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [organizationFilter, setOrganizationFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [error, setError] = useState(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [isQuickOnboardOpen, setIsQuickOnboardOpen] = useState(false);

  // Onboard Modal State for PRE_ONBOARDING candidates
  const [onboardModal, setOnboardModal] = useState({
    isOpen: false,
    employee: null,
  });
  const [onboardForm, setOnboardForm] = useState({
    customEmployeeId: '',
    ctc: 600000,
    basicSalary: 25000,
    hra: 10000,
    specialAllowance: 15000,
    pf: 1800,
    pt: 200,
    grossSalary: 50000,
    totalDeductions: 2000,
    netSalary: 48000,
  });
  const [onboardSubmitting, setOnboardSubmitting] = useState(false);

  const handleOpenOnboard = (emp) => {
    const existingCtc = emp.salaryDetails?.ctc || 600000;
    const gross = Math.round(existingCtc / 12);
    const basic = Math.round(gross * 0.5);
    const hra = Math.round(basic * 0.4);
    const special = Math.max(0, gross - (basic + hra));
    const pt = 200;
    const pf = Math.round(Math.min(basic, 15000) * 0.12);
    const totalDeductions = pf + pt;
    const net = Math.max(0, gross - totalDeductions);

    setOnboardModal({
      isOpen: true,
      employee: emp,
    });
    setOnboardForm({
      customEmployeeId: '',
      ctc: existingCtc,
      basicSalary: basic,
      hra: hra,
      specialAllowance: special,
      pf: pf,
      pt: pt,
      grossSalary: gross,
      totalDeductions: totalDeductions,
      netSalary: net,
    });
  };

  const handleCtcChange = (val) => {
    const annual = Number(val) || 0;
    const gross = annual > 0 ? Math.round(annual / 12) : 0;
    const basic = Math.round(gross * 0.5);
    const hra = Math.round(basic * 0.4);
    const special = Math.max(0, gross - (basic + hra));
    const pt = 200;
    const pf = basic > 0 ? Math.round(Math.min(basic, 15000) * 0.12) : 0;
    const totalDeductions = pf + pt;
    const net = Math.max(0, gross - totalDeductions);

    setOnboardForm((prev) => ({
      ...prev,
      ctc: val,
      grossSalary: gross,
      basicSalary: basic,
      hra: hra,
      specialAllowance: special,
      pf: pf,
      pt: pt,
      totalDeductions: totalDeductions,
      netSalary: net,
    }));
  };

  const handleSalaryComponentChange = (field, val) => {
    setOnboardForm((prev) => {
      const updated = { ...prev, [field]: Number(val) || 0 };
      const gross = (Number(updated.basicSalary) || 0) + (Number(updated.hra) || 0) + (Number(updated.specialAllowance) || 0);
      const deductions = (Number(updated.pf) || 0) + (Number(updated.pt) || 0);
      const net = Math.max(0, gross - deductions);
      return {
        ...updated,
        grossSalary: gross,
        totalDeductions: deductions,
        netSalary: net,
      };
    });
  };

  const handleConfirmOnboard = async () => {
    if (!onboardModal.employee) return;
    try {
      setOnboardSubmitting(true);
      const res = await fetch('/api/hr/onboarding/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: onboardModal.employee._id,
          action: 'approve',
          customEmployeeId: onboardForm.customEmployeeId || undefined,
          salaryBreakdown: {
            ctc: Number(onboardForm.ctc) || 0,
            grossSalary: Number(onboardForm.grossSalary) || 0,
            basicSalary: Number(onboardForm.basicSalary) || 0,
            hra: Number(onboardForm.hra) || 0,
            specialAllowance: Number(onboardForm.specialAllowance) || 0,
            pf: Number(onboardForm.pf) || 0,
            pt: Number(onboardForm.pt) || 0,
            totalDeductions: Number(onboardForm.totalDeductions) || 0,
            netSalary: Number(onboardForm.netSalary) || 0,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`🎉 ${onboardModal.employee.personalDetails?.firstName} onboarded! ID: ${data.officialId}. Email sent.`);
        setOnboardModal({ isOpen: false, employee: null });
        fetchEmployees();
      } else {
        toast.error(data.message || 'Failed to complete onboarding');
      }
    } catch (err) {
      console.error('Error confirming onboarding:', err);
      toast.error('Network error during onboarding');
    } finally {
      setOnboardSubmitting(false);
    }
  };

  // Lifecycle Modal State
  const [lifecycleModal, setLifecycleModal] = useState({
    isOpen: false,
    employee: null,
    action: 'Promotion' // Promotion, Transfer, Exit
  });
  const [lifecycleLoading, setLifecycleLoading] = useState(false);
  const [lifecycleData, setLifecycleData] = useState({
    effectiveDate: '',
    reason: '',
    comments: '',
    newDetails: {}
  });

  useEffect(() => {
    setLifecycleData(prev => ({
      ...prev,
      effectiveDate: new Date().toISOString().split('T')[0]
    }));
  }, []);

  // NEW: Organization grouping
  const [groupByOrganization, setGroupByOrganization] = useState(false);
  const [expandedOrgs, setExpandedOrgs] = useState({});

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [employeesPerPage, setEmployeesPerPage] = useState(9);

  useEffect(() => {
    fetchEmployees();
  }, [searchTerm, departmentFilter, statusFilter, organizationFilter]);

  const fetchEmployees = async () => {
    try {
      setLoading(!employees.length);
      setRefreshing(employees.length > 0);
      setError(null);

      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (departmentFilter) params.append('department', departmentFilter);
      if (statusFilter) params.append('status', statusFilter);
      if (organizationFilter) params.append('organization', organizationFilter);
      // Fetch all employees for client-side pagination
      params.append('limit', '1000');

      const response = await fetch(`/api/payroll/employees?${params}`);
      const data = await response.json();

      if (response.ok) {
        setEmployees(data.employees || []);
        // Auto-expand all organizations initially when grouping is enabled
        if (groupByOrganization) {
          const orgs = {};
          (data.employees || []).forEach(emp => {
            const orgName = emp.organizationType || emp.jobDetails?.organizationId?.name || 'Unassigned';
            orgs[orgName] = true;
          });
          setExpandedOrgs(orgs);
        }
      } else {
        setError(data.error || 'Failed to fetch employees');
        console.error('Failed to fetch employees:', data.error);
      }
    } catch (error) {
      setError('Network error occurred while fetching data');
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Group employees by organization
  const groupedEmployees = (() => {
    if (!groupByOrganization) return null;

    const groups = {};
    employees.forEach(employee => {
      const orgName = employee.organizationType || employee.jobDetails?.organizationId?.name || 'Unassigned';
      if (!groups[orgName]) {
        groups[orgName] = [];
      }
      groups[orgName].push(employee);
    });

    // Sort organizations alphabetically, but keep "Unassigned" at the end
    const sortedOrgs = Object.keys(groups).sort((a, b) => {
      if (a === 'Unassigned') return 1;
      if (b === 'Unassigned') return -1;
      return a.localeCompare(b);
    });

    return sortedOrgs.map(orgName => ({
      name: orgName,
      employees: groups[orgName],
      count: groups[orgName].length,
      activeCount: groups[orgName].filter(e => e.status === 'Active').length
    }));
  })();

  // Pagination calculations
  const paginationData = (() => {
    const totalEmployees = employees.length;
    const totalPages = Math.ceil(totalEmployees / employeesPerPage);

    // Calculate current page employees
    const startIndex = (currentPage - 1) * employeesPerPage;
    const endIndex = startIndex + employeesPerPage;
    const currentEmployees = employees.slice(startIndex, endIndex);

    return {
      totalEmployees,
      totalPages,
      currentEmployees,
      startIndex: startIndex + 1,
      endIndex: Math.min(endIndex, totalEmployees),
      hasPrevious: currentPage > 1,
      hasNext: currentPage < totalPages,
    };
  })();

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, departmentFilter, statusFilter, organizationFilter, employeesPerPage, groupByOrganization]);

  // Toggle organization expansion
  const toggleOrgExpansion = (orgName) => {
    setExpandedOrgs(prev => ({
      ...prev,
      [orgName]: !prev[orgName]
    }));
  };

  // Expand/Collapse all organizations
  const expandAllOrgs = () => {
    const allExpanded = {};
    groupedEmployees?.forEach(org => {
      allExpanded[org.name] = true;
    });
    setExpandedOrgs(allExpanded);
  };

  const collapseAllOrgs = () => {
    setExpandedOrgs({});
  };

  // Pagination handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEmployeesPerPageChange = (value) => {
    setEmployeesPerPage(Number(value));
    setCurrentPage(1);
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const { totalPages } = paginationData;
    const current = currentPage;
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= current - delta && i <= current + delta)
      ) {
        range.push(i);
      }
    }

    let prev = 0;
    for (const i of range) {
      if (i - prev > 1) {
        rangeWithDots.push("...");
      }
      rangeWithDots.push(i);
      prev = i;
    }

    return rangeWithDots;
  };

  // Export functionality
  const handleExport = async () => {
    try {
      setExportLoading(true);

      const exportData = employees.map(employee => ({
        'Employee ID': employee.employeeId || 'N/A',
        'First Name': employee.personalDetails?.firstName || 'N/A',
        'Last Name': employee.personalDetails?.lastName || 'N/A',
        'Full Name': `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim(),
        'Email': employee.personalDetails?.email || 'N/A',
        'DOB': employee.personalDetails?.dateOfBirth ? new Date(employee.personalDetails.dateOfBirth).toLocaleDateString() : 'N/A',
        'Phone': employee.personalDetails?.phone || 'N/A',
        'Organization': employee.organizationType || employee.jobDetails?.organizationId?.name || 'N/A',
        'Department': employee.jobDetails?.department || 'N/A',
        'Work Location': employee.jobDetails?.workLocation || 'N/A',
        'Employment Type': employee.jobDetails?.employmentType || 'N/A',
        'Salary': employee.salaryDetails?.basicSalary ? `$${employee.salaryDetails.basicSalary.toLocaleString()}` : 'N/A',
        'Status': employee.status || 'N/A',
        'Join Date': employee.personalDetails?.dateOfJoining ?
          new Date(employee.personalDetails.dateOfJoining).toLocaleDateString() : 'N/A',
        'Address': employee.personalDetails?.address ?
          `${employee.personalDetails.address.street || ''}, ${employee.personalDetails.address.city || ''}, ${employee.personalDetails.address.state || ''}, ${employee.personalDetails.address.zipCode || ''}`.trim() : 'N/A'
      }));

      if (exportData.length > 0) {
        exportToExcel(exportData, 'employee_directory');
        toast.success("Employee Data Export Successfully.");
      } else {
        toast.error('No employee data available to export');
      }

    } catch (error) {
      console.error('Export error:', error);
      toast.error('Error exporting employee data. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    try {
      const response = await fetch(`/api/payroll/employees/${id}?permanent=true`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setEmployees(employees.filter(emp => emp._id !== id));
        if (paginationData.currentEmployees.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } else {
        const data = await response.json();
        toast.error(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('An error occurred while deleting employee');
    }
  };

  const getStatusConfig = (status) => {
    const statusConfig = {
      Active: {
        bg: 'bg-green-50',
        text: 'text-green-700',
        border: 'border-green-200',
        dot: 'bg-green-500'
      },
      Inactive: {
        bg: 'bg-slate-50',
        text: 'text-slate-700',
        border: 'border-slate-200',
        dot: 'bg-slate-500'
      },
      Suspended: {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        dot: 'bg-amber-500'
      },
      Terminated: {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        dot: 'bg-red-500'
      },
      PRE_ONBOARDING: {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        dot: 'bg-amber-500'
      },
    };
    return statusConfig[status] || statusConfig.Inactive;
  };

  const getStatusBadge = (status) => {
    const config = getStatusConfig(status);

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></div>
        {status}
      </span>
    );
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const getDepartmentIcon = (department) => {
    const icons = {
      Logistics: Truck,
      Warehouse: Warehouse,
      Procurement: Package,
      Inventory: BarChart3,
      Distribution: MapPin,
      Operations: Settings,
      Planning: Calendar
    };
    return icons[department] || Building;
  };

  const handleLifecycleSubmit = async (e) => {
    e.preventDefault();
    if (!lifecycleModal.employee || !lifecycleData.effectiveDate || !lifecycleData.reason) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setLifecycleLoading(true);
      const response = await fetch(`/api/payroll/employees/${lifecycleModal.employee._id}/lifecycle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: lifecycleModal.action,
          effectiveDate: lifecycleData.effectiveDate,
          reason: lifecycleData.reason,
          comments: lifecycleData.comments,
          newDetails: lifecycleData.newDetails,
          performedBy: "ADMIN_USER_ID" // Placeholder, real ID should come from auth
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to process lifecycle action");

      toast.success(`${lifecycleModal.action} processed successfully`);
      setLifecycleModal({ ...lifecycleModal, isOpen: false });
      fetchEmployees();
    } catch (error) {
      console.error("Lifecycle error:", error);
      toast.error(error.message);
    } finally {
      setLifecycleLoading(false);
    }
  };

  // Extract unique departments, statuses, and organizations
  const departments = [...new Set(employees.map(emp => emp.jobDetails?.department).filter(Boolean))];
  const statuses = [...new Set(employees.map(emp => emp.status).filter(Boolean))];
  const organizations = [...new Set(employees.map(emp =>
    emp.organizationType || emp.jobDetails?.organizationId?.name
  ).filter(Boolean))];

  const hasActiveFilters = searchTerm || departmentFilter || statusFilter || organizationFilter;

  // Employee Card Component (to avoid duplication)
  const EmployeeCard = ({ employee }) => {
    const DeptIcon = getDepartmentIcon(employee.jobDetails?.department);
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm shadow-indigo-200">
                <span className="text-white font-semibold text-sm">
                  {getInitials(employee.personalDetails?.firstName, employee.personalDetails?.lastName)}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900 text-sm">
                  {employee.personalDetails?.firstName} {employee.personalDetails?.lastName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">ID: {employee.employeeId}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center border border-blue-100">
                <DeptIcon className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">{employee?.category}</p>
                <p className="text-xs text-slate-500">{employee.jobDetails?.department}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center border border-green-100">
                <Calendar className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-slate-600">
                  Joined {employee.personalDetails?.dateOfJoining ?
                    new Date(employee.personalDetails.dateOfJoining).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric'
                    }) : 'N/A'}
                </p>
              </div>
            </div>

            {employee.jobDetails?.location && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center border border-purple-100">
                  <MapPin className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-600">{employee.jobDetails.location}</p>
                </div>
              </div>
            )}

            {employee.jobDetails?.defaultShift && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center border border-indigo-100">
                  <Clock className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700">{employee.jobDetails.defaultShift.name}</p>
                  <p className="text-[10px] text-slate-500">{employee.jobDetails.defaultShift.startTime} - {employee.jobDetails.defaultShift.endTime}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2">
              {getStatusBadge(employee.status)}
            </div>

            <div className="flex items-center gap-1">
              {employee.status === 'PRE_ONBOARDING' || employee.employeeId?.startsWith('REG-') ? (
                <button
                  onClick={() => handleOpenOnboard(employee)}
                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm shadow-indigo-100"
                  title="Complete Onboarding & Set Salary"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Onboard</span>
                </button>
              ) : (
                <button
                  onClick={() => setLifecycleModal({ isOpen: true, employee, action: 'Promotion' })}
                  className="p-2 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors"
                  title="Lifecycle Action"
                >
                  <TrendingUp className="w-4 h-4" />
                </button>
              )}
              <Link
                href={`/payroll/employees/${employee._id}`}
                className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                title="View Details"
              >
                <Eye className="w-4 h-4" />
              </Link>
              <Link
                href={`/payroll/employees/${employee._id}/edit`}
                className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
              </Link>
              <button
                onClick={() => handleDelete(employee._id)}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Pagination Component
  const Pagination = () => {
    const { totalPages, startIndex, endIndex, totalEmployees, hasPrevious, hasNext } = paginationData;

    if (totalPages <= 1) return null;

    const pageNumbers = getPageNumbers();

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-4 bg-white rounded-lg border border-slate-200">
        <div className="text-sm text-slate-600">
          Showing <span className="font-semibold">{startIndex}-{endIndex}</span> of <span className="font-semibold">{totalEmployees}</span> employees
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 mr-4">
            <span className="text-sm text-slate-600">Show:</span>
            <select
              value={employeesPerPage}
              onChange={(e) => handleEmployeesPerPageChange(e.target.value)}
              className="border border-slate-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value={6}>6</option>
              <option value={9}>9</option>
              <option value={12}>12</option>
              <option value={18}>18</option>
              <option value={24}>24</option>
            </select>
          </div>

          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={!hasPrevious}
            className="p-2 border border-slate-300 rounded-md text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1">
            {pageNumbers.map((page, index) => (
              <div key={index}>
                {page === "..." ? (
                  <span className="flex items-center justify-center h-9 w-9 text-sm text-slate-500">
                    <MoreHorizontal className="h-4 w-4" />
                  </span>
                ) : (
                  <button
                    onClick={() => handlePageChange(page)}
                    className={`h-9 w-9 flex items-center justify-center text-sm font-medium border transition-colors rounded-md ${currentPage === page
                      ? "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-200"
                      : "border-slate-300 text-slate-600 hover:bg-slate-50"
                      }`}
                  >
                    {page}
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={!hasNext}
            className="p-2 border border-slate-300 rounded-md text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };



  // Birthday logic
  const currentMonth = new Date().getMonth();
  const birthdaysThisMonth = employees.filter(emp => {
    if (!emp.personalDetails?.dateOfBirth) return false;
    const dob = new Date(emp.personalDetails.dateOfBirth);
    return dob.getMonth() === currentMonth;
  });
  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster />
      <QuickOnboardModal isOpen={isQuickOnboardOpen} onClose={() => setIsQuickOnboardOpen(false)} />
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm shadow-indigo-200">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Employee Directory</h1>
                <p className="text-slate-600 text-sm mt-0.5">Manage your supply chain workforce and team operations</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExport}
                disabled={exportLoading || employees.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {exportLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {exportLoading ? "Exporting..." : "Export"}
              </button>

              <Link
                href="/payroll/employees/bulk-upload"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 rounded-lg font-medium transition-colors"
              >
                <Upload className="w-4 h-4" />
                Bulk Upload
              </Link>
              <button
                onClick={() => setIsQuickOnboardOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Import Candidate
              </button>
              <Link
                href="/payroll/employees/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors shadow-sm shadow-indigo-200"
              >
                <Plus className="w-4 h-4" />
                Add Employee
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Birthday Card */}
      {birthdaysThisMonth.length > 0 && (
        <div className="max-w-7xl mx-auto px-6 pt-6">
          <div className="bg-gradient-to-r from-fuchsia-50 to-pink-50 border border-fuchsia-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-fuchsia-100 rounded-xl flex items-center justify-center text-fuchsia-600 shadow-sm">
                <span className="text-xl">🎂</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Birthdays This Month</h3>
                <p className="text-xs text-slate-500">Wish them a happy birthday!</p>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-fuchsia-200">
              {birthdaysThisMonth.map(emp => {
                 const dob = new Date(emp.personalDetails.dateOfBirth);
                 return (
                   <div key={emp._id} className="flex-shrink-0 bg-white border border-fuchsia-100 rounded-xl p-3 flex items-center gap-3 min-w-[200px] shadow-sm">
                      <div className="w-10 h-10 bg-gradient-to-br from-fuchsia-500 to-pink-500 rounded-lg flex items-center justify-center shadow-sm text-white font-bold text-sm">
                        {emp.personalDetails?.firstName?.[0]}{emp.personalDetails?.lastName?.[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{emp.personalDetails?.firstName} {emp.personalDetails?.lastName}</p>
                        <p className="text-xs text-fuchsia-600 font-medium">{dob.getDate()} {dob.toLocaleString('default', { month: 'short' })}</p>
                      </div>
                   </div>
                 );
              })}
            </div>
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Analytics Overview */}
        {/* Analytics Overview */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="w-12 h-12 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Employees</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{employees.length}</p>
                  <p className="text-xs text-slate-500 mt-1">Active workforce</p>
                </div>
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
                  <Users className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Active Staff</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    {employees.filter(e => e.status === 'Active').length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Currently working</p>
                </div>
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center border border-green-100">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Organizations</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    {organizations.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Business entities</p>
                </div>
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center border border-purple-100">
                  <Building2 className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Departments</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    {departments.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Business units</p>
                </div>
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center border border-blue-100">
                  <Building className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NEW: Organization Grouping Toggle */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Layers className={`w-5 h-5 ${groupByOrganization ? 'text-blue-600' : 'text-slate-600'}`} />
              <div>
                <h3 className="font-semibold text-slate-900">Group by Organization</h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  {groupByOrganization
                    ? "Employees are grouped by their organizations"
                    : "Showing all employees in a unified list"
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {groupByOrganization && groupedEmployees && (
                <>
                  <button
                    onClick={expandAllOrgs}
                    className="text-xs px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    Expand All
                  </button>
                  <button
                    onClick={collapseAllOrgs}
                    className="text-xs px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    Collapse All
                  </button>
                </>
              )}
              <button
                onClick={() => setGroupByOrganization(!groupByOrganization)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${groupByOrganization ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${groupByOrganization ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="p-6 border-b border-slate-200">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div className="flex items-center space-x-3">
                <h2 className="text-xl font-semibold text-slate-900">
                  {groupByOrganization ? 'Organizations' : `Team Directory (${paginationData.totalEmployees})`}
                </h2>
                {hasActiveFilters && (
                  <span className="inline-flex items-center px-2.5 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded-full border border-indigo-200">
                    Filtered Results
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={fetchEmployees}
                  disabled={refreshing}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 disabled:opacity-50 transition-colors font-medium"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </button>

                {!groupByOrganization && (
                  <div className="flex bg-slate-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-md transition-all duration-200 ${viewMode === 'grid' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      title="Grid view"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('table')}
                      className={`p-2 rounded-md transition-all duration-200 ${viewMode === 'table' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      title="Table view"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5">
                <label className="block text-sm font-medium text-slate-700 mb-2">Search Employees</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, ID, or department..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              {/* NEW: Organization Filter */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Organization</label>
                <select
                  value={organizationFilter}
                  onChange={(e) => setOrganizationFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
                >
                  <option value="">All Organizations</option>
                  {organizations.map(org => (
                    <option key={org} value={org}>{org}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Department</label>
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
                >
                  <option value="">All Status</option>
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1 flex items-end">
                {hasActiveFilters && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setDepartmentFilter('');
                      setStatusFilter('');
                      setOrganizationFilter('');
                    }}
                    className="w-full px-4 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center transition-colors font-medium"
                    title="Clear all filters"
                  >
                    <FilterX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-red-800">Error Loading Employees</h4>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-12 h-12 rounded-xl" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-8 h-8 rounded-lg" />
                        <div className="space-y-1 flex-1">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-2/3" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-8 h-8 rounded-lg" />
                        <div className="space-y-1 flex-1">
                          <Skeleton className="h-3 w-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {hasActiveFilters ? 'No employees match your criteria' : 'No employees found'}
                </h3>
                <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">
                  {hasActiveFilters
                    ? 'Try adjusting your search terms or filters to find the employees you\'re looking for.'
                    : 'Get started by adding your first employee to build your supply chain team directory.'
                  }
                </p>
                {hasActiveFilters ? (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setDepartmentFilter('');
                      setStatusFilter('');
                      setOrganizationFilter('');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 border border-indigo-200 text-sm font-medium transition-colors"
                  >
                    <FilterX className="w-4 h-4" />
                    Clear All Filters
                  </button>
                ) : (
                  <a
                    href="/payroll/employees/new"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors shadow-sm shadow-indigo-200"
                  >
                    <Plus className="w-4 h-4" />
                    Add First Employee
                  </a>
                )}
              </div>
            ) : groupByOrganization ? (
              /* ORGANIZATION-WISE GROUPED VIEW */
              <div className="space-y-4">
                {groupedEmployees?.map((org) => (
                  <div key={org.name} className="border border-slate-200 rounded-xl overflow-hidden">
                    {/* Organization Header */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-200">
                      <div className="p-4 flex items-center justify-between">
                        <button
                          onClick={() => toggleOrgExpansion(org.name)}
                          className="flex items-center gap-3 flex-1"
                        >
                          <div className="p-2 hover:bg-white/50 rounded-lg transition-colors">
                            {expandedOrgs[org.name] ? (
                              <ChevronUp className="w-5 h-5 text-slate-600" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-slate-600" />
                            )}
                          </div>

                          <div className="w-10 h-10 bg-slate-500 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-white" />
                          </div>

                          <div className="text-left">
                            <h3 className="font-semibold text-slate-900 text-lg">
                              {org.name}
                            </h3>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-sm text-slate-600">
                                {org.count} employee{org.count !== 1 ? 's' : ''}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-sm text-green-600">
                                {org.activeCount} active
                              </span>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Organization Employees */}
                    {expandedOrgs[org.name] && (
                      <div className="p-6 bg-white">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {org.employees.map((employee) => (
                            <EmployeeCard key={employee._id} employee={employee} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              /* NORMAL VIEW (Grid or Table) */
              <>
                {viewMode === 'grid' ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {paginationData.currentEmployees.map((employee) => (
                        <EmployeeCard key={employee._id} employee={employee} />
                      ))}
                    </div>
                    <Pagination />
                  </>
                ) : (
                  <>
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Employee</th>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Organization</th>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Department</th>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Position</th>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Shift</th>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                            <th className="text-right py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                          {paginationData.currentEmployees.map((employee) => {
                            const DeptIcon = getDepartmentIcon(employee.jobDetails?.department);
                            return (
                              <tr key={employee._id} className="hover:bg-slate-50 transition-colors">
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                                      <span className="text-white font-semibold text-xs">
                                        {getInitials(employee.personalDetails?.firstName, employee.personalDetails?.lastName)}
                                      </span>
                                    </div>
                                    <div>
                                      <p className="font-semibold text-slate-900 text-sm">
                                        {employee.personalDetails?.firstName} {employee.personalDetails?.lastName}
                                      </p>
                                      <p className="text-xs text-slate-500">{employee.employeeId}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-slate-900 text-sm">
                                  {employee.organizationType || employee.jobDetails?.organizationId?.name || 'N/A'}
                                </td>
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 bg-slate-50 rounded flex items-center justify-center border border-blue-100">
                                      <DeptIcon className="w-3 h-3 text-blue-600" />
                                    </div>
                                    <span className="text-slate-900 text-sm font-medium">{employee.jobDetails?.department || 'N/A'}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-slate-900 text-sm">{employee.jobDetails?.designation || 'N/A'}</td>
                                <td className="py-4 px-6">
                                  {employee.jobDetails?.defaultShift ? (
                                    <div className="flex flex-col">
                                      <span className="text-sm font-semibold text-indigo-700">{employee.jobDetails.defaultShift.name}</span>
                                      <span className="text-[10px] text-slate-500">{employee.jobDetails.defaultShift.startTime}-{employee.jobDetails.defaultShift.endTime}</span>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-400">Not Assigned</span>
                                  )}
                                </td>
                                <td className="py-4 px-6">{getStatusBadge(employee.status)}</td>
                                <td className="py-4 px-6 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    {employee.status === 'PRE_ONBOARDING' || employee.employeeId?.startsWith('REG-') ? (
                                      <button
                                        onClick={() => handleOpenOnboard(employee)}
                                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm shadow-indigo-100"
                                        title="Complete Onboarding & Set Salary"
                                      >
                                        <UserCheck className="w-3.5 h-3.5" />
                                        <span>Onboard</span>
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => setLifecycleModal({ isOpen: true, employee, action: 'Promotion' })}
                                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                        title="Lifecycle Action"
                                      >
                                        <TrendingUp className="w-4 h-4" />
                                      </button>
                                    )}
                                    <a
                                      href={`/payroll/employees/${employee._id}`}
                                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                      title="View Details"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </a>
                                    <a
                                      href={`/payroll/employees/${employee._id}/edit`}
                                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                      title="Edit"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </a>
                                    <button
                                      onClick={() => handleDelete(employee._id)}
                                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <Pagination />
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {/* Lifecycle Modal */}
      {lifecycleModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Employee Lifecycle</h3>
                  <p className="text-xs text-slate-500">{lifecycleModal.employee?.personalDetails?.firstName} {lifecycleModal.employee?.personalDetails?.lastName}</p>
                </div>
              </div>
              <button
                onClick={() => setLifecycleModal({ ...lifecycleModal, isOpen: false })}
                className="p-2 hover:bg-slate-200 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleLifecycleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Action Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Promotion', 'Transfer', 'Exit'].map(action => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => setLifecycleModal({ ...lifecycleModal, action })}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all ${lifecycleModal.action === action
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'
                        }`}
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Effective Date</label>
                  <input
                    type="date"
                    required
                    value={lifecycleData.effectiveDate}
                    onChange={(e) => setLifecycleData({ ...lifecycleData, effectiveDate: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Reason</label>
                  <select
                    required
                    value={lifecycleData.reason}
                    onChange={(e) => setLifecycleData({ ...lifecycleData, reason: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="">Select Reason</option>
                    {lifecycleModal.action === 'Promotion' && (
                      <>
                        <option value="Merit Based">Merit Based</option>
                        <option value="Annual Review">Annual Review</option>
                        <option value="Restructuring">Restructuring</option>
                      </>
                    )}
                    {lifecycleModal.action === 'Transfer' && (
                      <>
                        <option value="Branch Opening">Branch Opening</option>
                        <option value="Relocation Request">Relocation Request</option>
                        <option value="Project Assignment">Project Assignment</option>
                      </>
                    )}
                    {lifecycleModal.action === 'Exit' && (
                      <>
                        <option value="Resignation">Resignation</option>
                        <option value="Termination">Termination</option>
                        <option value="Retirement">Retirement</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {lifecycleModal.action === 'Promotion' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">New Designation</label>
                  <input
                    type="text"
                    placeholder="Enter new designation..."
                    onChange={(e) => setLifecycleData({
                      ...lifecycleData,
                      newDetails: { ...lifecycleData.newDetails, designation: e.target.value }
                    })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              )}

              {lifecycleModal.action === 'Transfer' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">New Work Location</label>
                  <input
                    type="text"
                    placeholder="Enter new location..."
                    onChange={(e) => setLifecycleData({
                      ...lifecycleData,
                      newDetails: { ...lifecycleData.newDetails, workLocation: e.target.value }
                    })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Comments (Optional)</label>
                <textarea
                  rows="3"
                  value={lifecycleData.comments}
                  onChange={(e) => setLifecycleData({ ...lifecycleData, comments: e.target.value })}
                  placeholder="Enter any additional notes..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLifecycleModal({ ...lifecycleModal, isOpen: false })}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={lifecycleLoading}
                  className="flex-[2] py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                >
                  {lifecycleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Confirm {lifecycleModal.action}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    

      {/* Onboarding Confirmation & Salary Breakdown Modal */}
      {onboardModal.isOpen && onboardModal.employee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col">
            
            {/* Header */}
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-tight">
                    Confirm Onboarding & Set Salary
                  </h3>
                  <p className="text-xs text-slate-500">
                    Verify candidate details, configure offer salary breakdown, and activate profile
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOnboardModal({ isOpen: false, employee: null })}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* Employee Quick Info Strip */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Candidate</span>
                  <span className="font-bold text-slate-900">
                    {onboardModal.employee.personalDetails?.firstName} {onboardModal.employee.personalDetails?.lastName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Provisional ID</span>
                  <span className="font-mono font-bold text-indigo-600">{onboardModal.employee.employeeId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Department</span>
                  <span className="font-semibold text-slate-800">{onboardModal.employee.jobDetails?.department || "General"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Designation</span>
                  <span className="font-semibold text-slate-800">{onboardModal.employee.jobDetails?.designation || "Team Member"}</span>
                </div>
              </div>

              {/* Official Employee ID Assignment */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Official Employee ID <span className="text-slate-400 font-normal">(Leave blank to auto-generate EMP0001...)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. EMP0001 (Optional)"
                  value={onboardForm.customEmployeeId}
                  onChange={(e) => setOnboardForm({ ...onboardForm, customEmployeeId: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {/* Salary Breakdown Configuration */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Salary Breakdown (Offer Letter)</h4>
                  <p className="text-xs text-slate-500">Configure compensation components. This breakdown will be emailed to the employee.</p>
                </div>

                {/* Annual CTC Quick Input */}
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <label className="block text-xs font-bold text-indigo-950 uppercase mb-1">
                    Annual CTC (Cost to Company in ₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      placeholder="e.g. 600000"
                      value={onboardForm.ctc}
                      onChange={(e) => handleCtcChange(e.target.value)}
                      className="w-full pl-8 pr-4 py-2.5 bg-white border border-indigo-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <p className="text-[11px] text-indigo-600 font-medium mt-1">
                    Auto-computes standard monthly components (Basic 50%, HRA 40% of Basic, Balance as Special Allowance). You can adjust each value below.
                  </p>
                </div>

                {/* Monthly Component Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Basic Salary / Month (₹)
                    </label>
                    <input
                      type="number"
                      value={onboardForm.basicSalary}
                      onChange={(e) => handleSalaryComponentChange('basicSalary', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      HRA / Month (₹)
                    </label>
                    <input
                      type="number"
                      value={onboardForm.hra}
                      onChange={(e) => handleSalaryComponentChange('hra', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Special Allowance (₹)
                    </label>
                    <input
                      type="number"
                      value={onboardForm.specialAllowance}
                      onChange={(e) => handleSalaryComponentChange('specialAllowance', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                {/* Deductions Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      PF Deduction (Employee ₹)
                    </label>
                    <input
                      type="number"
                      value={onboardForm.pf}
                      onChange={(e) => handleSalaryComponentChange('pf', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Professional Tax PT (₹)
                    </label>
                    <input
                      type="number"
                      value={onboardForm.pt}
                      onChange={(e) => handleSalaryComponentChange('pt', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                {/* Live Calculation Summary */}
                <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Gross Monthly Salary</span>
                    <span className="font-mono font-bold text-white text-sm">₹{Number(onboardForm.grossSalary).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Total Deductions (PF + PT)</span>
                    <span className="font-mono text-rose-300">- ₹{Number(onboardForm.totalDeductions).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-emerald-400 block">Net Take-Home (Monthly Approx)</span>
                      <span className="text-[10px] text-slate-400">Estimated bank transfer amount</span>
                    </div>
                    <span className="text-xl font-black text-emerald-400 font-mono">
                      ₹{Number(onboardForm.netSalary).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Email Confirmation Notice */}
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    An official welcome email with this complete salary breakdown and login credentials will be dispatched to <strong>{onboardModal.employee.personalDetails?.email}</strong>.
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setOnboardModal({ isOpen: false, employee: null })}
                className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmOnboard}
                disabled={onboardSubmitting || !onboardForm.grossSalary}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-indigo-100 disabled:opacity-50"
              >
                {onboardSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing & Sending Email...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Confirm Onboarding & Send Email</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}