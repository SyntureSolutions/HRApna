"use client";

import { useState, useEffect } from "react";
import { Building2, MapPin, Plus, Trash2, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function DepartmentsBranchesPage() {
  const [activeTab, setActiveTab] = useState("departments");
  const [departments, setDepartments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptSubmitting, setDeptSubmitting] = useState(false);

  const [showBranchModal, setShowBranchModal] = useState(false);
  const [branchData, setBranchData] = useState({ name: "", address: "" });
  const [branchSubmitting, setBranchSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, branchRes] = await Promise.all([
        fetch("/api/crm/departments?limit=1000"),
        fetch("/api/crm/branches")
      ]);
      const deptData = await deptRes.json();
      const branchData = await branchRes.json();

      if (deptData.data) setDepartments(deptData.data);
      if (branchData.data) setBranches(branchData.data);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    if (!deptName.trim()) return;

    setDeptSubmitting(true);
    try {
      const res = await fetch("/api/crm/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ departmentName: deptName })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Department created");
        setDeptName("");
        setShowDeptModal(false);
        fetchData();
      } else {
        toast.error(data.error || "Failed to create department");
      }
    } catch (err) {
      toast.error("Network error");
    } finally {
      setDeptSubmitting(false);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    if (!branchData.name.trim()) return;

    setBranchSubmitting(true);
    try {
      const res = await fetch("/api/crm/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(branchData)
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Branch created");
        setBranchData({ name: "", address: "" });
        setShowBranchModal(false);
        fetchData();
      } else {
        toast.error(data.message || "Failed to create branch");
      }
    } catch (err) {
      toast.error("Network error");
    } finally {
      setBranchSubmitting(false);
    }
  };

  const handleDeleteDepartment = async (id) => {
    if (!confirm("Are you sure you want to delete this department?")) return;
    try {
      const res = await fetch(`/api/crm/departments/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Department deleted");
        fetchData();
      } else {
        toast.error("Failed to delete department");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const handleDeleteBranch = async (id) => {
    if (!confirm("Are you sure you want to delete this branch?")) return;
    try {
      const res = await fetch(`/api/crm/branches/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Branch deleted");
        fetchData();
      } else {
        toast.error("Failed to delete branch");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Toaster />
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-indigo-600" />
            Departments & Branches
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage your organization's structural hierarchy and locations.</p>
        </div>
      </div>

      <div className="flex border-b border-slate-200 mb-6 gap-6">
        <button 
          onClick={() => setActiveTab("departments")}
          className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'departments' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Departments ({departments.length})
        </button>
        <button 
          onClick={() => setActiveTab("branches")}
          className={`pb-3 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'branches' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Branches ({branches.length})
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="p-12 flex justify-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === "departments" && (
              <div>
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h2 className="font-semibold text-slate-700">All Departments</h2>
                  <button onClick={() => setShowDeptModal(true)} className="text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg flex items-center gap-1 transition">
                    <Plus className="w-4 h-4" /> Add Department
                  </button>
                </div>
                {departments.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">No departments found.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {departments.map(d => (
                      <div key={d._id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                        <div>
                          <p className="font-semibold text-slate-800">{d.departmentName}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Status: <span className="text-emerald-600">{d.status}</span></p>
                        </div>
                        <button onClick={() => handleDeleteDepartment(d._id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "branches" && (
              <div>
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h2 className="font-semibold text-slate-700">All Branches</h2>
                  <button onClick={() => setShowBranchModal(true)} className="text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg flex items-center gap-1 transition">
                    <Plus className="w-4 h-4" /> Add Branch
                  </button>
                </div>
                {branches.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">No branches found.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {branches.map(b => (
                      <div key={b._id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{b.branchName}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{b.address || 'No address provided'}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteBranch(b._id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Department Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="font-bold text-slate-800">Add Department</h2>
              <button onClick={() => setShowDeptModal(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleCreateDepartment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Department Name *</label>
                <input type="text" required value={deptName} onChange={e => setDeptName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="e.g. Engineering" />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowDeptModal(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" disabled={deptSubmitting} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                  {deptSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : null}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Branch Modal */}
      {showBranchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="font-bold text-slate-800">Add Branch</h2>
              <button onClick={() => setShowBranchModal(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleCreateBranch} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Branch Name *</label>
                <input type="text" required value={branchData.name} onChange={e => setBranchData({...branchData, name: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="e.g. Headquarters" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Address</label>
                <textarea rows="3" value={branchData.address} onChange={e => setBranchData({...branchData, address: e.target.value})} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none" placeholder="Branch location..."></textarea>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowBranchModal(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button>
                <button type="submit" disabled={branchSubmitting} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                  {branchSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : null}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
