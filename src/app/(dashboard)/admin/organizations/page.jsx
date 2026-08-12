"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/context/SessionContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Building2, Mail, Phone, Users, Clock } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function OrganizationVerificationPage() {
  const { user } = useSession();
  const { t } = useLanguage();
  
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending"); // 'pending', 'active'
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    if (user?.role === "super_admin") {
      fetchOrganizations();
    }
  }, [user]);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/organizations");
      if (!res.ok) throw new Error("Failed to fetch organizations");
      const data = await res.json();
      setOrganizations(data.organizations || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load organizations");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (orgId, action) => {
    if (!confirm(`Are you sure you want to ${action} this organization?`)) return;
    
    try {
      setProcessing(orgId);
      const res = await fetch(`/api/admin/organizations/${orgId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }) // 'approve' or 'reject'
      });
      
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || `Organization ${action}d successfully`);
        fetchOrganizations();
      } else {
        toast.error(data.error || `Failed to ${action} organization`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Network error");
    } finally {
      setProcessing(null);
    }
  };

  if (user?.role !== "super_admin") {
    return <div className="p-8 text-center text-red-500 font-bold">Unauthorized. Super Admin access required.</div>;
  }

  const filteredOrgs = organizations.filter(org => 
    activeTab === "pending" ? org.status === "PENDING_APPROVAL" : org.status === "ACTIVE"
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Organization Verification</h1>
          <p className="text-sm text-slate-500 mt-1">Review and approve newly registered organizations.</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button 
          onClick={() => setActiveTab("pending")}
          className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${activeTab === "pending" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          Pending Verification
          <span className="ml-2 bg-orange-100 text-orange-600 py-0.5 px-2 rounded-full text-xs">
            {organizations.filter(o => o.status === "PENDING_APPROVAL").length}
          </span>
        </button>
        <button 
          onClick={() => setActiveTab("active")}
          className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${activeTab === "active" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          Active Organizations
        </button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : filteredOrgs.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <Building2 className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p>No {activeTab} organizations found.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredOrgs.map((org) => (
                <div key={org._id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                    <div className="space-y-3 flex-1">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900">{org.companyName}</h3>
                        </div>
                        <div className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                          <Clock className="w-3.5 h-3.5" /> Registered: {new Date(org.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="w-4 h-4 text-slate-400" />
                          <span>{org.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Phone className="w-4 h-4 text-slate-400" />
                          <span>{org.mobile || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span>{org.companySize || "N/A"} Employees</span>
                        </div>
                      </div>
                      
                      {org.website && (
                         <div className="text-sm text-indigo-600">
                           <a href={org.website.startsWith('http') ? org.website : `https://${org.website}`} target="_blank" rel="noreferrer" className="hover:underline">
                             {org.website}
                           </a>
                         </div>
                      )}
                    </div>

                    {activeTab === "pending" && (
                      <div className="flex gap-3 shrink-0 mt-4 md:mt-0">
                        <Button 
                          variant="outline" 
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => handleVerify(org._id, "reject")}
                          disabled={processing === org._id}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                        <Button 
                          className="bg-indigo-600 hover:bg-indigo-700 text-white"
                          onClick={() => handleVerify(org._id, "approve")}
                          disabled={processing === org._id}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          {processing === org._id ? "Processing..." : "Approve Org"}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
