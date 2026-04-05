"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "@/context/SessionContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import toast from "react-hot-toast";
import { FileText, Plus, Trash2, Download, Search, Filter, Briefcase, IndianRupee, Clock, CheckCircle2, MoreVertical, TrendingUp, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardCard } from "@/components/sales/DashboardCard";
import { KPICard } from "@/components/sales/KPICard";
import { generateQuotationPDF } from "@/lib/utils/pdfGenerator";
import axios from "axios";

export default function QuotesPage() {
  const { user } = useSession();
  const [quotes, setQuotes] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    opportunityId: "", accountId: "", status: "Draft"
  });
  
  const [items, setItems] = useState([
    { description: "", price: 0, quantity: 1, discount: 0, total: 0 }
  ]);

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      try {
        const [quoteRes, oppRes, accRes] = await Promise.all([
          axios.get("/api/sales/quotes"),
          axios.get("/api/sales/pipeline"),
          axios.get("/api/sales/accounts")
        ]);
        
        if (quoteRes.data.success) setQuotes(quoteRes.data.data);
        if (oppRes.data.success) setOpportunities(oppRes.data.data);
        if (accRes.data.success) setAccounts(accRes.data.data);
      } catch (err) {
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, []);

  const handleAddItem = () => {
    setItems([...items, { description: "", price: 0, quantity: 1, discount: 0, total: 0 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    
    // Auto-calculate line total
    const price = Number(newItems[index].price || 0);
    const qty = Number(newItems[index].quantity || 1);
    const discount = Number(newItems[index].discount || 0);
    newItems[index].total = (price * qty) - discount;
    
    setItems(newItems);
  };

  const calculateGrandTotal = () => {
    return items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  };

  const filteredQuotes = useMemo(() => {
    return quotes.filter(q => 
      q.quoteId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.accountId?.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.opportunityId?.dealName?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [quotes, searchQuery]);

  const stats = useMemo(() => [
    { 
      title: "Total Quote Value", 
      value: `₹${quotes.reduce((sum, q) => sum + q.quoteValue, 0).toLocaleString()}`, 
      icon: IndianRupee, 
      color: "text-indigo-600", 
      bg: "bg-indigo-50" 
    },
    { 
      title: "Active Proposals", 
      value: quotes.filter(q => q.status === "Approved").length, 
      icon: CheckCircle2, 
      color: "text-emerald-600", 
      bg: "bg-emerald-50" 
    },
    { 
      title: "Pending Quotes", 
      value: quotes.filter(q => q.status === "Draft").length, 
      icon: Clock, 
      color: "text-amber-600", 
      bg: "bg-amber-50" 
    }
  ], [quotes]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const quoteValue = calculateGrandTotal();
    if (quoteValue <= 0) {
      toast.error("Quotation value must be greater than zero.");
      setSaving(false);
      return;
    }

    try {
      const res = await axios.post("/api/sales/quotes", { 
        ...form, 
        items,
        quoteValue 
      });
      if (res.data.success) {
        toast.success("Quotation generated successfully!");
        setIsCreating(false);
        setForm({ opportunityId: "", accountId: "", status: "Draft" });
        setItems([{ description: "", price: 0, quantity: 1, discount: 0, total: 0 }]);
        // Reload quotes
        const updated = await axios.get("/api/sales/quotes");
        if (updated.data.success) setQuotes(updated.data.data);
      }
    } catch (error) {
       toast.error(error.response?.data?.error || "Failed to create quote");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = (quote) => {
    toast.promise(
      new Promise((resolve) => {
        generateQuotationPDF(quote);
        setTimeout(resolve, 1000);
      }),
      {
        loading: 'Preparing professional PDF...',
        success: 'PDF Downloaded!',
        error: 'Failed to generate PDF',
      }
    );
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
           <FileText className="w-64 h-64 text-indigo-600 rotate-12" />
        </div>
        
        <div className="space-y-2 relative z-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Quotation <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Center</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl">
            Generate and manage professional pricing proposals for your active deals.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
           <Button 
             onClick={() => setIsCreating(true)} 
             className="px-6 py-7 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-2xl hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95 text-base"
           >
              <Plus className="w-5 h-5 mr-2" />
              Create Quote
           </Button>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-shrink-0">
        {stats.map((stat, idx) => (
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
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/50 p-3 rounded-2xl border border-slate-100 shadow-sm backdrop-blur-sm flex-shrink-0">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <Input 
            placeholder="Search by ID or Client..." 
            className="pl-12 h-12 bg-white border-slate-100 rounded-xl focus-visible:ring-indigo-500 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" className="text-slate-500 font-bold hover:text-indigo-600 rounded-xl">
              <Filter className="w-4 h-4 mr-2" />
              Filter Proposals
           </Button>
           <div className="h-8 w-px bg-slate-200 mx-2" />
           <p className="text-sm font-bold text-slate-400">Total: {filteredQuotes.length}</p>
        </div>
      </div>

      {/* Quotes List - Premium Table/Grid View */}
      <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar pb-10">
        <div className="grid grid-cols-1 gap-4">
           {loading ? (
             Array(5).fill(0).map((_, i) => (
               <div key={i} className="h-24 bg-white/50 animate-pulse rounded-2xl border border-slate-100" />
             ))
           ) : filteredQuotes.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                <div className="p-6 bg-slate-50 rounded-full mb-4">
                  <FileText className="w-12 h-12 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No Quotations Found</h3>
                <p className="text-slate-500">Start by creating your first professional proposal.</p>
             </div>
           ) : (
             <AnimatePresence mode="popLayout">
               {filteredQuotes.map((quote, idx) => (
                 <motion.div
                   key={quote._id}
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.05 }}
                 >
                   <DashboardCard className="group">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                           <div className={`p-4 rounded-2xl ${quote.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                              <FileText className="w-6 h-6" />
                           </div>
                           <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">#{quote.quoteId}</span>
                                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  quote.status === 'Approved' ? 'bg-emerald-100/50 text-emerald-700' : 'bg-amber-100/50 text-amber-700'
                                }`}>
                                   <div className={`w-1 h-1 rounded-full ${quote.status === 'Approved' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                   {quote.status}
                                </div>
                              </div>
                              <h3 className="text-lg font-bold text-slate-900 leading-none">{quote.accountId?.companyName || "N/A"}</h3>
                              <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                 <div className="flex items-center gap-1.5">
                                    <Briefcase className="w-3.5 h-3.5" />
                                    {quote.opportunityId?.dealName || "No Deal Reference"}
                                 </div>
                                 <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {new Date(quote.createdAt).toLocaleDateString()}
                                 </div>
                              </div>
                           </div>
                        </div>

                        <div className="flex flex-col items-end gap-3 text-right">
                           <div className="space-y-0.5">
                              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Quote Value</span>
                              <p className="text-2xl font-black text-slate-900 tracking-tight">₹{quote.quoteValue.toLocaleString()}</p>
                           </div>
                           <div className="flex items-center gap-2">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 font-bold gap-2 group/pdf"
                                onClick={() => handleDownloadPDF(quote)}
                              >
                                <Download className="w-4 h-4 transition-transform group-hover/pdf:-translate-y-0.5" />
                                Download PDF
                              </Button>
                              <Button variant="ghost" size="icon" className="rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50">
                                <MoreVertical className="w-5 h-5" />
                              </Button>
                           </div>
                        </div>
                      </div>
                   </DashboardCard>
                 </motion.div>
               ))}
             </AnimatePresence>
           )}
        </div>
      </div>

      {/* Quote Builder Modal - Premium Styling */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[750px] max-h-[90vh] overflow-y-auto rounded-3xl p-0 border-none shadow-2xl">
          <div className="bg-gradient-to-br from-indigo-700 to-blue-800 p-8 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
                <Plus className="w-48 h-48 rotate-45" />
             </div>
             <DialogHeader className="relative z-10">
               <DialogTitle className="text-3xl font-black tracking-tight">Professional Quote Builder</DialogTitle>
               <p className="text-indigo-100 opacity-80 mt-1">Configure your proposal details and items.</p>
             </DialogHeader>
          </div>
          
          <form onSubmit={handleCreate} className="p-8 space-y-8 bg-white">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Client Account</Label>
                <select 
                  required 
                  className="w-full h-12 px-4 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-slate-900"
                  value={form.accountId} 
                  onChange={e => setForm({...form, accountId: e.target.value})}
                >
                   <option value="" disabled>Select Client Account</option>
                   {accounts.map(acc => <option key={acc._id} value={acc._id}>{acc.companyName}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Deal Reference</Label>
                <select 
                  required 
                  className="w-full h-12 px-4 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-slate-900"
                  value={form.opportunityId} 
                  onChange={e => setForm({...form, opportunityId: e.target.value})}
                >
                   <option value="" disabled>Select Associated Deal</option>
                   {opportunities.map(opp => <option key={opp._id} value={opp._id}>{opp.dealName}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-4">
               <div className="flex justify-between items-center bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                 <div className="flex items-center gap-2">
                   <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                     <TrendingUp className="w-4 h-4" />
                   </div>
                   <h3 className="font-black text-slate-900 tracking-tight">Service / Product Items</h3>
                 </div>
                 <Button type="button" variant="outline" size="sm" onClick={handleAddItem} className="h-10 px-4 bg-white border-slate-200 text-slate-600 font-bold rounded-xl gap-2 hover:bg-slate-50">
                   <Plus className="w-4 h-4" /> Add Line Item
                 </Button>
               </div>
               
               <div className="space-y-4">
                  {items.map((item, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="group relative"
                    >
                      <Card className="rounded-2xl border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                        <CardContent className="p-5">
                          <div className="grid grid-cols-12 gap-5 items-end">
                            <div className="col-span-12 lg:col-span-12 mb-2 lg:mb-0">
                               <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Description</Label>
                               <Input 
                                 required 
                                 value={item.description} 
                                 onChange={e => handleItemChange(idx, 'description', e.target.value)} 
                                 className="h-11 bg-slate-50 border-slate-100 rounded-xl focus:ring-indigo-500" 
                                 placeholder="Enter service or product name..."
                               />
                            </div>
                            <div className="col-span-4 lg:col-span-3">
                               <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Price (₹)</Label>
                               <Input 
                                 type="number" 
                                 required 
                                 value={item.price} 
                                 onChange={e => handleItemChange(idx, 'price', e.target.value)}
                                 className="h-11 bg-slate-50 border-slate-100 rounded-xl focus:ring-indigo-500"
                               />
                            </div>
                            <div className="col-span-3 lg:col-span-2">
                               <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Qty</Label>
                               <Input 
                                 type="number" 
                                 required 
                                 min="1" 
                                 value={item.quantity} 
                                 onChange={e => handleItemChange(idx, 'quantity', e.target.value)}
                                 className="h-11 bg-slate-50 border-slate-100 rounded-xl focus:ring-indigo-500"
                               />
                            </div>
                            <div className="col-span-4 lg:col-span-3">
                               <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Discount (₹)</Label>
                               <Input 
                                 type="number" 
                                 value={item.discount} 
                                 onChange={e => handleItemChange(idx, 'discount', e.target.value)}
                                 className="h-11 bg-slate-50 border-slate-100 rounded-xl focus:ring-indigo-500"
                               />
                            </div>
                            <div className="col-span-8 lg:col-span-3 flex items-center justify-between lg:justify-end gap-5">
                               <div className="text-right">
                                  <Label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block mb-1">Item Total</Label>
                                  <span className="font-black text-lg text-slate-900">₹{item.total.toLocaleString()}</span>
                               </div>
                               <Button 
                                 type="button" 
                                 variant="ghost" 
                                 size="icon" 
                                 onClick={() => handleRemoveItem(idx)} 
                                 className="h-11 w-11 text-red-100 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                               >
                                 <Trash2 className="w-5 h-5" />
                               </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
               </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-slate-100 gap-6">
               <div className="bg-indigo-50/50 px-8 py-5 rounded-3xl border border-indigo-100/50 text-center md:text-left w-full md:w-auto">
                  <span className="text-indigo-400 uppercase tracking-[0.2em] text-[10px] font-black mb-1 block">Quote Grand Total</span>
                  <p className="text-4xl font-black text-indigo-900 tracking-tighter">₹{calculateGrandTotal().toLocaleString()}</p>
               </div>
               <div className="flex gap-4 w-full md:w-auto">
                 <Button type="button" variant="outline" onClick={() => setIsCreating(false)} className="flex-1 md:flex-none h-14 px-8 border-slate-200 text-slate-500 font-bold rounded-2xl hover:bg-slate-50">
                    Cancel
                 </Button>
                 <Button type="submit" disabled={saving} className="flex-1 md:flex-none h-14 px-10 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-black rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-95">
                    {saving ? "Generating..." : "Generate Proposed Quote"}
                 </Button>
               </div>
            </div>
            
          </form>
        </DialogContent>
      </Dialog>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
