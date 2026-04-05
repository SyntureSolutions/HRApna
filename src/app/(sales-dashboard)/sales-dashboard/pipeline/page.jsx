"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "@/context/SessionContext";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import {
  Trophy,
  Target,
  TrendingUp,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Briefcase,
  DollarSign,
  Zap,
  Clock,
  ArrowRight,
  GripVertical
} from "lucide-react";

// Components
import { DashboardCard } from "@/components/sales/DashboardCard";
import { KPICard } from "@/components/sales/KPICard";

const STAGES = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
];

const STAGE_CONFIG = {
  "Prospecting": { color: "border-slate-300", bg: "bg-slate-50", text: "text-slate-600", icon: Search },
  "Qualification": { color: "border-blue-400", bg: "bg-blue-50", text: "text-blue-600", icon: Target },
  "Proposal": { color: "border-amber-400", bg: "bg-amber-50", text: "text-amber-600", icon: Briefcase },
  "Negotiation": { color: "border-purple-400", bg: "bg-purple-50", text: "text-purple-600", icon: Zap },
  "Closed Won": { color: "border-emerald-500", bg: "bg-emerald-50", text: "text-emerald-600", icon: Trophy },
  "Closed Lost": { color: "border-red-400", bg: "bg-red-50", text: "text-red-600", icon: ArrowRight },
};

export default function PipelinePage() {
  const { user } = useSession();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    dealName: "", accountId: "", dealValue: "", probability: 20, stage: "Prospecting", expectedCloseDate: ""
  });

  useEffect(() => {
    fetchPipeline();
    fetchAccounts();
  }, []);

  const fetchPipeline = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sales/pipeline");
      const data = await res.json();
      if (data.success) {
        setOpportunities(data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch pipeline");
    } finally {
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      const res = await fetch("/api/sales/accounts");
      const data = await res.json();
      if (data.success) setAccounts(data.data);
    } catch { }
  };

  const filteredOpps = useMemo(() => {
    return opportunities.filter(opp =>
      opp.dealName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (opp.accountId?.companyName && opp.accountId.companyName.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [opportunities, searchQuery]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const newStage = destination.droppableId;

    // Optimistic UI Update
    const updatedOpps = opportunities.map(opp => {
      if (opp._id === draggableId) {
        return { ...opp, stage: newStage };
      }
      return opp;
    });
    setOpportunities(updatedOpps);

    // Persist to DB
    try {
      const res = await fetch("/api/sales/pipeline", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: draggableId, stage: newStage }),
      });
      const data = await res.json();
      if (!data.success) {
        toast.error(data.error || "Failed to update deal stage");
        fetchPipeline(); // Revert
      }
    } catch (err) {
      toast.error("Network error");
      fetchPipeline();
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/sales/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, dealValue: Number(form.dealValue) }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Opportunity Added");
        setIsCreating(false);
        setForm({ dealName: "", accountId: "", dealValue: "", probability: 20, stage: "Prospecting", expectedCloseDate: "" });
        fetchPipeline();
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Failed to create opportunity");
    } finally {
      setSaving(false);
    }
  };

  const pipelineStats = [
    { title: "Pipeline Value", value: `₹${opportunities.reduce((sum, o) => sum + o.dealValue, 0).toLocaleString()}`, icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50" },
    { title: "Active Deals", value: opportunities.filter(o => o.stage !== "Closed Won" && o.stage !== "Closed Lost").length, icon: Zap, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Win Rate", value: `${Math.round((opportunities.filter(o => o.stage === "Closed Won").length / Math.max(1, opportunities.filter(o => o.stage.startsWith("Closed")).length)) * 100)}%`, icon: Trophy, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  if (loading) return (
    <div className="space-y-8 animate-pulse p-8">
      <div className="h-40 bg-white rounded-3xl border border-slate-100" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100" />)}
      </div>
      <div className="h-[600px] bg-white/50 rounded-3xl border border-slate-100" />
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="flex flex-col h-[calc(100vh-6rem)]"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-8 mx-2">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Sales Pipeline</h1>
          <p className="text-slate-500 text-lg mt-1">Drag Deals across stages to navigate your sales funnel.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input 
              placeholder="Search deals..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 w-full md:w-72 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
          <Button onClick={() => setIsCreating(true)} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-3 text-base font-bold transition-all shadow-lg shadow-indigo-100 rounded-xl shrink-0">
            <Plus className="w-5 h-5" />
            Add Opportunity
          </Button>
        </div>
      </div>

      {/* Kanban Board Container - Flex Fill */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-2 custom-scrollbar min-h-0">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 h-full min-w-max items-start">
            {STAGES.map((stage) => {
              const columnOpps = filteredOpps.filter(o => o.stage === stage);
              const columnTotal = columnOpps.reduce((sum, o) => sum + o.dealValue, 0);

              return (
                <Droppable key={stage} droppableId={stage}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`w-80 flex flex-col h-full bg-slate-200/50 rounded-xl p-3 border-2 transition-colors ${snapshot.isDraggingOver ? 'border-indigo-400 bg-indigo-50/50' : 'border-transparent'}`}
                    >
                      <div className="flex justify-between items-center mb-4 px-1">
                        <h3 className="font-bold text-slate-700">{stage}</h3>
                        <span className="text-xs font-semibold bg-slate-300 text-slate-700 px-2 py-0.5 rounded-full">{columnOpps.length}</span>
                      </div>
                      <div className="text-xs font-medium text-slate-500 mb-3 px-1 border-b border-slate-300 pb-2">
                        Vol: ₹{columnTotal.toLocaleString()}
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                        {columnOpps.map((opp, index) => (
                          <Draggable key={opp._id} draggableId={opp._id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${STAGE_CONFIG[stage].color} ${snapshot.isDragging ? 'shadow-xl ring-2 ring-indigo-500 rotate-2' : 'hover:shadow-md hover:border-indigo-400 transition-all border border-slate-100'}`}
                              >
                                <h4 className="font-extrabold text-slate-800 text-base leading-tight mb-2">{opp.dealName}</h4>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-4">{opp.accountId?.companyName || 'Unknown Account'}</p>

                                <div className="flex justify-between items-end">
                                  <p className="font-bold text-slate-900">₹{opp.dealValue?.toLocaleString()}</p>
                                  <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{opp.probability}% Win</span>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      </div>

      {/* Adding styles for scrollbar */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>

      {/* Modal - Themed to match Dashboard Style */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[550px] rounded-[2rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Briefcase className="w-32 h-32" />
            </div>
            <DialogTitle className="text-2xl font-bold">Deploy New Opportunity</DialogTitle>
            <p className="text-indigo-100 mt-1">Initialize a new deal in the sales funnel.</p>
          </div>

          <form onSubmit={handleCreate} className="p-8 space-y-6 bg-white">
            <div className="space-y-2">
              <Label>Deal Name</Label>
              <Input required value={form.dealName} onChange={e => setForm({ ...form, dealName: e.target.value })} placeholder="Enterprise Software License" />
            </div>

            <div className="space-y-2">
              <Label>Link Client Account</Label>
              <select required className="w-full p-2 border rounded-md" value={form.accountId} onChange={e => setForm({ ...form, accountId: e.target.value })}>
                <option value="" disabled>Select an Account</option>
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.companyName} ({acc.accountId})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Deal Value (₹)</Label>
                <Input type="number" required value={form.dealValue} onChange={e => setForm({ ...form, dealValue: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Probability (%)</Label>
                <Input type="number" required min="0" max="100" value={form.probability} onChange={e => setForm({ ...form, probability: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Expected Close Date</Label>
              <Input
                type="date"
                required
                value={form.expectedCloseDate}
                onChange={e => setForm({ ...form, expectedCloseDate: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-4 mt-8">
              <Button type="button" variant="outline" className="h-11 px-6 font-semibold" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit" disabled={saving} className="h-11 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shadow-indigo-100">
                {saving ? "Deploying..." : "Deploy Deal"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
