"use client";

import { useState } from "react";
import { Building2, Users, MapPin, CheckCircle, ArrowRight, ArrowLeft, Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";

const STEPS = [
  { id: 1, label: "Profile", icon: Building2 },
  { id: 2, label: "Departments & Branches", icon: Users },
  { id: 3, label: "Complete", icon: CheckCircle },
];

export default function OrgSetupWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    profile: { companyName: "", address: "" },
    departments: [{ name: "Engineering" }, { name: "HR" }],
    branches: [{ name: "Headquarters", address: "" }],
  });

  const handleProfileChange = (e) => {
    setFormData(prev => ({
      ...prev,
      profile: { ...prev.profile, [e.target.name]: e.target.value }
    }));
  };

  const addDepartment = () => {
    setFormData(prev => ({
      ...prev,
      departments: [...prev.departments, { name: "" }]
    }));
  };

  const removeDepartment = (index) => {
    setFormData(prev => ({
      ...prev,
      departments: prev.departments.filter((_, i) => i !== index)
    }));
  };

  const updateDepartment = (index, value) => {
    const updated = [...formData.departments];
    updated[index].name = value;
    setFormData(prev => ({ ...prev, departments: updated }));
  };

  const addBranch = () => {
    setFormData(prev => ({
      ...prev,
      branches: [...prev.branches, { name: "", address: "" }]
    }));
  };

  const removeBranch = (index) => {
    setFormData(prev => ({
      ...prev,
      branches: prev.branches.filter((_, i) => i !== index)
    }));
  };

  const updateBranch = (index, field, value) => {
    const updated = [...formData.branches];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, branches: updated }));
  };

  const validateStep = () => {
    if (step === 1) {
      if (!formData.profile.companyName) {
        toast.error("Company Name is required");
        return false;
      }
    }
    if (step === 2) {
      if (formData.departments.some(d => !d.name.trim())) {
        toast.error("All department names must be filled out");
        return false;
      }
      if (formData.branches.some(b => !b.name.trim())) {
        toast.error("All branch names must be filled out");
        return false;
      }
      if (formData.departments.length === 0) {
        toast.error("At least one department is required");
        return false;
      }
      if (formData.branches.length === 0) {
        toast.error("At least one branch is required");
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) {
      setStep(s => s + 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
        const response = await fetch('/api/org-admin/setup-complete', { 
          method: 'POST',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        });
        
        const data = await response.json();

        if (response.ok) {
          toast.success("Setup Complete! Redirecting...");
          setTimeout(() => {
            router.push("/dashboard");
          }, 1500);
        } else {
          toast.error(data.message || "Failed to complete setup");
        }
    } catch (err) {
        toast.error("Network error while completing setup");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Toaster position="top-right" />
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-4 h-4 text-white" />
            </div>
            <h1 className="font-bold text-slate-900">Organization Setup Wizard</h1>
        </div>
        <div className="text-sm text-slate-500">Step {step} of {STEPS.length}</div>
      </div>

      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto p-6 mt-8">
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-12 relative max-w-2xl mx-auto w-full">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-10 rounded-full"></div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 -z-10 rounded-full transition-all duration-300" style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}></div>
            
            {STEPS.map((s) => {
                const isActive = step === s.id;
                const isCompleted = step > s.id;
                return (
                    <div key={s.id} className="flex flex-col items-center gap-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isActive ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : isCompleted ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>
                            {isCompleted ? <CheckCircle className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
                        </div>
                        <span className={`text-xs font-medium absolute top-12 whitespace-nowrap ${isActive ? 'text-indigo-900' : isCompleted ? 'text-emerald-700' : 'text-slate-500'}`}>{s.label}</span>
                    </div>
                )
            })}
        </div>

        {/* Content Area */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex-1 flex flex-col max-w-3xl mx-auto w-full">
            <div className="flex-1">
                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div>
                          <h2 className="text-2xl font-bold text-slate-900 mb-1">Company Profile</h2>
                          <p className="text-slate-500 text-sm">Let's start with your basic organization details.</p>
                        </div>
                        <div className="space-y-4">
                          <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Company Name <span className="text-red-500">*</span></label>
                              <input 
                                type="text" 
                                name="companyName"
                                value={formData.profile.companyName}
                                onChange={handleProfileChange}
                                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all" 
                                placeholder="Acme Corp" 
                              />
                          </div>
                          <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Registered Address</label>
                              <textarea 
                                name="address"
                                value={formData.profile.address}
                                onChange={handleProfileChange}
                                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all resize-none" 
                                rows="3"
                                placeholder="123 Business Rd..."
                              ></textarea>
                          </div>
                        </div>
                    </div>
                )}
                
                {step === 2 && (
                     <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div>
                          <h2 className="text-2xl font-bold text-slate-900 mb-1">Structure</h2>
                          <p className="text-slate-500 text-sm">Define the functional departments and physical branches in your organization.</p>
                        </div>

                        {/* Branches Section */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><MapPin className="w-5 h-5 text-indigo-500" /> Branches</h3>
                            <button onClick={addBranch} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors">
                              <Plus className="w-4 h-4" /> Add Branch
                            </button>
                          </div>
                          <div className="space-y-3">
                              {formData.branches.map((b, i) => (
                                  <div key={i} className="flex gap-3 items-start bg-slate-50 p-4 rounded-xl border border-slate-200">
                                      <div className="flex-1 space-y-3">
                                          <div>
                                              <label className="block text-xs font-semibold text-slate-500 mb-1">Branch Name <span className="text-red-500">*</span></label>
                                              <input type="text" value={b.name} onChange={(e) => updateBranch(i, 'name', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm" placeholder="e.g. Headquarters" />
                                          </div>
                                          <div>
                                              <label className="block text-xs font-semibold text-slate-500 mb-1">Address (Optional)</label>
                                              <input type="text" value={b.address} onChange={(e) => updateBranch(i, 'address', e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm" placeholder="Branch location" />
                                          </div>
                                      </div>
                                      <button onClick={() => removeBranch(i)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors mt-5">
                                          <X className="w-4 h-4" />
                                      </button>
                                  </div>
                              ))}
                              {formData.branches.length === 0 && <p className="text-sm text-slate-400 text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">No branches added. Add at least one.</p>}
                          </div>
                        </div>

                        {/* Departments Section */}
                        <div className="pt-4 border-t border-slate-100">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Users className="w-5 h-5 text-indigo-500" /> Departments</h3>
                            <button onClick={addDepartment} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors">
                              <Plus className="w-4 h-4" /> Add Department
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {formData.departments.map((d, i) => (
                                  <div key={i} className="flex gap-2 items-center bg-slate-50 p-2 pl-3 rounded-xl border border-slate-200">
                                      <input 
                                        type="text" 
                                        value={d.name} 
                                        onChange={(e) => updateDepartment(i, e.target.value)}
                                        className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-slate-700 placeholder:text-slate-400 focus:ring-0" 
                                        placeholder="Department Name" 
                                      />
                                      <button onClick={() => removeDepartment(i)} className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors">
                                          <X className="w-4 h-4" />
                                      </button>
                                  </div>
                              ))}
                          </div>
                          {formData.departments.length === 0 && <p className="text-sm text-slate-400 text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 mt-3">No departments added. Add at least one.</p>}
                        </div>
                     </div>
                )}

                {step === 3 && (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 py-12">
                        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-2">
                          <CheckCircle className="w-10 h-10 text-indigo-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Ready to Complete?</h2>
                        <p className="text-slate-500 max-w-sm mx-auto">
                          You've added <strong>{formData.branches.length}</strong> branch(es) and <strong>{formData.departments.length}</strong> department(s). 
                          You can always add or edit these later in the Settings menu.
                        </p>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
                <button 
                    onClick={() => setStep(s => Math.max(1, s - 1))}
                    disabled={step === 1 || loading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-0 transition-all"
                >
                    <ArrowLeft className="w-4 h-4" /> Back
                </button>

                {step < STEPS.length ? (
                    <button 
                        onClick={nextStep}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all"
                    >
                        Next Step <ArrowRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button 
                        onClick={handleComplete}
                        disabled={loading}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all disabled:opacity-70"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                        {loading ? 'Saving Setup...' : 'Complete Setup'}
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}
