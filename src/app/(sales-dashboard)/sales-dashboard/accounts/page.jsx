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
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Briefcase,
  Users,
  ArrowUpRight,
  ExternalLink,
  Edit2,
  Trash2
} from "lucide-react";

// Components
import { DashboardCard } from "@/components/sales/DashboardCard";
import { KPICard } from "@/components/sales/KPICard";

export default function AccountsPage() {
  const { user } = useSession();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    companyName: "", industry: "", contactPerson: "", email: "", phone: "", 
    address: { street: "", city: "", state: "", zipCode: "", country: "" }
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sales/accounts");
      const data = await res.json();
      if (data.success) {
        setAccounts(data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch accounts");
    } finally {
      setLoading(false);
    }
  };

  const filteredAccounts = useMemo(() => {
    return accounts.filter(acc => 
      acc.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (acc.industry && acc.industry.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (acc.contactPerson && acc.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [accounts, searchQuery]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/sales/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, assignedSalesRep: user.id }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Account created successfully");
        setIsCreating(false);
        setForm({
          companyName: "", industry: "", contactPerson: "", email: "", phone: "",
          address: { street: "", city: "", state: "", zipCode: "", country: "" }
        });
        fetchAccounts();
      } else {
         toast.error(data.error);
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const accountStats = [
    { title: "Total Accounts", value: accounts.length, icon: Building2, color: "text-indigo-600", bg: "bg-indigo-50" },
    { title: "Industries", value: new Set(accounts.map(a => a.industry).filter(Boolean)).size, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Active Contacts", value: accounts.filter(a => a.contactPerson).length, icon: Users, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-40 bg-white rounded-3xl border border-slate-100" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-white rounded-2xl border border-slate-100" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-12"
    >
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
           <Building2 className="w-64 h-64 text-indigo-600 rotate-12" />
        </div>
        
        <div className="space-y-2 relative z-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Client <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Accounts</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl">
            Streamline your customer relationships. Manage organizational profiles, contacts, and historical engagement data in one place.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
           <Button 
             onClick={() => setIsCreating(true)} 
             className="px-6 py-7 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-2xl hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95 text-base"
           >
              <Plus className="w-5 h-5 mr-2" />
              Add New Account
           </Button>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {accountStats.map((stat, idx) => (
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
            placeholder="Search accounts, industries, or contacts..." 
            className="pl-12 h-12 bg-white border-slate-100 rounded-xl focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button variant="outline" className="h-12 px-5 border-slate-100 bg-white rounded-xl text-slate-600 hover:bg-slate-50 gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
          <p className="text-sm text-slate-500 font-medium ml-2">
            Showing <span className="text-slate-900 font-bold">{filteredAccounts.length}</span> accounts
          </p>
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredAccounts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="col-span-full py-20 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="p-6 bg-slate-50 rounded-full">
                <Search className="w-12 h-12 text-slate-300" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">No accounts found</h3>
                <p className="text-slate-500 max-w-xs mx-auto">Try adjusting your search query or add a new account to get started.</p>
              </div>
              <Button onClick={() => setSearchQuery("")} variant="link" className="text-indigo-600 font-bold">Clear all filters</Button>
            </motion.div>
          ) : (
            filteredAccounts.map((acc, idx) => (
              <motion.div
                key={acc._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <DashboardCard noPadding className="group">
                  <div className="p-6 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center text-indigo-600 font-bold text-xl border border-indigo-100 shadow-sm transition-transform group-hover:scale-110">
                          {acc.companyName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {acc.companyName}
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                              {acc.industry || "General"}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">#{acc.accountId}</span>
                          </div>
                        </div>
                      </div>
                      <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4 border-t border-slate-50 pt-5">
                      {acc.contactPerson && (
                        <div className="flex items-center gap-3 text-sm">
                           <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                             <Users className="w-4 h-4" />
                           </div>
                           <span className="font-semibold text-slate-700">{acc.contactPerson}</span>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 gap-3">
                        {acc.email && (
                          <div className="flex items-center gap-3 text-sm text-slate-500 hover:text-indigo-600 transition-colors group/link">
                             <Mail className="w-4 h-4 text-slate-400 group-hover/link:text-indigo-400" />
                             <span className="truncate">{acc.email}</span>
                          </div>
                        )}
                        {acc.phone && (
                          <div className="flex items-center gap-3 text-sm text-slate-500 hover:text-indigo-600 transition-colors group/link">
                             <Phone className="w-4 h-4 text-slate-400 group-hover/link:text-indigo-400" />
                             <span>{acc.phone}</span>
                          </div>
                        )}
                        {acc.address?.city && (
                          <div className="flex items-center gap-3 text-sm text-slate-500">
                             <MapPin className="w-4 h-4 text-slate-400" />
                             <span className="truncate">{acc.address.city}, {acc.address.country}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex border-t border-slate-50">
                    <button className="flex-1 py-4 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-indigo-600 border-r border-slate-50 transition-all flex items-center justify-center gap-2">
                       <Edit2 className="w-3.5 h-3.5" />
                       Edit
                    </button>
                    <button className="flex-1 py-4 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-all flex items-center justify-center gap-2">
                       <ExternalLink className="w-3.5 h-3.5" />
                       View Pipeline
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
        <DialogContent className="sm:max-w-[550px] rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
               <Building2 className="w-32 h-32" />
            </div>
            <DialogTitle className="text-2xl font-bold">Register New Account</DialogTitle>
            <p className="text-indigo-100 mt-1">Fill in the details to create a new client profile.</p>
          </div>

          <form onSubmit={handleCreate} className="p-8 space-y-6 bg-white">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-700 font-bold">Company Name</Label>
                <Input required value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} className="h-12 border-slate-100 rounded-xl focus:ring-indigo-500" placeholder="Acme Corp" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 font-bold">Industry</Label>
                <Input value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} className="h-12 border-slate-100 rounded-xl" placeholder="Technology" />
              </div>
            </div>

            <div className="space-y-2">
               <Label className="text-slate-700 font-bold">Primary Contact Person</Label>
               <Input value={form.contactPerson} onChange={e => setForm({...form, contactPerson: e.target.value})} className="h-12 border-slate-100 rounded-xl" placeholder="Jane Doe" />
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                 <Label className="text-slate-700 font-bold">Email</Label>
                 <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="h-12 border-slate-100 rounded-xl" />
               </div>
               <div className="space-y-2">
                 <Label className="text-slate-700 font-bold">Phone Number</Label>
                 <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="h-12 border-slate-100 rounded-xl" />
               </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-50">
               <Label className="text-slate-900 font-bold flex items-center gap-2">
                 <MapPin className="w-4 h-4 text-indigo-500" />
                 HQ Location
               </Label>
               <div className="grid grid-cols-2 gap-6">
                  <Input value={form.address.city} onChange={e => setForm({...form, address: {...form.address, city: e.target.value}})} placeholder="City" className="h-12 border-slate-100 rounded-xl" />
                  <Input value={form.address.country} onChange={e => setForm({...form, address: {...form.address, country: e.target.value}})} placeholder="Country" className="h-12 border-slate-100 rounded-xl" />
               </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="h-12 px-8 font-bold text-slate-500 rounded-xl hover:bg-slate-50">Cancel</Button>
              <Button type="submit" disabled={saving} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100">
                 {saving ? "Saving..." : "Create Account"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
