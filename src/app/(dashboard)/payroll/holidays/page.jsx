"use client";

import React, { useState, useEffect } from 'react';
import { 
    CalendarDays, Plus, Search, MapPin, Building2, Globe2, 
    MoreVertical, Edit2, Trash2, Calendar as CalendarIcon, 
    ChevronLeft, ChevronRight, Loader2, Sparkles, X, Check
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format, isSameMonth, isSameDay, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isToday } from 'date-fns';
import { useSession } from '@/context/SessionContext';

export default function HolidayManagement() {
    const { user } = useSession();
    const [configId, setConfigId] = useState(null);
    const [companyId, setCompanyId] = useState(null);
    const [holidays, setHolidays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [filterType, setFilterType] = useState("All");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingHoliday, setEditingHoliday] = useState(null);
    const [newHoliday, setNewHoliday] = useState({ name: '', date: '', type: 'Public', description: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchHolidays();
    }, []);

    const fetchHolidays = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/payroll/holidays');
            const data = await res.json();
            if (data && data.success) {
                setHolidays(data.holidays || []);
            }
        } catch (error) {
            toast.error("Failed to fetch holidays");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveHoliday = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            let res;
            if (editingHoliday) {
                res = await fetch(`/api/payroll/holidays/${editingHoliday._id || editingHoliday.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newHoliday)
                });
            } else {
                res = await fetch('/api/payroll/holidays', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newHoliday)
                });
            }
            
            if (res.ok) {
                toast.success(`Holiday ${editingHoliday ? 'updated' : 'added'} successfully!`);
                fetchHolidays();
                setIsModalOpen(false);
                setNewHoliday({ name: '', date: '', type: 'Public', description: '' });
                setEditingHoliday(null);
            } else {
                throw new Error("Failed to save");
            }
        } catch (error) {
            toast.error("Error saving holiday");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (holidayId) => {
        if (!window.confirm("Are you sure you want to delete this holiday?")) return;
        
        try {
            const res = await fetch(`/api/payroll/holidays/${holidayId}`, {
                method: 'DELETE'
            });
            const updatedHolidays = holidays.filter(h => h._id !== holidayId && h.id !== holidayId);
            
            if (res.ok) {
                toast.success("Holiday deleted");
                setHolidays(updatedHolidays);
            } else {
                throw new Error("Failed to delete");
            }
        } catch (error) {
            toast.error("Error deleting holiday");
        }
    };

    // Calendar generation logic
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const dateFormat = "d";
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const filteredHolidays = holidays.filter(h => 
        h.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (filterType === "All" || h.type === filterType)
    ).sort((a, b) => new Date(a.date) - new Date(b.date));

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-slate-50 relative">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200">
                            <CalendarDays className="w-6 h-6 text-white" />
                        </div>
                        Holiday Management
                    </h1>
                    <p className="text-slate-500 font-medium mt-2">Configure and track company-wide, regional, and public holidays.</p>
                </div>
                {user?.role !== 'employee' && (
                    <button 
                        onClick={() => {
                            setEditingHoliday(null);
                            setNewHoliday({ name: '', date: '', type: 'Public', description: '' });
                            setIsModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 transform hover:-translate-y-0.5"
                    >
                        <Plus className="w-5 h-5" />
                        Add New Holiday
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left Side: Search & List */}
                <div className="xl:col-span-2 space-y-6">
                    {/* Controls Bar */}
                    <div className="bg-white/80 backdrop-blur-xl p-4 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search holidays..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-medium text-slate-700"
                            />
                        </div>
                        <div className="flex gap-2 shrink-0 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
                            {['All', 'Public', 'Company', 'Regional'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => setFilterType(type)}
                                    className={`px-5 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                                        filterType === type 
                                        ? 'bg-slate-900 text-white shadow-md' 
                                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Holiday Cards Grid */}
                    {loading ? (
                        <div className="flex justify-center items-center py-20 bg-white/50 rounded-3xl border border-slate-100">
                            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                        </div>
                    ) : filteredHolidays.length === 0 ? (
                        <div className="bg-white/50 backdrop-blur-sm rounded-3xl border border-slate-200/60 p-16 text-center">
                            <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-800">No holidays found</h3>
                            <p className="text-slate-500 mt-2">Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {filteredHolidays.map((holiday) => {
                                const hDate = new Date(holiday.date);
                                const isPast = hDate < new Date().setHours(0,0,0,0);
                                
                                return (
                                    <div key={holiday._id || holiday.id} className={`group bg-white rounded-3xl border border-slate-200 p-6 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-100/50 hover:border-indigo-200 relative overflow-hidden ${isPast ? 'opacity-70 grayscale-[30%]' : ''}`}>
                                        <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>

                                        <div className="flex justify-between items-start relative z-10">
                                            <div className="flex items-center gap-4">
                                                <div className="flex flex-col items-center justify-center bg-indigo-50 border border-indigo-100/50 w-16 h-16 rounded-2xl shadow-sm">
                                                    <span className="text-xs font-black uppercase tracking-widest text-indigo-500">{format(hDate, 'MMM')}</span>
                                                    <span className="text-2xl font-black text-indigo-950 leading-none">{format(hDate, 'dd')}</span>
                                                </div>
                                                <div>
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mb-2 border ${
                                                        holiday.type === 'Public' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                        holiday.type === 'Regional' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                        'bg-blue-50 text-blue-700 border-blue-200'
                                                    }`}>
                                                        {holiday.type === 'Public' ? <Globe2 className="w-3 h-3" /> : holiday.type === 'Regional' ? <MapPin className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                                                        {holiday.type}
                                                    </span>
                                                    <h3 className="text-lg font-black text-slate-900 leading-tight">{holiday.name}</h3>
                                                </div>
                                            </div>
                                            {user?.role !== 'employee' && (
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => {
                                                            setEditingHoliday(holiday);
                                                            setNewHoliday({ name: holiday.name, date: format(new Date(holiday.date), 'yyyy-MM-dd'), type: holiday.type, description: holiday.description });
                                                            setIsModalOpen(true);
                                                        }}
                                                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(holiday._id || holiday.id)}
                                                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-5 pt-4 border-t border-slate-100 relative z-10 flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">{format(hDate, 'EEEE')}</p>
                                            <p className="text-xs font-bold text-slate-400">{isPast ? 'Completed' : 'Upcoming'}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Right Side: Interactive Calendar Widget */}
                <div className="xl:col-span-1">
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sticky top-8">
                        {/* Calendar Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-black text-slate-900">{format(currentMonth, 'MMMM yyyy')}</h2>
                            <div className="flex gap-1">
                                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                                    <ChevronLeft className="w-5 h-5 text-slate-600" />
                                </button>
                                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                                    <ChevronRight className="w-5 h-5 text-slate-600" />
                                </button>
                            </div>
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(day => (
                                <div key={day} className="text-center text-[11px] font-black uppercase text-slate-400 tracking-wider py-2">
                                    {day}
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                            {days.map((day, idx) => {
                                const isCurrentMonth = isSameMonth(day, currentMonth);
                                const isTod = isToday(day);
                                const holidayOnDay = holidays.find(h => isSameDay(new Date(h.date), day));
                                
                                return (
                                    <div 
                                        key={day.toString()} 
                                        className={`aspect-square flex flex-col items-center justify-center rounded-xl relative transition-all duration-200 ${
                                            !isCurrentMonth ? 'text-slate-300' : 'text-slate-700 font-medium'
                                        } ${isTod ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-slate-50'} ${
                                            holidayOnDay ? 'bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100 cursor-pointer' : ''
                                        }`}
                                        title={holidayOnDay ? holidayOnDay.name : ''}
                                    >
                                        <span>{format(day, dateFormat)}</span>
                                        {holidayOnDay && (
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute bottom-1.5"></div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        
                        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-4 text-xs font-semibold text-slate-500">
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div>Holiday</div>
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-500"></div>Today</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="bg-indigo-600 px-6 py-5 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">{editingHoliday ? 'Edit Holiday' : 'Add New Holiday'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-white/70 hover:text-white p-2">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveHoliday} className="p-6 space-y-5">
                            <div>
                                <label className="text-sm font-bold text-slate-700 block mb-2">Holiday Name</label>
                                <input type="text" required value={newHoliday.name} onChange={e => setNewHoliday({...newHoliday, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Diwali" />
                            </div>
                            <div>
                                <label className="text-sm font-bold text-slate-700 block mb-2">Date</label>
                                <input type="date" required value={newHoliday.date} onChange={e => setNewHoliday({...newHoliday, date: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
                            </div>
                            <div>
                                <label className="text-sm font-bold text-slate-700 block mb-2">Type</label>
                                <select value={newHoliday.type} onChange={e => setNewHoliday({...newHoliday, type: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                                    <option value="Public">Public</option>
                                    <option value="Company">Company</option>
                                    <option value="Regional">Regional</option>
                                </select>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 border border-slate-200 font-bold rounded-xl text-slate-600 hover:bg-slate-50">Cancel</button>
                                <button type="submit" disabled={saving} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 font-bold rounded-xl text-white flex justify-center items-center gap-2 shadow-md">
                                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />} Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}