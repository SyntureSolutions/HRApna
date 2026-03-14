"use client";

import React, { useState, useEffect } from "react";
import {
    Plus,
    Search,
    MoreVertical,
    Edit2,
    Trash2,
    Users,
    Calendar,
    Briefcase,
    ChevronRight,
    Loader2,
    X
} from "lucide-react";
import { toast } from "react-hot-toast";
import { format } from "date-fns";
import { useSession } from "@/context/SessionContext";
import { useLanguage } from "@/context/LanguageContext";

const ProjectManagement = () => {
    const { user } = useSession();
    const { t } = useLanguage();
    const isAdmin = user?.role === 'admin';
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        client: "",
        description: "",
        projectManager: "",
        members: [],
        startDate: "",
        endDate: "",
        status: "Active"
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [projRes, empRes] = await Promise.all([
                fetch("/api/tasks/projects"),
                fetch("/api/payroll/employees?limit=1000") // Get all employees for assignment
            ]);
            const projData = await projRes.json();
            const empData = await empRes.json();

            if (projData.success) setProjects(projData.projects);
            if (empRes.ok) setEmployees(empData.employees || []);
        } catch (error) {
            toast.error("Failed to fetch project data");
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (project = null) => {
        if (project) {
            setEditingProject(project);
            setFormData({
                name: project.name,
                client: project.client,
                description: project.description || "",
                projectManager: typeof project.projectManager === 'object' ? project.projectManager._id : project.projectManager,
                members: project.members.map(m => typeof m === 'object' ? m._id : m),
                startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : "",
                endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : "",
                status: project.status
            });
        } else {
            setEditingProject(null);
            setFormData({
                name: "",
                client: "",
                description: "",
                projectManager: "",
                members: [],
                startDate: "",
                endDate: "",
                status: "Pipeline"
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const url = editingProject ? `/api/tasks/projects/${editingProject._id}` : "/api/tasks/projects";
            const method = editingProject ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            if (data.success) {
                toast.success(`Project ${editingProject ? "updated" : "created"} successfully`);
                setIsModalOpen(false);
                fetchData();
            } else {
                toast.error(data.error || "Something went wrong");
            }
        } catch (error) {
            toast.error("Failed to save project");
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this project?")) return;
        try {
            const res = await fetch(`/api/tasks/projects/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) {
                toast.success("Project deleted");
                fetchData();
            }
        } catch (error) {
            toast.error("Failed to delete project");
        }
    };

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.client.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading && projects.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <p className="text-slate-500 font-medium">Loading projects...</p>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t("projectManagement")}</h1>
                    <p className="text-slate-500 text-sm font-medium mt-1">{t("projectManagementDesc") || "Manage client projects, timelines, and team assignments"}</p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 ring-offset-2 focus:ring-2 focus:ring-indigo-600"
                    >
                        <Plus size={18} /> {t("createNewProject")}
                    </button>
                )}
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: t("activeProject"), value: projects.filter(p => p.status === 'Active').length, color: "bg-indigo-50 text-indigo-600", icon: Briefcase },
                    { label: t("totalMembers"), value: Array.from(new Set(projects.flatMap(p => p.members))).length, color: "bg-emerald-50 text-emerald-600", icon: Users },
                    { label: t("upcoming"), value: projects.filter(p => p.status === 'Pipeline').length, color: "bg-amber-50 text-amber-600", icon: Calendar },
                    { label: t("completed"), value: projects.filter(p => p.status === 'Completed').length, color: "bg-slate-50 text-slate-600", icon: ChevronRight },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${stat.color}`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Section */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or client..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="p-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("projectName")}</th>
                                <th className="p-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("client")}</th>
                                <th className="p-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("manager")}</th>
                                <th className="p-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("timeline") || "Timeline"}</th>
                                <th className="p-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">{t("status")}</th>
                                <th className="p-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">{t("action") || "Actions"}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredProjects.map((project) => (
                                <tr key={project._id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="p-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                                                {project.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm">{project.name}</p>
                                                <p className="text-[10px] text-slate-500">{project.members?.length || 0} members assigned</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="text-sm font-medium text-slate-600">{project.client}</span>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">👤</div>
                                            <span className="text-sm text-slate-700">
                                                {typeof project.projectManager === 'object' ?
                                                    `${project.projectManager.personalDetails?.firstName} ${project.projectManager.personalDetails?.lastName}` :
                                                    'N/A'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="text-xs text-slate-500 font-medium">
                                            <p>{format(new Date(project.startDate), 'MMM dd, yyyy')}</p>
                                            {project.endDate && <p className="text-[10px] text-slate-400">to {format(new Date(project.endDate), 'MMM dd, yyyy')}</p>}
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex justify-center">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${project.status === 'Active' ? 'bg-emerald-50 text-emerald-600' :
                                                project.status === 'Completed' ? 'bg-indigo-50 text-indigo-600' :
                                                    'bg-amber-50 text-amber-600'
                                                }`}>
                                                {project.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        {isAdmin && (
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => handleOpenModal(project)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(project._id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Project Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden scale-in duration-300 max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">{editingProject ? t("editProject") : t("createNewProject")}</h3>
                                <p className="text-xs text-slate-500 font-medium">{t("fillDetails") || "Fill in the details below"}</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Project Name</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                        placeholder="e.g. Website Redesign"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Client Name</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.client}
                                        onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                        placeholder="e.g. Acme Corp"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Description</label>
                                <textarea
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none"
                                    placeholder="Brief project overview..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Project Manager</label>
                                    <select
                                        required
                                        value={formData.projectManager}
                                        onChange={(e) => setFormData({ ...formData, projectManager: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                    >
                                        <option value="">Select Manager</option>
                                        {employees.map(emp => (
                                            <option key={emp._id} value={emp._id}>{emp.personalDetails?.firstName} {emp.personalDetails?.lastName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                    >
                                        <option value="Pipeline">Pipeline</option>
                                        <option value="Active">Active</option>
                                        <option value="On Hold">On Hold</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Start Date</label>
                                    <input
                                        required
                                        type="date"
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">End Date (Optional)</label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Team Members</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[150px] overflow-y-auto p-3 bg-slate-50 rounded-xl border border-slate-200">
                                    {employees.map(emp => (
                                        <label key={emp._id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded transition-colors">
                                            <input
                                                type="checkbox"
                                                checked={formData.members.includes(emp._id)}
                                                onChange={(e) => {
                                                    const members = e.target.checked
                                                        ? [...formData.members, emp._id]
                                                        : formData.members.filter(id => id !== emp._id);
                                                    setFormData({ ...formData, members });
                                                }}
                                                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className="text-xs text-slate-600 truncate">{emp.personalDetails?.firstName} {emp.personalDetails?.lastName}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-5 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
                                >
                                    {t("cancel")}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                                >
                                    {editingProject ? t("update") : t("create")}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectManagement;
