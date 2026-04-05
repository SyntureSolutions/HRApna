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
    dealName: "", accountId: "", dealValue: "", probability: 20, stage: "Prospecting"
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
    } catch {}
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
         fetchPipeline();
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
        setForm({ dealName: "", accountId: "", dealValue: "", probability: 20, stage: "Prospecting" });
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
      className="flex flex-col h-full space-y-4"
    >
      {/* Premium Header - More Compact */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
           <TrendingUp className="w-48 h-48 text-indigo-600 rotate-12" />
        </div>
        
        <div className="space-y-1 relative z-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Sales <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Pipeline</span>
          </h1>
          <p className="text-slate-500 text-sm max-w-2xl">
            Navigate deals through the funnel with a dynamic Kanban interface.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
           <Button 
             onClick={() => setIsCreating(true)} 
             className="px-5 py-6 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-2xl hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95 text-sm"
           >
              <Plus className="w-4 h-4 mr-2" />
              Add Opportunity
           </Button>
        </div>
      </div>

      {/* Stats Quick View - More Compact */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-shrink-0">
        {pipelineStats.map((stat, idx) => (
          <KPICard 
            key={idx}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            colorClass={stat.color}
            bgClass={stat.bg}
            compact
          />
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/50 p-2 rounded-2xl border border-slate-100 shadow-sm backdrop-blur-sm flex-shrink-0">
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <Input 
            placeholder="Search deals..." 
            className="pl-10 h-10 bg-white border-slate-100 rounded-xl focus-visible:ring-indigo-500 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto px-4">
          <Button variant="ghost" size="sm" className="text-slate-500 font-bold hover:text-indigo-600">
             <Filter className="w-4 h-4 mr-2" />
             Filters
          </Button>
          <div className="h-6 w-px bg-slate-200 mx-1" />
          <p className="text-[11px] text-slate-500 font-medium">
            Forecast: <span className="text-slate-900 font-bold">₹{opportunities.filter(o => !o.stage.startsWith("Closed")).reduce((sum, o) => sum + (o.dealValue * (o.probability / 100)), 0).toLocaleString()}</span>
          </p>
        </div>
      </div>

      {/* Kanban Board Container - Flex Fill */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-2 custom-scrollbar min-h-0">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 h-full min-w-max items-start">
            {STAGES.map((stage) => {
               const columnOpps = filteredOpps.filter(o => o.stage === stage);
               const columnTotal = columnOpps.reduce((sum, o) => sum + o.dealValue, 0);
               const config = STAGE_CONFIG[stage];

               return (
                 <Droppable key={stage} droppableId={stage}>
                    {(provided, snapshot) => (
                      <div 
                         ref={provided.innerRef} 
                         {...provided.droppableProps}
                         className={`w-72 flex flex-col h-full bg-slate-50/50 rounded-[1.5rem] border border-slate-100 transition-all duration-300 ${snapshot.isDraggingOver ? 'bg-indigo-50/30' : ''}`}
                      >
                        {/* Column Header */}
                        <div className="p-4 flex flex-col gap-2 flex-shrink-0">
                           <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                 <div className={`p-1 rounded-lg ${config.bg} ${config.text}`}>
                                    <config.icon className="w-3.5 h-3.5" />
                                 </div>
                                 <h3 className="font-bold text-slate-900 text-[13px] tracking-tight">{stage}</h3>
                              </div>
                              <span className="text-[10px] font-bold text-slate-400">
                                {columnOpps.length}
                              </span>
                           </div>
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">₹{columnTotal.toLocaleString()}</span>
                           </div>
                           <div className={`h-0.5 rounded-full ${config.bg.replace('bg-', 'bg-').replace('50', '200')}`} />
                        </div>

                        {/* Drop Zone */}
                        <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-3 custom-scrollbar">
                           <AnimatePresence>
                             {columnOpps.map((opp, index) => (
                               <Draggable key={opp._id} draggableId={opp._id} index={index}>
                                 {(provided, snapshot) => (
                                   <div
                                     ref={provided.innerRef}
                                     {...provided.draggableProps}
                                     {...provided.dragHandleProps}
                                   >
                                     <DashboardCard 
                                       noPadding 
                                       className={`group transition-all duration-200 ${snapshot.isDragging ? 'rotate-2 shadow-xl ring-2 ring-indigo-500 scale-105' : 'hover:scale-[1.01]'}`}
                                     >
                                        <div className="relative">
                                           <div className={`absolute left-0 top-0 bottom-0 w-1 ${config.color.replace('border-', 'bg-')} opacity-80`} />
                                           
                                           <div className="p-4 pl-5 space-y-3">
                                              <h4 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-indigo-600 transition-colors line-clamp-2">
                                                {opp.dealName}
                                              </h4>
                                              
                                              <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                                                 <Briefcase className="w-3 h-3" />
                                                 <span className="truncate">{opp.accountId?.companyName || 'No account'}</span>
                                              </div>

                                              <div className="flex items-center justify-between pt-1">
                                                 <span className="text-sm font-black text-slate-900">₹{opp.dealValue.toLocaleString()}</span>
                                                 <div className={`px-1.5 py-0.5 rounded-md border text-[9px] font-black ${
                                                   opp.probability > 70 ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                                   opp.probability > 40 ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                                   'bg-slate-50 border-slate-100 text-slate-500'
                                                 }`}>
                                                    {opp.probability}%
                                                 </div>
                                              </div>
                                           </div>
                                        </div>
                                     </DashboardCard>
                                   </div>
                                 )}
                               </Draggable>
                             ))}
                             {provided.placeholder}
                           </AnimatePresence>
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
              <Label className="text-slate-700 font-bold">Opportunity Name</Label>
              <Input required value={form.dealName} onChange={e => setForm({...form, dealName: e.target.value})} className="h-12 border-slate-100 rounded-xl focus:ring-indigo-500" placeholder="e.g. Enterprise Cloud License" />
            </div>
            
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold">Link Client Account</Label>
              <select 
                required 
                className="w-full h-12 px-4 bg-white border border-slate-100 rounded-xl text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" 
                value={form.accountId} 
                onChange={e => setForm({...form, accountId: e.target.value})}
              >
                 <option value="" disabled>Select an contact/organization...</option>
                 {accounts.map(acc => (
                   <option key={acc._id} value={acc._id}>{acc.companyName} ({acc.accountId})</option>
                 ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-6">
               <div className="space-y-2">
                 <Label className="text-slate-700 font-bold">Initial Value (₹)</Label>
                 <Input type="number" required value={form.dealValue} onChange={e => setForm({...form, dealValue: e.target.value})} className="h-12 border-slate-100 rounded-xl" />
               </div>
               <div className="space-y-2">
                 <Label className="text-slate-700 font-bold">Confidence (%)</Label>
                 <Input type="number" required min="0" max="100" value={form.probability} onChange={e => setForm({...form, probability: e.target.value})} className="h-12 border-slate-100 rounded-xl" />
               </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="h-12 px-8 font-bold text-slate-500 rounded-xl hover:bg-slate-50">Cancel</Button>
              <Button type="submit" disabled={saving} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100">
                 {saving ? "Deploying..." : "Activate Deal"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
