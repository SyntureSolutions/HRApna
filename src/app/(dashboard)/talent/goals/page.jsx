"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/context/SessionContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";

export default function GoalsPage() {
  const { user } = useSession();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isCreating, setIsCreating] = useState(false);
  const [newGoal, setNewGoal] = useState({ goalTitle: "", description: "", weightage: 0, cycleId: "67a3f01bb43a6d1234567890" }); // Default cycle ID for demo

  // Review State
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [reviewPayload, setReviewPayload] = useState({ rating: 5, supervisorComment: "" });

  const fetchGoals = () => {
    setLoading(true);
    let url = "/api/goals";
    
    // Fetch depending on role context
    if (user?.role === "employee") url += `?employeeId=${user.id}`;
    if (user?.role === "supervisor") url += `?supervisorId=${user.id}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setGoals(data.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch goals:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (user) fetchGoals();
  }, [user]);

  if (loading) {
    return <div className="p-8">Loading Goals...</div>;
  }

  const handleSubmitGoal = async (e) => {
    e.preventDefault();
    if (newGoal.weightage <= 0 || newGoal.weightage > 100) {
      toast.error("Weightage must be between 1 and 100");
      return;
    }
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Sending as array of 1 goal for now to match API
        body: JSON.stringify({
          employeeId: user.id,
          cycleId: newGoal.cycleId,
          goals: [{
            goalTitle: newGoal.goalTitle,
            description: newGoal.description,
            weightage: Number(newGoal.weightage)
          }]
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Goal submitted successfully!");
        setIsCreating(false);
        setNewGoal({ goalTitle: "", description: "", weightage: 0, cycleId: newGoal.cycleId });
        fetchGoals(); // Refresh list
      } else {
        toast.error(data.error || "Failed to submit goal");
      }
    } catch (err) {
      toast.error("An error occurred");
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedGoal) return;

    try {
      const res = await fetch(`/api/goals/${selectedGoal._id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewerId: user.id,
          rating: Number(reviewPayload.rating),
          supervisorComment: reviewPayload.supervisorComment
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Goal reviewed and approved!");
        setSelectedGoal(null);
        setReviewPayload({ rating: 5, supervisorComment: "" });
        fetchGoals(); // Refresh list to show 'Approved' status
      } else {
        toast.error(data.error || "Failed to submit review");
      }
    } catch (err) {
      toast.error("An error occurred");
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Goals & Performance</h1>
          <p className="text-slate-600">Track and manage your objectives and key results.</p>
        </div>
        {user?.role === "employee" && (
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">Create New Goal</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white">
              <DialogHeader>
                <DialogTitle>Create New Goal</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitGoal} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Goal Title</Label>
                  <Input id="title" required value={newGoal.goalTitle} onChange={e => setNewGoal({...newGoal, goalTitle: e.target.value})} placeholder="e.g. Q3 Feature Delivery" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="desc">Description</Label>
                  <Input id="desc" value={newGoal.description} onChange={e => setNewGoal({...newGoal, description: e.target.value})} placeholder="Goal details..." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Weightage (%)</Label>
                  <Input id="weight" type="number" min="1" max="100" required value={newGoal.weightage} onChange={e => setNewGoal({...newGoal, weightage: e.target.value})} placeholder="e.g. 50" />
                </div>
                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">Submit Goal</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Tabs defaultValue={user?.role === "supervisor" ? "team-goals" : "my-goals"} className="w-full">
        <TabsList className="bg-slate-100 rounded-lg p-1">
          {user?.role !== "supervisor" && (
            <TabsTrigger value="my-goals" className="data-[state=active]:bg-white data-[state=active]:text-indigo-600 rounded-md font-medium text-slate-600 px-4 py-2">
              My Goals
            </TabsTrigger>
          )}
          {(user?.role === "supervisor" || user?.role === "admin" || user?.role === "hr") && (
            <TabsTrigger value="team-goals" className="data-[state=active]:bg-white data-[state=active]:text-indigo-600 rounded-md font-medium text-slate-600 px-4 py-2">
              Team Goals (Approvals)
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="my-goals" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.filter(g => g.employeeId?._id === user?.id).map(g => (
              <Card key={g._id} className="bg-white border-slate-200">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg text-slate-800">{g.goalTitle}</CardTitle>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                      ${g.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 
                        g.status === 'Submitted' ? 'bg-amber-100 text-amber-700' : 
                        'bg-slate-100 text-slate-700'}`}>
                      {g.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 line-clamp-2">{g.description}</p>
                  <p className="text-sm font-semibold text-slate-800 mt-4">Weightage: {g.weightage}%</p>
                </CardContent>
              </Card>
            ))}
            {goals.filter(g => g.employeeId?._id === user?.id).length === 0 && (
              <div className="col-span-full p-8 border border-dashed rounded-xl bg-slate-50 text-slate-500 text-center">
                No goals found. Click 'Create New Goal' to get started.
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="team-goals" className="mt-6">
           <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-slate-50 border-b">
                   <th className="p-4 font-semibold text-slate-600">Employee Name</th>
                   <th className="p-4 font-semibold text-slate-600">Goal Title</th>
                   <th className="p-4 font-semibold text-slate-600">Weightage</th>
                   <th className="p-4 font-semibold text-slate-600">Status</th>
                   <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {goals.filter(g => g.supervisorId === user?.id || user?.role === "admin").map((g) => (
                   <tr key={g._id} className="border-b last:border-0 hover:bg-slate-50">
                     <td className="p-4 font-medium text-slate-800">
                       {g.employeeId?.personalDetails?.firstName} {g.employeeId?.personalDetails?.lastName}
                     </td>
                     <td className="p-4 text-slate-600 font-medium">{g.goalTitle}</td>
                     <td className="p-4 text-slate-600">{g.weightage}%</td>
                     <td className="p-4">
                       <span className={`px-2 py-1 text-xs font-semibold bg-amber-100 text-amber-700 rounded-full`}>
                         {g.status}
                       </span>
                     </td>
                     <td className="p-4 text-right">
                       <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                          onClick={() => setSelectedGoal(g)}
                          disabled={g.status === "Approved"}
                       >
                         {g.status === "Approved" ? "Reviewed" : "Review"}
                       </Button>
                     </td>
                   </tr>
                 ))}
                 {goals.filter(g => g.supervisorId === user?.id || user?.role === "admin").length === 0 && (
                   <tr>
                     <td colSpan={5} className="p-8 text-center text-slate-500">No pending team goals to review.</td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>

           {/* Review Modal */}
           <Dialog open={!!selectedGoal} onOpenChange={(open) => !open && setSelectedGoal(null)}>
            <DialogContent className="sm:max-w-[500px] bg-white">
              <DialogHeader>
                <DialogTitle>Review Goal: {selectedGoal?.goalTitle}</DialogTitle>
                <p className="text-sm text-slate-500 mt-1">
                  Employee: {selectedGoal?.employeeId?.personalDetails?.firstName} {selectedGoal?.employeeId?.personalDetails?.lastName}
                </p>
              </DialogHeader>
              <form onSubmit={handleSubmitReview} className="space-y-4 mt-4">
                <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-700 border border-slate-200 mb-4">
                  <strong>Description:</strong> {selectedGoal?.description || "No description provided."}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="rating">Performance Rating (1-5)</Label>
                  <Input id="rating" type="number" min="1" max="5" required value={reviewPayload.rating} onChange={e => setReviewPayload({...reviewPayload, rating: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comment">Manager's Comment</Label>
                  <Input id="comment" required value={reviewPayload.supervisorComment} onChange={e => setReviewPayload({...reviewPayload, supervisorComment: e.target.value})} placeholder="Great job..." />
                </div>
                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white mt-2">Approve Goal</Button>
              </form>
            </DialogContent>
          </Dialog>

        </TabsContent>
      </Tabs>
    </div>
  );
}
