"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "@/context/SessionContext";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { 
  UserPlus, 
  Briefcase, 
  Phone, 
  Mail, 
  Search, 
  Filter, 
  MoreVertical,
  Target,
  Zap,
  Star,
  ExternalLink,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";

// Components
import { DashboardCard } from "@/components/sales/DashboardCard";
import { KPICard } from "@/components/sales/KPICard";

export default function LeadsPage() {
  const { user } = useSession();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", company: "", source: "Website"
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sales/leads");
      const data = await res.json();
      if (data.success) {
        setLeads(data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  };

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lead.company && lead.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [leads, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/sales/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, assignedSalesUser: user.id }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Lead created successfully");
        setIsCreating(false);
        setForm({ name: "", email: "", phone: "", company: "", source: "Website" });
        fetchLeads();
      } else {
         toast.error(data.error || "Failed to create lead");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const leadStats = [
    { title: "Total Leads", value: leads.length, icon: Target, color: "text-indigo-600", bg: "bg-indigo-50" },
    { title: "Hot Leads", value: leads.filter(l => l.leadScore > 70).length, icon: Zap, color: "text-orange-600", bg: "bg-orange-50" },
    { title: "Qualified", value: leads.filter(l => l.status === "Qualified").length, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-40 bg-white rounded-3xl border border-slate-100" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-72 bg-white rounded-2xl border border-slate-100" />)}
        </div>
      </div>
    );
  }

  const getStatusStyle = (status) => {
    switch (status) {
      case "New": return "bg-blue-50 text-blue-600 border-blue-100";
      case "Qualified": return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "Contacted": return "bg-indigo-50 text-indigo-600 border-indigo-100";
      case "Nurturing": return "bg-orange-50 text-orange-600 border-orange-100";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-12"
    >
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
           <Target className="w-64 h-64 text-indigo-600 rotate-12" />
        </div>
        
        <div className="space-y-2 relative z-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Leads <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Directory</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl">
            Identify and track high-potential prospects. Capture incoming interest and qualify leads for your sales pipeline.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
           <Button 
             onClick={() => setIsCreating(true)} 
             className="px-6 py-7 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-2xl hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95 text-base"
           >
              <UserPlus className="w-5 h-5 mr-2" />
              Add New Lead
           </Button>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {leadStats.map((stat, idx) => (
          <KPICard 
            key={idx}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            colorClass={stat.color}
            bgClass={stat.bg}
          />
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/50 p-2 rounded-2xl border border-slate-100 shadow-sm backdrop-blur-sm">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <Input 
            placeholder="Search leads by name, company, or email..." 
            className="pl-12 h-12 bg-white border-slate-100 rounded-xl focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button variant="outline" className="h-12 px-5 border-slate-100 bg-white rounded-xl text-slate-600 hover:bg-slate-50 gap-2">
            <Filter className="w-4 h-4" />
            Sort & Filter
          </Button>
          <p className="text-sm text-slate-500 font-medium ml-2">
            Showing <span className="text-slate-900 font-bold">{filteredLeads.length}</span> prospects
          </p>
        </div>
      </div>

      {/* Leads Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredLeads.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="col-span-full py-20 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="p-6 bg-slate-50 rounded-full">
                <Target className="w-12 h-12 text-slate-300" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">No leads discovered</h3>
                <p className="text-slate-500 max-w-xs mx-auto">Try a different search or add a new prospect to get started.</p>
              </div>
              <Button onClick={() => setSearchQuery("")} variant="link" className="text-indigo-600 font-bold">Clear all filters</Button>
            </motion.div>
          ) : (
            filteredLeads.map((lead, idx) => (
              <motion.div
                key={lead._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <DashboardCard noPadding className="group overflow-hidden">
                  <div className="p-6 space-y-5">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-100 transition-transform group-hover:scale-110 group-hover:rotate-3">
                          {lead.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {lead.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getStatusStyle(lead.status)}`}>
                              {lead.status}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">#{lead.leadId}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                         <div className={`w-10 h-10 rounded-full border-4 flex items-center justify-center font-bold text-xs ${
                           lead.leadScore > 70 ? "border-emerald-500 text-emerald-600 bg-emerald-50" :
                           lead.leadScore > 40 ? "border-orange-500 text-orange-600 bg-orange-50" :
                           "border-slate-200 text-slate-600 bg-slate-50"
                         }`}>
                           {lead.leadScore}
                         </div>
                         <span className="text-[9px] font-bold text-slate-400 uppercase">Score</span>
                      </div>
                    </div>

                    <div className="space-y-3.5 border-t border-slate-50 pt-5">
                      {lead.company && (
                        <div className="flex items-center gap-3 text-sm font-medium text-slate-800">
                           <Briefcase className="w-4 h-4 text-indigo-500" />
                           <span className="truncate">{lead.company}</span>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 gap-2.5">
                        {lead.email && (
                          <div className="flex items-center gap-3 text-sm text-slate-500 group/link">
                             <Mail className="w-4 h-4 text-slate-400 group-hover/link:text-indigo-400 transition-colors" />
                             <span className="truncate group-hover/link:text-slate-900 transition-colors">{lead.email}</span>
                          </div>
                        )}
                        {lead.phone && (
                          <div className="flex items-center gap-3 text-sm text-slate-500 group/link">
                             <Phone className="w-4 h-4 text-slate-400 group-hover/link:text-indigo-400 transition-colors" />
                             <span className="group-hover/link:text-slate-900 transition-colors">{lead.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold bg-slate-50/50 p-2 rounded-lg">
                       <span className="flex items-center gap-1">
                         <Clock className="w-3 h-3" />
                         Source: {lead.source}
                       </span>
                       <span className="text-indigo-500">Created {new Date(lead.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex border-t border-slate-50">
                    <button className="flex-1 py-4 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-indigo-600 border-r border-slate-50 transition-all flex items-center justify-center gap-2">
                       <Edit2 className="w-3.5 h-3.5" />
                       Edit Lead
                    </button>
                    <button className="flex-1 py-4 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-emerald-600 transition-all flex items-center justify-center gap-2">
                       <ExternalLink className="w-3.5 h-3.5" />
                       Convert
                    </button>
                  </div>
                </DashboardCard>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Modal - Themed to match */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[500px] rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <Zap className="w-32 h-32" />
            </div>
            <DialogTitle className="text-2xl font-bold">Add New Lead</DialogTitle>
            <p className="text-indigo-100 mt-1">Register a new prospect to begin the qualification process.</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-white">
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold">Complete Name</Label>
              <Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="h-12 border-slate-100 rounded-xl focus:ring-indigo-500" placeholder="Jane Doe" />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 font-bold">Organization / Company</Label>
              <Input value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="h-12 border-slate-100 rounded-xl" placeholder="Acme Corp" />
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                 <Label className="text-slate-700 font-bold">Email Address</Label>
                 <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="h-12 border-slate-100 rounded-xl" />
               </div>
               <div className="space-y-2">
                 <Label className="text-slate-700 font-bold">Phone Number</Label>
                 <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="h-12 border-slate-100 rounded-xl" />
               </div>
            </div>

            <div className="space-y-2">
               <Label className="text-slate-700 font-bold">Lead Acquisition Source</Label>
               <select 
                 className="w-full h-12 px-4 bg-white border border-slate-100 rounded-xl text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" 
                 value={form.source} 
                 onChange={e => setForm({...form, source: e.target.value})}
               >
                 <option>Website</option>
                 <option>Referral</option>
                 <option>Cold Call</option>
                 <option>Social Media</option>
                 <option>Other</option>
               </select>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="h-12 px-8 font-bold text-slate-500 rounded-xl hover:bg-slate-50">Cancel</Button>
              <Button type="submit" disabled={saving} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100">
                 {saving ? "Saving..." : "Create Lead"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
