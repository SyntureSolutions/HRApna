"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import { Calendar, Building, Send, Clock, AlertCircle, Loader2 } from "lucide-react";
import { useSession } from "@/context/SessionContext";

export default function FieldVisitRequestForm() {
  const { user } = useSession();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [requests, setRequests] = useState([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);

  const fetchRequests = useCallback(async () => {
    if (!user?.employeeId && !user?.id) return;
    setIsLoadingRequests(true);
    try {
      const response = await fetch(`/api/payroll/field-visits?employeeId=${user?.employeeId || user?.id}`);
      const data = await response.json();
      if (response.ok) {
        setRequests(data.fieldVisitRequests || []);
      }
    } catch (error) {
      console.error("Failed to fetch Field Visit requests", error);
    } finally {
      setIsLoadingRequests(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || !reason) {
      toast.error("Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/payroll/field-visits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          employeeId: user?.employeeId || user?.id,
          date,
          reason,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Field Visit request submitted successfully!");
        setDate("");
        setReason("");
        fetchRequests();
      } else {
        toast.error(data.error || "Failed to submit request.");
      }
    } catch (error) {
      toast.error("An error occurred while submitting.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto mt-6">
      {/* Left Column: Form */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 h-fit">
        <div className="mb-8 border-b border-slate-100 pb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Building className="w-6 h-6 text-indigo-500" />
            Field Visit (On-Duty) Request
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Submit a request to work remotely. Your HR or Manager will review this.
          </p>
        </div>
        <div className="hidden sm:flex items-center justify-center p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
          <Clock className="w-8 h-8" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              required
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Reason for Field Visit
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Please briefly explain why you need to Field Visit (On-Duty)..."
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
            required
          />
        </div>

        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 leading-relaxed">
            Note: Your attendance for this day will be marked automatically upon approval. 
            You must continue to mark your regular attendance until the request is approved.
          </p>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200"
          >
            {isSubmitting ? (
              <>Processing...</>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Request
              </>
            )}
          </button>
        </div>
      </form>
      </div>

      {/* Right Column: History */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 h-fit">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-500" />
          My Field Visit Requests
        </h3>

        {isLoadingRequests ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-sm text-slate-500">You haven't submitted any Field Visit requests yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div key={req._id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-semibold text-slate-900">
                      {new Date(req.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      req.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      req.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                      'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-2">{req.reason}</p>
                  
                  {req.status === 'Rejected' && req.rejectionReason && (
                    <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-100">
                      <span className="font-semibold">Reason for rejection:</span> {req.rejectionReason}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
