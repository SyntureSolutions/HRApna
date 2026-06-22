'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus, Search, Filter, Eye, FileText, CheckCircle, AlertCircle,
  Clock, Calendar, Shield, FilterX, Briefcase, Landmark, Calculator
} from 'lucide-react';

export default function ComplianceReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchComplianceReports();
  }, [searchTerm, categoryFilter, statusFilter]);

  const fetchComplianceReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);

      const response = await fetch(`/api/payroll/compliance?${params}`);
      const data = await response.json();

      if (response.ok) {
        let fetchedReports = data.complianceReports || [];
        if (categoryFilter) {
          fetchedReports = fetchedReports.filter(r => r.complianceCategory === categoryFilter);
        }
        setReports(fetchedReports);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'PF': return <Briefcase className="w-5 h-5 text-blue-600" />;
      case 'ESIC': return <Shield className="w-5 h-5 text-green-600" />;
      case 'PT': return <Landmark className="w-5 h-5 text-purple-600" />;
      case 'TDS': return <Calculator className="w-5 h-5 text-red-600" />;
      default: return <FileText className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getCategoryBg = (cat) => {
    switch (cat) {
      case 'PF': return 'bg-blue-50 border-blue-100';
      case 'ESIC': return 'bg-green-50 border-green-100';
      case 'PT': return 'bg-purple-50 border-purple-100';
      case 'TDS': return 'bg-red-50 border-red-100';
      default: return 'bg-yellow-50 border-yellow-100';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Compliant':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3.5 h-3.5 mr-1" />
            Compliant
          </span>
        );
      case 'Non-Compliant':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <AlertCircle className="w-3.5 h-3.5 mr-1" />
            Overdue
          </span>
        );
      case 'Partially Compliant':
      case 'In Progress':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="w-3.5 h-3.5 mr-1" />
            Pending Action
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  const pendingCount = reports.filter(r => ['In Progress', 'Partially Compliant'].includes(r.overallStatus)).length;
  const overdueCount = reports.filter(r => r.overallStatus === 'Non-Compliant').length;
  const compliantCount = reports.filter(r => r.overallStatus === 'Compliant').length;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-6 gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Shield className="w-7 h-7 text-yellow-600" />
                Statutory Compliance Hub
              </h1>
              <p className="text-sm text-slate-500 mt-1 ml-9">
                Manage PF, ESIC, PT, and TDS remittances & filings automatically.
              </p>
            </div>
            <Link
              href="/payroll/compliance/generate"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Manual Entry
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Tracked</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{reports.length}</h3>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <FileText className="w-5 h-5 text-slate-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Pending Action</p>
                <h3 className="text-2xl font-bold text-yellow-600 mt-1">{pendingCount}</h3>
              </div>
              <div className="p-2 bg-yellow-50 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Overdue Filings</p>
                <h3 className="text-2xl font-bold text-red-600 mt-1">{overdueCount}</h3>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">Fully Compliant</p>
                <h3 className="text-2xl font-bold text-green-600 mt-1">{compliantCount}</h3>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Filters Bar */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search reports by ID or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
              />
            </div>
            
            <div className="flex gap-3 w-full sm:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="">All Categories</option>
                <option value="PF">Provident Fund (PF)</option>
                <option value="ESIC">State Insurance (ESIC)</option>
                <option value="PT">Professional Tax (PT)</option>
                <option value="TDS">Income Tax (TDS)</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="">All Statuses</option>
                <option value="Compliant">Compliant</option>
                <option value="In Progress">Pending</option>
                <option value="Non-Compliant">Overdue</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Compliance Type</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Payroll Period</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Generated Date</th>
                  <th className="text-right py-4 px-6 font-semibold text-slate-600 text-xs uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reports.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                          <Shield className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">No Compliances Found</h3>
                        <p className="text-slate-500 text-sm mt-1 max-w-sm">
                          Compliances will automatically appear here once you process your first payroll run.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reports.map((report) => (
                    <tr key={report._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className={\`w-10 h-10 rounded-lg flex items-center justify-center border \${getCategoryBg(report.complianceCategory)}\`}>
                            {getCategoryIcon(report.complianceCategory)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 text-sm">
                              {report.complianceCategory || 'General'} Return
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {report.reportId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2 text-sm text-slate-700">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span>
                            {new Date(report.period?.from).toLocaleString('default', { month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {getStatusBadge(report.overallStatus)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-sm font-medium text-slate-900">
                          {formatDate(report.createdAt)}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={\`/payroll/compliance/\${report._id}\`}
                          className="inline-flex items-center justify-center px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors"
                        >
                          View & File
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}