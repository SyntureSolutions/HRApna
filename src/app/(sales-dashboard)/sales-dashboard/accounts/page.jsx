"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/context/SessionContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import toast from "react-hot-toast";
import { Building2, MapPin, Phone, Mail } from "lucide-react";

export default function AccountsPage() {
  const { user } = useSession();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Client Accounts</h1>
          <p className="text-slate-500">Manage organizational profiles and client details.</p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-2">
          <Building2 className="w-4 h-4" />
          Add New Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-500">Loading accounts...</div>
        ) : accounts.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-slate-300 rounded-xl p-12 flex flex-col items-center justify-center text-slate-500">
             <Building2 className="w-12 h-12 mb-4 text-slate-400" />
             <p className="font-semibold text-lg text-slate-700">No Target Accounts</p>
             <p className="text-sm">Click "Add New Account" to register an organization.</p>
          </div>
        ) : (
          accounts.map((acc) => (
            <Card key={acc._id} className="bg-white border-slate-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="font-bold text-lg leading-tight text-slate-900 mb-1">{acc.companyName}</h3>
                     <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-sm">{acc.industry || 'General Industry'}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{acc.accountId}</span>
                </div>
                
                <div className="space-y-3 mt-6 text-sm text-slate-600 border-t border-slate-100 pt-4">
                  {acc.contactPerson && (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-400 font-semibold w-16">Contact:</span>
                      <span className="text-slate-800 font-medium">{acc.contactPerson}</span>
                    </div>
                  )}
                  {acc.email && (
                     <div className="flex items-center gap-2">
                       <Mail className="w-4 h-4 text-slate-400" />
                       {acc.email}
                     </div>
                  )}
                  {acc.phone && (
                     <div className="flex items-center gap-2">
                       <Phone className="w-4 h-4 text-slate-400" />
                       {acc.phone}
                     </div>
                  )}
                  {acc.address?.city && (
                     <div className="flex items-center gap-2">
                       <MapPin className="w-4 h-4 text-slate-400" />
                       {acc.address.city}, {acc.address.country}
                     </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Register New Client Account</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input required value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} placeholder="Acme Corp" />
              </div>
              <div className="space-y-2">
                <Label>Industry</Label>
                <Input value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} placeholder="Technology" />
              </div>
            </div>

            <div className="space-y-2">
               <Label>Primary Contact Person</Label>
               <Input value={form.contactPerson} onChange={e => setForm({...form, contactPerson: e.target.value})} placeholder="Jane Doe" />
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

            <div className="pt-4 border-t border-slate-100">
               <Label className="text-slate-500 mb-2 block">HQ Location</Label>
               <div className="grid grid-cols-2 gap-4">
                  <Input value={form.address.city} onChange={e => setForm({...form, address: {...form.address, city: e.target.value}})} placeholder="City" />
                  <Input value={form.address.country} onChange={e => setForm({...form, address: {...form.address, country: e.target.value}})} placeholder="Country" />
               </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit" disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                 {saving ? "Saving..." : "Create Account"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
