"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/context/SessionContext";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

const STAGES = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
];

const STAGE_COLORS = {
  "Prospecting": "border-slate-300 bg-slate-100",
  "Qualification": "border-blue-300 bg-blue-50",
  "Proposal": "border-amber-300 bg-amber-50",
  "Negotiation": "border-purple-300 bg-purple-50",
  "Closed Won": "border-emerald-400 bg-emerald-50",
  "Closed Lost": "border-red-300 bg-red-50",
};

export default function PipelinePage() {
  const { user } = useSession();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);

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

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return; // Didn't change column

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
      fetchPipeline(); // Revert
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

  if (loading) return <div className="p-8 text-center">Loading Pipeline...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <div className="flex justify-between items-center bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-8 mx-2">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Sales Pipeline</h1>
          <p className="text-slate-500 text-lg mt-1">Drag Deals across stages to navigate your sales funnel.</p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-3 text-base font-bold transition-all shadow-lg shadow-indigo-100 rounded-xl">
          <Plus className="w-5 h-5" />
          Add Opportunity
        </Button>
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 overflow-x-auto pb-4">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-6 h-full min-w-max items-start px-2">
            {STAGES.map((stage) => {
              const columnOpps = opportunities.filter(o => o.stage === stage);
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
                                className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${STAGE_COLORS[stage].split(' ')[0]} ${snapshot.isDragging ? 'shadow-xl ring-2 ring-indigo-500 rotate-2' : 'hover:shadow-md hover:border-indigo-400 transition-all border border-slate-100'}`}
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

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Deal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 mt-4">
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
    </div>
  );
}
