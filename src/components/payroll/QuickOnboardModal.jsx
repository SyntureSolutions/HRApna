"use client";

import { useState, useEffect } from "react";
import { X, Search, Loader2, CheckCircle2, Building2, Briefcase } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function QuickOnboardModal({ isOpen, onClose }) {
  const [candidates, setCandidates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const router = useRouter();

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [formData, setFormData] = useState({
    departmentId: "",
    designation: ""
  });

  useEffect(() => {
    if (isOpen) {
      fetchData();
    } else {
      // Reset state on close
      setSelectedCandidate(null);
      setFormData({ departmentId: "", designation: "" });
    }
  }, [isOpen]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch Candidates
      const candRes = await fetch('/api/recruitment/candidates');
      if (candRes.ok) {
        const candData = await candRes.json();
        // Only show Hired candidates (or those ready to onboard)
        setCandidates(candData.candidates.filter(c => c.status === "Hired" || c.status === "Offer Sent"));
      }

      // Fetch Departments
      const deptRes = await fetch('/api/crm/departments');
      if (deptRes.ok) {
        const deptData = await deptRes.json();
        setDepartments(deptData.data || []);
      }
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleOnboard = async () => {
    if (!selectedCandidate) return toast.error("Please select a candidate");
    if (!formData.departmentId || !formData.designation) return toast.error("Please fill all required fields");

    try {
      setProcessing(true);
      const selectedDeptName = departments.find(d => d._id === formData.departmentId)?.departmentName || "Unassigned";

      const payload = {
        firstName: selectedCandidate.name.split(" ")[0],
        lastName: selectedCandidate.name.split(" ").slice(1).join(" ") || " ",
        email: selectedCandidate.email,
        phone: selectedCandidate.phone || "",
        departmentId: formData.departmentId,
        department: selectedDeptName,
        designation: formData.designation,
        dateOfJoining: new Date().toISOString().split("T")[0]
      };

      const res = await fetch('/api/payroll/employees/onboard', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to onboard");

      toast.success("Candidate instantly onboarded! Redirecting to complete profile...");
      onClose();
      // Redirect HR to complete the form
      router.push(`/payroll/employees/${data.employeeId}`);

    } catch (error) {
      toast.error(error.message);
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Quick Onboard Candidate</h3>
            <p className="text-slate-500 text-xs">Instantly create employee record & send credentials</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition p-2 hover:bg-slate-200 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
              <p className="text-slate-500 text-sm mt-4">Loading candidates...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {!selectedCandidate ? (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Select Hired Candidate</label>
                  {candidates.length === 0 ? (
                    <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                      <p className="text-slate-500">No candidates available for onboarding.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2">
                      {candidates.map(c => (
                        <button
                          key={c._id}
                          onClick={() => setSelectedCandidate(c)}
                          className="text-left p-3 border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all"
                        >
                          <div className="font-semibold text-slate-900">{c.name}</div>
                          <div className="text-xs text-slate-500">{c.email}</div>
                          <div className="text-[10px] uppercase font-bold text-emerald-600 mt-1">{c.status}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-5 animate-in slide-in-from-right-4">
                  <div className="flex items-start justify-between p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                    <div>
                      <h4 className="font-bold text-indigo-900">{selectedCandidate.name}</h4>
                      <p className="text-sm text-indigo-700">{selectedCandidate.email}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedCandidate(null)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Change
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400" /> Department
                      </label>
                      <select
                        value={formData.departmentId}
                        onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="">Select Department...</option>
                        {departments.map(d => (
                          <option key={d._id} value={d._id}>{d.departmentName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-slate-400" /> Designation
                      </label>
                      <input
                        type="text"
                        value={formData.designation}
                        onChange={(e) => setFormData({...formData, designation: e.target.value})}
                        placeholder="e.g. Software Engineer"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            onClick={handleOnboard}
            disabled={!selectedCandidate || processing}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-md shadow-indigo-200 transition disabled:opacity-50 flex items-center gap-2"
          >
            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {processing ? "Onboarding..." : "Instantly Onboard"}
          </button>
        </div>
      </div>
    </div>
  );
}
