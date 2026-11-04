"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/context/SessionContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { Upload } from "lucide-react";

// The modules available in our system
const SYSTEM_MODULES = [
  { id: "payroll", label: "Payroll Management" },
  { id: "finance", label: "Finance & Accounting" },
  { id: "talent", label: "Talent & Goals" },
  { id: "recruitment", label: "Recruitment Tracker" },
  { id: "attendance", label: "Attendance Directory" },
  { id: "crm", label: "CRM & Settings" },
];

export default function UserManagementPage() {
  const { user } = useSession();
  const [activeTab, setActiveTab] = useState("employees"); // 'employees' or 'sales'
  const fileRef = React.useRef(null);

  // Standard Users State
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Sales Users State
  const [salesUsers, setSalesUsers] = useState([]);
  const [loadingSales, setLoadingSales] = useState(true);

  const [search, setSearch] = useState("");
  
  // Edit State (Employees)
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({ role: "employee", modulePermissions: [] });
  const [saving, setSaving] = useState(false);

  // Edit State (Sales)
  const [selectedSales, setSelectedSales] = useState(null);
  const [editSalesForm, setEditSalesForm] = useState({ role: "Sales Executive", status: "Active" });
  const [savingSales, setSavingSales] = useState(false);

  // Create State (Unified Dialog)
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    firstName: "", lastName: "", email: "", employeeId: "", role: "employee", department: "", designation: ""
  });
  const [createSalesForm, setCreateSalesForm] = useState({
    name: "", email: "", salesUserId: "", password: "", role: "Sales Executive"
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchSalesUsers();
  }, []);



  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const fetchSalesUsers = async () => {
    setLoadingSales(true);
    try {
      const res = await fetch("/api/admin/sales-users");
      const data = await res.json();
      if (data.success) {
        setSalesUsers(data.data);
      }
    } catch (err) {
      toast.error("Failed to load sales users");
    } finally {
      setLoadingSales(false);
    }
  };

  const handleEditClick = (emp) => {
    setSelectedUser(emp);
    setEditForm({
      role: emp.role || "employee",
      modulePermissions: emp.modulePermissions || []
    });
  };

  const handleEditSalesClick = (su) => {
    setSelectedSales(su);
    setEditSalesForm({
      role: su.role || "Sales Executive",
      status: su.status || "Active"
    });
  };

  const handlePermissionChange = (moduleId, accessType, checked) => {
    setEditForm(prev => {
      const existingPerms = [...prev.modulePermissions];
      const moduleIndex = existingPerms.findIndex(p => p.moduleName === moduleId);
      
      if (moduleIndex >= 0) {
        existingPerms[moduleIndex][accessType] = checked;
      } else {
        existingPerms.push({
          moduleName: moduleId,
          read: accessType === 'read' ? checked : false,
          write: accessType === 'write' ? checked : false,
          delete: accessType === 'delete' ? checked : false,
        });
      }
      return { ...prev, modulePermissions: existingPerms };
    });
  };

  const hasPermission = (moduleId, accessType) => {
    const perm = editForm.modulePermissions.find(p => p.moduleName === moduleId);
    return perm ? perm[accessType] : false;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("User permissions updated!");
        setSelectedUser(null);
        fetchUsers();
      } else {
        toast.error(data.error || "Failed to update user");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("User deleted successfully!");
        fetchUsers();
      } else {
        toast.error(data.error || "Failed to delete user");
      }
    } catch (err) {
      toast.error("An error occurred while deleting");
    }
  };

  const handleSaveSales = async (e) => {
    e.preventDefault();
    setSavingSales(true);
    try {
      const res = await fetch(`/api/admin/sales-users/${selectedSales._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editSalesForm)
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("Sales Profile updated!");
        setSelectedSales(null);
        fetchSalesUsers();
      } else {
        toast.error(data.error || "Failed to update Sales User");
      }
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setSavingSales(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    const isSales = activeTab === 'sales';
    const endpoint = isSales ? "/api/admin/sales-users" : "/api/admin/users";
    const payload = isSales ? createSalesForm : createForm;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(isSales ? "Sales User created!" : "User successfully created!");
        setIsCreating(false);
        if (isSales) {
          setCreateSalesForm({ name: "", email: "", salesUserId: "", password: "", role: "Sales Executive" });
          fetchSalesUsers();
        } else {
          setCreateForm({ firstName: "", lastName: "", email: "", employeeId: "", role: "employee", department: "", designation: "" });
          fetchUsers();
        }


      } else {
        toast.error(data.error || "Failed to create user");
      }
    } catch (err) {
      toast.error("An error occurred adding the user");
    } finally {
      setCreating(false);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.personalDetails?.firstName + " " + u.personalDetails?.lastName).toLowerCase().includes(search.toLowerCase()) ||
    u.employeeId?.toLowerCase().includes(search.toLowerCase()) || ""
  );

  const filteredSalesUsers = salesUsers.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.salesUserId.toLowerCase().includes(search.toLowerCase())
  );

  if (user?.role !== "admin" && user?.role !== "org_admin") {
    return <div className="p-8 text-center text-red-600 font-semibold">Access Denied. Admins and Org Admins only.</div>;
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Access & Permissions</h1>
          <p className="text-slate-600">Assign roles and configure granular module access rights.</p>
        </div>
        <div className="flex gap-3">

          <Button onClick={() => setIsCreating(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
            + Add {activeTab === 'sales' ? 'Sales User' : 'Employee'}
          </Button>
        </div>
      </div>

      <div className="flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('employees')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'employees' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          Internal Staff & HR
          
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'sales' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          Sales Team (CRM)
        </button>
      </div>

      <Card className="bg-white border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg">{activeTab === 'employees' ? 'Employee Directory' : 'Sales Team Directory'}</CardTitle>
          <div className="w-64">
             <Input placeholder={`Search ${activeTab === 'sales' ? 'Sales' : ''} Employee...`} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-slate-200 mt-4">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-4 font-semibold">{activeTab === 'sales' ? 'SALES ID' : 'EMP ID'}</th>
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold">System Role</th>
                  {activeTab === 'employees' && <th className="p-4 font-semibold">Modules Access</th>}
                  {activeTab === 'sales' && <th className="p-4 font-semibold">Status</th>}
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeTab === 'employees' ? (
                  loading ? (
                    <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr>
                  ) : filteredUsers.map((emp) => (
                    <tr key={emp._id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="p-4 font-medium">{emp.employeeId}</td>
                      <td className="p-4">
                        {emp.personalDetails?.firstName} {emp.personalDetails?.lastName}
                        <div className="text-xs text-slate-500">{emp.personalDetails?.email}</div>
                      </td>
                      <td className="p-4">
                        <span className="capitalize font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-full text-xs">
                          {emp.role || 'employee'}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-slate-600">
                        {emp.modulePermissions?.filter(p => p.read).map(p => p.moduleName).join(", ") || "None"}
                      </td>
                      <td className="p-4 text-right flex justify-end gap-2">
                         <Button variant="outline" size="sm" onClick={() => handleEditClick(emp)}>Manage Access</Button>
                         <Button variant="destructive" size="sm" onClick={() => handleDelete(emp._id)}>Delete</Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  loadingSales ? (
                    <tr><td colSpan={5} className="p-8 text-center">Loading Sales Team...</td></tr>
                  ) : filteredSalesUsers.map((su) => (
                    <tr key={su._id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="p-4 font-medium">{su.salesUserId}</td>
                      <td className="p-4">
                        {su.name}
                        <div className="text-xs text-slate-500">{su.email}</div>
                      </td>
                      <td className="p-4">
                        <span className="capitalize font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full text-xs">
                          {su.role || 'Sales Executive'}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-slate-600">
                         <span className={`px-2 py-1 rounded-full text-xs font-semibold ${su.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                           {su.status}
                         </span>
                      </td>
                      <td className="p-4 text-right">
                         <Button variant="outline" size="sm" onClick={() => handleEditSalesClick(su)}>Edit Details</Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Employee Edit Modal */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="sm:max-w-[700px] bg-white">
          <DialogHeader>
            <DialogTitle>Edit Permissions: {selectedUser?.personalDetails?.firstName} {selectedUser?.personalDetails?.lastName}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-6 mt-4">
            <div className="space-y-2 pb-4 border-b">
              <Label className="text-base font-semibold">Primary System Role</Label>
              <select 
                className="w-full p-2 border rounded-md bg-white border-slate-200"
                value={editForm.role}
                onChange={e => setEditForm({...editForm, role: e.target.value})}
              >
                <option value="employee">Standard Employee</option>
                <option value="supervisor">Supervisor / Manager</option>
                <option value="hr">HR Administrator</option>
                <option value="attendance_only">Attendance Only</option>
                <option value="admin">System Admin</option>
              </select>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-semibold">Granular Module Permissions</Label>
              <div className="bg-slate-50 border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                   <thead className="bg-slate-100 border-b">
                     <tr>
                       <th className="p-3 text-left">Module</th>
                       <th className="p-3 text-center">Read / View</th>
                       <th className="p-3 text-center">Write / Create</th>
                       <th className="p-3 text-center">Delete</th>
                     </tr>
                   </thead>
                   <tbody>
                     {SYSTEM_MODULES.map(mod => (
                       <tr key={mod.id} className="border-b last:border-0 bg-white">
                         <td className="p-3 font-medium text-slate-700">{mod.label}</td>
                         <td className="p-3 text-center">
                           <Checkbox checked={hasPermission(mod.id, 'read')} onCheckedChange={(c) => handlePermissionChange(mod.id, 'read', c)} />
                         </td>
                         <td className="p-3 text-center">
                           <Checkbox checked={hasPermission(mod.id, 'write')} onCheckedChange={(c) => handlePermissionChange(mod.id, 'write', c)} />
                         </td>
                         <td className="p-3 text-center">
                           <Checkbox checked={hasPermission(mod.id, 'delete')} onCheckedChange={(c) => handlePermissionChange(mod.id, 'delete', c)} />
                         </td>
                       </tr>
                     ))}
                   </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <Button type="button" variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
              <Button type="submit" disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                 {saving ? "Saving..." : "Save Config"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Sales Edit Modal */}
      <Dialog open={!!selectedSales} onOpenChange={(open) => !open && setSelectedSales(null)}>
        <DialogContent className="sm:max-w-[400px] bg-white">
          <DialogHeader>
            <DialogTitle>Edit Sales Details: {selectedSales?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveSales} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Sales System Role</Label>
              <select 
                className="w-full p-2 border rounded-md bg-white border-slate-200"
                value={editSalesForm.role}
                onChange={e => setEditSalesForm({...editSalesForm, role: e.target.value})}
              >
                <option value="Sales Executive">Sales Executive</option>
                <option value="Sales Manager">Sales Manager</option>
                <option value="Sales Head">Sales Head</option>
                <option value="Sales Admin">Sales Admin</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Account Status</Label>
              <select 
                className="w-full p-2 border rounded-md bg-white border-slate-200"
                value={editSalesForm.status}
                onChange={e => setEditSalesForm({...editSalesForm, status: e.target.value})}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={() => setSelectedSales(null)}>Cancel</Button>
              <Button type="submit" disabled={savingSales} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                 {savingSales ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dynamic Create Modal */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-[500px] bg-white">
          <DialogHeader>
            <DialogTitle>Create New {activeTab === 'sales' ? 'Sales User' : 'Employee'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 mt-4">
            
            {activeTab === 'sales' ? (
              // --- SALES FORM ---
              <>
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input required value={createSalesForm.name} onChange={e => setCreateSalesForm({...createSalesForm, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" required value={createSalesForm.email} onChange={e => setCreateSalesForm({...createSalesForm, email: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Sales ID</Label>
                    <Input required value={createSalesForm.salesUserId} onChange={e => setCreateSalesForm({...createSalesForm, salesUserId: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Temporary Password</Label>
                    <Input required type="password" value={createSalesForm.password} onChange={e => setCreateSalesForm({...createSalesForm, password: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Sales Role</Label>
                  <select 
                    className="w-full p-2 border rounded-md bg-white border-slate-200"
                    value={createSalesForm.role}
                    onChange={e => setCreateSalesForm({...createSalesForm, role: e.target.value})}
                  >
                    <option value="Sales Executive">Sales Executive</option>
                    <option value="Sales Manager">Sales Manager</option>
                    <option value="Sales Head">Sales Head</option>
                    <option value="Sales Admin">Sales Admin</option>
                  </select>
                </div>
              </>
            ) : (
              // --- EMPLOYEE FORM ---
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input required value={createForm.firstName} onChange={e => setCreateForm({...createForm, firstName: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input required value={createForm.lastName} onChange={e => setCreateForm({...createForm, lastName: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" required value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Employee ID</Label>
                    <Input required value={createForm.employeeId} onChange={e => setCreateForm({...createForm, employeeId: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input required value={createForm.department} onChange={e => setCreateForm({...createForm, department: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Designation</Label>
                    <Input required value={createForm.designation} onChange={e => setCreateForm({...createForm, designation: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>System Role</Label>
                  <select 
                    className="w-full p-2 border rounded-md bg-white border-slate-200"
                    value={createForm.role}
                    onChange={e => setCreateForm({...createForm, role: e.target.value})}
                  >
                    <option value="employee">Standard Employee</option>
                    <option value="supervisor">Supervisor / Manager</option>
                    <option value="hr">HR Administrator</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit" disabled={creating} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                 {creating ? "Creating..." : "Create Account"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
