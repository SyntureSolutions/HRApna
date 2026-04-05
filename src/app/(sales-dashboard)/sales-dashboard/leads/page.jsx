"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "@/context/SessionContext";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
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
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="space-y-6 max-w-7xl mx-auto pb-12"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Leads Directory</h1>
          <p className="text-slate-500 text-lg mt-1">Capture and qualify incoming target prospects.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              placeholder="Search leads..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 w-full md:w-72 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
          <Button onClick={() => setIsCreating(true)} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-3 text-base font-bold transition-all shadow-lg shadow-indigo-100 rounded-xl shrink-0">
            <UserPlus className="w-5 h-5" />
            Add New Lead
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-500">Loading leads...</div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredLeads.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="col-span-full bg-white border border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-slate-500"
              >
                <UserPlus className="w-12 h-12 mb-4 text-slate-400" />
                <p className="font-semibold text-lg text-slate-700">No Leads Yet</p>
                <p className="text-sm text-center">Click "Add New Lead" or clear search filter.</p>
              </motion.div>
            ) : (
              filteredLeads.map((lead) => (
                <motion.div
                  key={lead._id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="bg-white border-slate-200 hover:border-indigo-400 transition-all shadow-sm hover:shadow-md rounded-2xl h-full">
                    <CardContent className="p-8">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <h3 className="font-extrabold text-xl text-slate-900 leading-tight truncate max-w-[200px]" title={lead.name}>{lead.name}</h3>
                          <p className={`text-[10px] font-bold uppercase tracking-wider inline-block px-3 py-1 rounded-full mt-2 border ${getStatusStyle(lead.status)}`}>
                            {lead.status}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100">{lead.leadId}</span>
                      </div>

                      <div className="space-y-4 text-sm text-slate-600 mb-8 min-h-[100px]">
                        {lead.company && (
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-slate-400" />
                            <span className="truncate">{lead.company}</span>
                          </div>
                        )}
                        {lead.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <span className="truncate">{lead.email}</span>
                          </div>
                        )}
                        {lead.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-slate-400" />
                            {lead.phone}
                          </div>
                        )}
                      </div>

                      <div className="flex border-t border-slate-50 -mx-8 -mb-8 mt-auto">
                        <button className="flex-1 py-4 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-indigo-600 border-r border-slate-100 transition-all flex items-center justify-center gap-2 rounded-bl-2xl">
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit Lead
                        </button>
                        <button className="flex-1 py-4 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-emerald-600 transition-all flex items-center justify-center gap-2 rounded-br-2xl">
                          <ExternalLink className="w-3.5 h-3.5" />
                          Convert
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        )}
      </div>
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Company</Label>
              <Input value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
            </div>
            <Button type="submit" disabled={saving} className="w-full">
              {saving ? "Saving..." : "Create Lead"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
