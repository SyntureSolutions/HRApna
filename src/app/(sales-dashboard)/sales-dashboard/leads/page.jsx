"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/context/SessionContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import toast from "react-hot-toast";
import { UserPlus, Briefcase, Phone, Mail } from "lucide-react";

export default function LeadsPage() {
  const { user } = useSession();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Leads Directory</h1>
          <p className="text-slate-500">Capture and qualify incoming target prospects.</p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-2">
          <UserPlus className="w-4 h-4" />
          Add New Lead
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-500">Loading leads...</div>
        ) : leads.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-slate-500">
             <UserPlus className="w-12 h-12 mb-4 text-slate-400" />
             <p className="font-semibold text-lg text-slate-700">No Leads Yet</p>
             <p className="text-sm">Click "Add New Lead" to start building your pipeline.</p>
          </div>
        ) : (
          leads.map((lead) => (
            <Card key={lead._id} className="bg-white border-slate-200 hover:border-indigo-300 transition-colors shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="font-bold text-lg text-slate-900">{lead.name}</h3>
                     <p className="text-xs font-semibold text-indigo-600 bg-indigo-50 inline-block px-2 py-1 rounded mt-1">{lead.status}</p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">{lead.leadId}</span>
                </div>
                
                <div className="space-y-2 text-sm text-slate-600">
                  {lead.company && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400" />
                      {lead.company}
                    </div>
                  )}
                  {lead.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      {lead.email}
                    </div>
                  )}
                  {lead.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {lead.phone}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Score: {lead.leadScore}</span>
                  <span className="text-slate-500">Source: {lead.source}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Lead Name</Label>
              <Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Jane Doe" />
            </div>
            <div className="space-y-2">
              <Label>Company</Label>
              <Input value={form.company} onChange={e => setForm({...form, company: e.target.value})} placeholder="Acme Corp" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label>Email</Label>
                 <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
               </div>
               <div className="space-y-2">
                 <Label>Phone</Label>
                 <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
               </div>
            </div>
            <div className="space-y-2">
               <Label>Lead Source</Label>
               <select className="w-full p-2 border rounded-md" value={form.source} onChange={e => setForm({...form, source: e.target.value})}>
                 <option>Website</option>
                 <option>Referral</option>
                 <option>Cold Call</option>
                 <option>Social Media</option>
                 <option>Other</option>
               </select>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit" disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                 {saving ? "Saving..." : "Create Lead"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
