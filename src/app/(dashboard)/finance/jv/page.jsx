"use client";

import React, { useState } from "react";
import { useSession } from "@/context/SessionContext";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { FileText, Save, Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function JournalVouchersPage() {
  const { user } = useSession();
  const [loading, setLoading] = useState(false);
  const [lastJv, setLastJv] = useState(null);
  const [history, setHistory] = useState([]);
  const [fetchingHistory, setFetchingHistory] = useState(true);

  // View Entries Dialog State
  const [selectedJv, setSelectedJv] = useState(null);
  const [jvEntries, setJvEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  // Check Granular Write Permission
  const canWrite = user?.role === 'admin' || user?.modulePermissions?.some(p => p.moduleName === 'finance' && p.write);

  const fetchHistory = () => {
    setFetchingHistory(true);
    fetch("/api/finance/jv/generate")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setHistory(data.data);
        }
        setFetchingHistory(false);
      })
      .catch((err) => {
        console.error("Failed to fetch JV history:", err);
        setFetchingHistory(false);
      });
  };

  React.useEffect(() => {
    fetchHistory();
  }, []);

  const handleExportCSV = (jv) => {
    if (!jv) return;
    
    // We only have the JV header data easily available right here. 
    // Ideally we export entries, but let's export the overall run details from the lastJv or selected item for now
    const csvContent = "data:text/csv;charset=utf-8," 
      + "JV Number,Period,Status,Generated On\n"
      + `${jv.jvNumber},${jv.month}/${jv.year},${jv.status},${new Date(jv.createdAt).toLocaleDateString()}`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${jv.jvNumber}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewEntries = async (jvId) => {
    setLoadingEntries(true);
    try {
      // Use the GET endpoint we previously made with ?id= to fetch entries
      const res = await fetch(`/api/finance/jv/generate?id=${jvId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setSelectedJv(data.data);
        setJvEntries(data.data.entries || []);
      } else {
        toast.error("Could not load entries");
      }
    } catch (err) {
      toast.error("Failed to fetch JV entries");
    } finally {
      setLoadingEntries(false);
    }
  };

  const handleGenerateJV = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/finance/jv/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payrollCycleId: "67a3f01bb43a6d1234567890", // Example Cycle ID
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
          generatedBy: user.id
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Journal Voucher Generated Successfully!");
        setLastJv(data.data);
        fetchHistory(); // Refresh the table
      } else {
        toast.error(data.error || "Failed to generate JV");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Journal Vouchers</h1>
          <p className="text-slate-600">Generate accounting integration entries for finalized payrolls.</p>
        </div>
        {canWrite && (
          <Button 
            onClick={handleGenerateJV} 
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {loading ? "Generating..." : "Generate Monthly JV"}
            {!loading && <FileText className="w-4 h-4 ml-2" />}
          </Button>
        )}
      </div>

      {lastJv ? (
        <Card className="bg-white border-emerald-200 mt-8 shadow-sm">
          <CardHeader className="bg-emerald-50 rounded-t-lg border-b border-emerald-100">
            <CardTitle className="text-emerald-800 flex items-center">
              <Save className="w-5 h-5 mr-2" />
              JV Successfully Generated: {lastJv.jvNumber}
            </CardTitle>
            <CardDescription className="text-emerald-600">
              Period: {lastJv.month}/{lastJv.year}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-slate-600">
              The automated entries spanning Salary Expense, Bank Payable, PF Payable, and PT Payable have been balanced and saved to the database.
            </p>
            <div className="mt-4 flex gap-4">
               <Button variant="outline" className="border-indigo-200 text-indigo-700" onClick={() => handleExportCSV(lastJv)}>
                  <Download className="w-4 h-4 mr-2" />
                  Export to CSV
               </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 p-12 text-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50">
           <FileText className="w-12 h-12 mx-auto text-slate-400 mb-4" />
           <h3 className="text-lg font-medium text-slate-700">No recent JVs generated</h3>
           <p className="text-slate-500 mt-2 max-w-sm mx-auto">
             Click the "Generate Monthly JV" button above to aggregate this month's payroll results into accounting ledgers.
           </p>
        </div>
      )}

      {/* Historical JVs Table */}
      <h2 className="text-xl font-semibold mt-12 mb-4 text-slate-800">Journal Voucher History</h2>
      <div className="bg-white border rounded-lg shadow-sm overflow-hidden mb-12">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b">
              <th className="p-4 font-semibold text-slate-600">JV Number</th>
              <th className="p-4 font-semibold text-slate-600">Period</th>
              <th className="p-4 font-semibold text-slate-600">Generated On</th>
              <th className="p-4 font-semibold text-slate-600">Status</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {fetchingHistory ? (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading history...</td></tr>
            ) : history.length > 0 ? (
              history.map((jv) => (
                <tr key={jv._id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-800">{jv.jvNumber}</td>
                  <td className="p-4 text-slate-600">{jv.month}/{jv.year}</td>
                  <td className="p-4 text-slate-600">{new Date(jv.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded-full">
                      {jv.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                      onClick={() => handleViewEntries(jv._id)}
                      disabled={loadingEntries}
                    >
                      {loadingEntries ? "Loading..." : "View Entries"}
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={5} className="p-8 text-center text-slate-500">No Journal Vouchers have been generated yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View Entries Modal */}
      <Dialog open={!!selectedJv} onOpenChange={(open) => !open && setSelectedJv(null)}>
        <DialogContent className="sm:max-w-[650px] bg-white">
          <DialogHeader>
            <DialogTitle>Journal Voucher Details: {selectedJv?.jvNumber}</DialogTitle>
            <DialogDescription>Accounting Entries for Period {selectedJv?.month}/{selectedJv?.year}</DialogDescription>
          </DialogHeader>
          
          <div className="mt-4 border rounded-lg bg-slate-50 overflow-hidden">
             <table className="w-full text-left text-sm border-collapse">
               <thead>
                 <tr className="bg-slate-100 border-b border-slate-200">
                   <th className="px-4 py-3 font-semibold text-slate-700">Account Name</th>
                   <th className="px-4 py-3 font-semibold text-slate-700 text-right">Debit (₹)</th>
                   <th className="px-4 py-3 font-semibold text-slate-700 text-right">Credit (₹)</th>
                 </tr>
               </thead>
               <tbody>
                 {jvEntries.length > 0 ? jvEntries.map(entry => (
                   <tr key={entry._id} className="border-b border-slate-100 last:border-0 bg-white">
                     <td className="px-4 py-3 text-slate-800">{entry.accountName}</td>
                     <td className="px-4 py-3 text-right text-slate-600">{entry.debitAmount > 0 ? entry.debitAmount.toFixed(2) : '-'}</td>
                     <td className="px-4 py-3 text-right text-slate-600">{entry.creditAmount > 0 ? entry.creditAmount.toFixed(2) : '-'}</td>
                   </tr>
                 )) : (
                   <tr>
                     <td colSpan={3} className="px-4 py-8 text-center text-slate-500">No Double-entry bookkeeping lines found.</td>
                   </tr>
                 )}
               </tbody>
               <tfoot className="bg-slate-100 border-t border-slate-200 font-semibold text-slate-800">
                 <tr>
                   <td className="px-4 py-3">Totals</td>
                   <td className="px-4 py-3 text-right">
                     {jvEntries.reduce((sum, e) => sum + e.debitAmount, 0).toFixed(2)}
                   </td>
                   <td className="px-4 py-3 text-right">
                     {jvEntries.reduce((sum, e) => sum + e.creditAmount, 0).toFixed(2)}
                   </td>
                 </tr>
               </tfoot>
             </table>
          </div>
          <div className="mt-4 flex justify-end gap-3">
             <Button variant="outline" onClick={() => setSelectedJv(null)}>Close</Button>
             <Button 
                className="bg-indigo-600 text-white hover:bg-indigo-700" 
                onClick={() => handleExportCSV(selectedJv)}
             >
               <Download className="w-4 h-4 mr-2"/>
               Export Summary
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
