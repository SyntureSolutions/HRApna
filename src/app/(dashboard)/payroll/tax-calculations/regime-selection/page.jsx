"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/context/SessionContext";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export default function TaxRegimeSelectionPage() {
  const { user } = useSession();
  const [currentRegime, setCurrentRegime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Set the active financial year (could be fetched dynamically from backend)
  const FINANCIAL_YEAR = "2024-2025"; 

  useEffect(() => {
    if (user?.id) {
      fetch(`/api/tax/regime-selection?employeeId=${user.id}&financialYear=${FINANCIAL_YEAR}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setCurrentRegime(data.data.regimeType);
          } else {
            setCurrentRegime("Old"); // Default
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load regime:", err);
          setLoading(false);
        });
    }
  }, [user]);

  const handleSelectRegime = async (regime) => {
    setSaving(true);
    try {
      const res = await fetch("/api/tax/regime-selection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: user.id,
          financialYear: FINANCIAL_YEAR,
          regimeType: regime,
          selectedBy: user.id,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCurrentRegime(regime);
        toast.success(`Successfully switched to ${regime} Tax Regime`);
      } else {
        toast.error(data.error || "Failed to update regime");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Loading Tax Configuration...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Tax Regime Selection</h1>
        <p className="text-slate-600">Declare your preferred income tax recalculation logic for {FINANCIAL_YEAR}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Old Regime Card */}
        <Card className={`relative overflow-hidden transition-all ${currentRegime === "Old" ? "border-indigo-600 shadow-md ring-1 ring-indigo-600 ring-offset-2" : "border-slate-200"}`}>
          {currentRegime === "Old" && (
            <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              CURRENTLY ACTIVE
            </div>
          )}
          <CardHeader>
            <CardTitle className="text-xl">Old Tax Regime</CardTitle>
            <CardDescription>Beneficial if you have high deductions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <ul className="list-disc pl-5 text-sm text-slate-600 space-y-2">
              <li>Eligible for Section 80C, 80D, 80E deductions</li>
              <li>HRA and LTA exemptions allowed</li>
              <li>Standard deduction of ₹50,000 applies</li>
              <li>Higher tax slab rates compared to New Regime</li>
            </ul>
            <Button 
                onClick={() => handleSelectRegime("Old")} 
                disabled={currentRegime === "Old" || saving}
                className={`w-full ${currentRegime === "Old" ? "bg-slate-100 text-slate-400" : "bg-indigo-600 hover:bg-indigo-700 text-white"}`}
            >
              {saving && currentRegime !== "Old" ? "Saving..." : currentRegime === "Old" ? "Selected" : "Switch to Old Regime"}
            </Button>
          </CardContent>
        </Card>

        {/* New Regime Card */}
        <Card className={`relative overflow-hidden transition-all ${currentRegime === "New" ? "border-indigo-600 shadow-md ring-1 ring-indigo-600 ring-offset-2" : "border-slate-200"}`}>
          {currentRegime === "New" && (
            <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              CURRENTLY ACTIVE
            </div>
          )}
          <CardHeader>
            <CardTitle className="text-xl">New Tax Regime</CardTitle>
            <CardDescription>Default choice, lower slab rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <ul className="list-disc pl-5 text-sm text-slate-600 space-y-2">
              <li>Low tax slab rates</li>
              <li>No major deductions allowed (80C, 80D, HRA discontinued)</li>
              <li>Standard deduction of ₹50,000 applies (new amendment)</li>
              <li>Beneficial for new earners with fewer investments</li>
            </ul>
            <Button 
                onClick={() => handleSelectRegime("New")} 
                disabled={currentRegime === "New" || saving}
                className={`w-full ${currentRegime === "New" ? "bg-slate-100 text-slate-400" : "bg-indigo-600 hover:bg-indigo-700 text-white"}`}
            >
              {saving && currentRegime !== "New" ? "Saving..." : currentRegime === "New" ? "Selected" : "Switch to New Regime"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="bg-amber-50 p-4 border border-amber-200 text-amber-800 rounded-lg text-sm mt-8">
        <strong className="block mb-1">Important Note:</strong>
        Switching your tax regime mid-year will effect your TDS calculations immediately for upcoming payrolls. Previous deductions are not retroactively corrected.
      </div>
    </div>
  );
}
