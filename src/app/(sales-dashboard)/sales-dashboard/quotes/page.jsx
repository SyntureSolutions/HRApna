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
    fetchQuotes();
    fetchSupportData();
  }, []);

  const fetchQuotes = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sales/quotes");
      const data = await res.json();
      if (data.success) {
        setQuotes(data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch quotations");
    } finally {
      setLoading(false);
    }
  };

  const fetchSupportData = async () => {
    try {
      const oppRes = await fetch("/api/sales/pipeline");
      const oppData = await oppRes.json();
      if (oppData.success) {
        setOpportunities(oppData.data);

        // Extract unique accounts from opportunities or fetch accounts directly.
        // For simplicity hitting the accounts api
        const accRes = await fetch("/api/sales/accounts");
        const accData = await accRes.json();
        if (accData.success) setAccounts(accData.data);
      }
    } catch { }
  };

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
      const res = await fetch("/api/sales/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items,
          quoteValue
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Quotation generated successfully!");
        setIsCreating(false);
        setForm({ opportunityId: "", accountId: "", status: "Draft" });
        setItems([{ description: "", price: 0, quantity: 1, discount: 0, total: 0 }]);
        fetchQuotes();
      } else {
        toast.error(data.error);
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
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Quotations</h1>
          <p className="text-slate-500 text-lg mt-1">Generate pricing proposals and contracts for active Deals.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              placeholder="Search quotes..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 w-full md:w-72 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
          <Button onClick={() => setIsCreating(true)} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-3 text-base font-bold transition-all shadow-lg shadow-indigo-100 rounded-xl shrink-0">
            <FileText className="w-5 h-5" />
            Create Quote
          </Button>
        </div>
      </div>

      <div className="bg-white border text-sm border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Quote ID</th>
              <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Account / Client</th>
              <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Deal Reference</th>
              <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Total Value</th>
              <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Status</th>
              <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="p-8 text-center text-slate-500">Loading Quotes...</td></tr>
            ) : filteredQuotes.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <FileText className="w-10 h-10 text-slate-300" />
                    <p>No matching quotations found.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredQuotes.map((quote) => (
                <tr key={quote._id} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-5 font-mono font-bold text-slate-900">{quote.quoteId}</td>
                  <td className="px-6 py-5 font-medium text-slate-700">{quote.accountId?.companyName || "Unknown Account"}</td>
                  <td className="px-6 py-5 text-slate-600">{quote.opportunityId?.dealName || "Unlinked Deal"}</td>
                  <td className="px-6 py-5 font-extrabold text-slate-900">₹{quote.quoteValue.toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${quote.status === 'Draft' ? 'bg-slate-100 text-slate-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <Button variant="outline" size="sm" className="h-9 px-4 gap-2 font-bold text-xs" onClick={() => toast.success("PDF Download Initiated")}>
                      <Download className="w-3.5 h-3.5" /> PDF
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Quote Builder Modal - Premium Styling */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quote Builder</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-6 mt-4">

            {/* Header Data */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Client Account</Label>
                <select required className="w-full p-2 border rounded-md" value={form.accountId} onChange={e => setForm({ ...form, accountId: e.target.value })}>
                  <option value="" disabled>Select Account</option>
                  {accounts.map(acc => <option key={acc._id} value={acc._id}>{acc.companyName}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Opportunity Link</Label>
                <select required className="w-full p-2 border rounded-md" value={form.opportunityId} onChange={e => setForm({ ...form, opportunityId: e.target.value })}>
                  <option value="" disabled>Select Associated Deal</option>
                  {opportunities.map(opp => <option key={opp._id} value={opp._id}>{opp.dealName}</option>)}
                </select>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-base font-semibold">Line Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={handleAddItem} className="h-8 gap-1">
                  <Plus className="w-4 h-4" /> Add Item
                </Button>
              </div>

              <div className="space-y-3">
                {items.map((item, idx) => (
                  <Card key={idx} className="bg-slate-50 border-slate-200">
                    <CardContent className="p-3">
                      <div className="grid grid-cols-12 gap-3 items-end">
                        <div className="col-span-12 md:col-span-4 space-y-1">
                          <Label className="text-xs">Description</Label>
                          <Input required value={item.description} onChange={e => handleItemChange(idx, 'description', e.target.value)} placeholder="Product / Service" />
                        </div>
                        <div className="col-span-4 md:col-span-2 space-y-1">
                          <Label className="text-xs">Price (₹)</Label>
                          <Input type="number" required value={item.price} onChange={e => handleItemChange(idx, 'price', e.target.value)} />
                        </div>
                        <div className="col-span-4 md:col-span-2 space-y-1">
                          <Label className="text-xs">Qty</Label>
                          <Input type="number" required min="1" value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', e.target.value)} />
                        </div>
                        <div className="col-span-4 md:col-span-2 space-y-1">
                          <Label className="text-xs">Discount (₹)</Label>
                          <Input type="number" value={item.discount} onChange={e => handleItemChange(idx, 'discount', e.target.value)} />
                        </div>
                        <div className="col-span-10 md:col-span-1 space-y-1 text-right">
                          <Label className="text-xs block">Total</Label>
                          <span className="font-semibold text-sm">₹{item.total.toLocaleString()}</span>
                        </div>
                        <div className="col-span-2 md:col-span-1 flex justify-end">
                          <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-8 border-t border-slate-200">
              <div>
                <span className="text-slate-400 uppercase tracking-[0.2em] text-[10px] font-bold">Grand Total</span>
                <p className="text-4xl font-black text-slate-900">₹{calculateGrandTotal().toLocaleString()}</p>
              </div>
              <div className="flex gap-4">
                <Button type="button" variant="outline" className="h-12 px-8 font-bold text-base" onClick={() => setIsCreating(false)}>Cancel</Button>
                <Button type="submit" disabled={saving} className="h-12 px-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-lg shadow-indigo-100">
                  {saving ? "Generating..." : "Generate Quote"}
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
    </motion.div>
  );
}
