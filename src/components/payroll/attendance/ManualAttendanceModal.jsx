import React, { useState, useEffect } from "react";
import { X, Save, Clock, Calendar as CalendarIcon, User } from "lucide-react";
import { toast } from "react-hot-toast";

export default function ManualAttendanceModal({ isOpen, onClose, onSaved }) {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        employeeId: "",
        date: new Date().toISOString().split('T')[0],
        status: "Present",
        checkIn: "09:00",
        checkOut: "18:00",
        notes: ""
    });

    useEffect(() => {
        if (isOpen) {
            fetchEmployees();
        }
    }, [isOpen]);

    const fetchEmployees = async () => {
        try {
            const res = await fetch("/api/payroll/employees");
            const data = await res.json();
            setEmployees(data.employees || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load employees");
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.employeeId) {
            toast.error("Please select an employee");
            return;
        }

        try {
            setLoading(true);
            
            // Format dates
            const baseDate = new Date(formData.date);
            
            const [inHours, inMins] = formData.checkIn.split(':');
            const checkInDate = new Date(baseDate);
            checkInDate.setHours(parseInt(inHours), parseInt(inMins), 0);
            
            const [outHours, outMins] = formData.checkOut.split(':');
            const checkOutDate = new Date(baseDate);
            checkOutDate.setHours(parseInt(outHours), parseInt(outMins), 0);

            // Using the existing mark API by passing the employee ID explicitly
            // But the existing API usually takes the logged-in user's ID.
            // We need to use an admin override API or create one. Let's use a new /api/payroll/attendance/manual endpoint.
            const res = await fetch('/api/payroll/attendance/manual', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId: formData.employeeId,
                    date: formData.date,
                    status: formData.status,
                    checkIn: checkInDate.toISOString(),
                    checkOut: checkOutDate.toISOString(),
                    notes: formData.notes
                })
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Failed to save attendance");
            }

            toast.success("Attendance marked manually");
            onSaved();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden scale-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800">Add Manual Attendance</h2>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Employee</label>
                        <select 
                            name="employeeId"
                            value={formData.employeeId}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                            required
                        >
                            <option value="">Select Employee</option>
                            {employees.map(emp => (
                                <option key={emp._id} value={emp._id}>
                                    {emp.employeeId} - {emp.personalDetails?.firstName} {emp.personalDetails?.lastName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
                        <input 
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Check In</label>
                            <input 
                                type="time"
                                name="checkIn"
                                value={formData.checkIn}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Check Out</label>
                            <input 
                                type="time"
                                name="checkOut"
                                value={formData.checkOut}
                                onChange={handleChange}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                        <select 
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Half Day">Half Day</option>
                            <option value="WFH">WFH</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Notes (Optional)</label>
                        <input 
                            type="text"
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="e.g., Forgot to punch in"
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        />
                    </div>

                    <div className="pt-4 mt-6 border-t border-slate-100 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? "Saving..." : <><Save className="w-4 h-4" /> Save</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}