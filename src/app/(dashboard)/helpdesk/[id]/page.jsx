"use client";
import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Send, CheckCircle, Clock, AlertCircle, User, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/context/SessionContext";
import { toast } from "sonner";

export default function TicketDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, loading: sessionLoading } = useSession();
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState("");
    const [sending, setSending] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [assignableUsers, setAssignableUsers] = useState([]);
    const bottomRef = useRef(null);

    const fetchTicket = async () => {
        try {
            const res = await fetch(`/api/helpdesk/${id}`);
            if (res.ok) {
                const data = await res.json();
                setTicket(data);
                if (data.error) throw new Error(data.error);
            } else {
                toast.error("Failed to load ticket");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAssignableUsers = async () => {
        try {
            const res = await fetch('/api/users');
            if (res.ok) {
                const data = await res.json();
                setAssignableUsers(data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    useEffect(() => {
        fetchTicket();
        if (user?.role === "admin" || user?.role === "hr") {
            fetchAssignableUsers();
        }
    }, [id, user?.role]);

    useEffect(() => {
        // Scroll to bottom on load/comment update
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [ticket?.comments]);

    const handleSendComment = async () => {
        if (!comment.trim()) return;

        try {
            setSending(true);
            const payload = {
                newComment: {
                    userId: user?._id || user?.id,
                    userName: user?.name || (user?.personalDetails?.firstName ? `${user?.personalDetails?.firstName} ${user?.personalDetails?.lastName}` : user?.email) || "HR Admin",
                    message: comment
                }
            };

            const res = await fetch(`/api/helpdesk/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setComment("");
                fetchTicket();
            } else {
                toast.error("Failed to post comment");
            }
        } catch (error) {
            toast.error("Error posting comment");
        } finally {
            setSending(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        try {
            setUpdatingStatus(true);
            const res = await fetch(`/api/helpdesk/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                toast.success(`Status updated to ${newStatus}`);
                fetchTicket();
            } else {
                toast.error("Failed to update status");
            }
        } catch (error) {
            toast.error("Error updating status");
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleAssignUpdate = async (userId) => {
        try {
            const res = await fetch(`/api/helpdesk/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ assignedTo: userId })
            });

            if (res.ok) {
                toast.success(`Ticket assigned successfully`);
                fetchTicket();
            } else {
                toast.error("Failed to assign ticket");
            }
        } catch (error) {
            toast.error("Error assigning ticket");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Open": return "bg-blue-50 text-blue-700 border-blue-100";
            case "In Progress": return "bg-indigo-50 text-indigo-700 border-indigo-100";
            case "Pending": return "bg-yellow-50 text-yellow-700 border-yellow-100";
            case "Resolved": return "bg-green-50 text-green-700 border-green-100";
            case "Closed": return "bg-gray-50 text-gray-700 border-gray-100";
            default: return "bg-gray-50 text-gray-700 border-gray-100";
        }
    };

    if (loading || sessionLoading) return <div className="p-10 text-center text-slate-500">Loading ticket details...</div>;
    if (!ticket) return <div className="p-10 text-center text-red-500">Ticket not found</div>;

    const isAdmin = user?.role?.toLowerCase() === "admin" || user?.role?.toLowerCase() === "hr" || user?.role?.toLowerCase() === "org_admin" || user?.role?.toLowerCase() === "super_admin";

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors">
                <ArrowLeft size={18} /> Back to Helpdesk
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content: Ticket Info + Comments */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
                        <div className="flex items-start justify-between">
                            <h1 className="text-xl font-bold text-slate-900">{ticket.subject}</h1>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(ticket.status)}`}>
                                {ticket.status}
                            </span>
                        </div>
                        <p className="text-slate-600 whitespace-pre-wrap">{ticket.description}</p>
                        
                        {ticket.attachmentUrl && (
                            <div className="mt-4 p-4 border border-slate-100 bg-slate-50 rounded-xl">
                                <h4 className="text-sm font-semibold text-slate-700 mb-2">Attachment</h4>
                                {ticket.attachmentUrl.startsWith("data:image") ? (
                                    <img src={ticket.attachmentUrl} alt="Attachment" className="max-h-64 rounded-lg object-contain border border-slate-200" />
                                ) : (
                                    <a href={ticket.attachmentUrl} download="attachment" className="text-indigo-600 hover:underline text-sm font-medium">Download Attached File</a>
                                )}
                            </div>
                        )}

                        <div className="text-sm text-slate-400 pt-2 border-t border-slate-100">
                            Raised by {ticket.employee?.personalDetails?.firstName} {ticket.employee?.personalDetails?.lastName} • {new Date(ticket.createdAt).toLocaleString()}
                        </div>
                    </div>

                    {/* Comments Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
                        <div className="p-4 border-b border-slate-200 font-semibold text-slate-700">Discussion</div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                            {ticket.comments.length === 0 ? (
                                <div className="text-center text-slate-400 my-10">No comments yet. Start the conversation.</div>
                            ) : (
                                ticket.comments.map((msg, idx) => (
                                    <div key={idx} className={`flex gap-3 ${msg.user === (user?._id || user?.id) ? 'flex-row-reverse' : ''}`}>
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 flex-shrink-0">
                                            <User size={14} />
                                        </div>
                                        <div className={`max-w-[80%] rounded-xl p-3 ${msg.user === (user?._id || user?.id)
                                            ? 'bg-indigo-600 text-white rounded-tr-none'
                                            : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'}`}>
                                            <div className="text-xs opacity-70 mb-1 flex justify-between gap-4">
                                                <span>{msg.userName}</span>
                                                <span>{new Date(msg.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={bottomRef} />
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-white rounded-b-xl">
                            <div className="flex gap-2">
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Type your reply..."
                                    className="flex-1 resize-none border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none h-12 min-h-[48px] max-h-32"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendComment();
                                        }
                                    }}
                                />
                                <button
                                    onClick={handleSendComment}
                                    disabled={sending || !comment.trim()}
                                    className="p-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors self-end"
                                >
                                    {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Meta Info & Actions */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
                        <h3 className="font-semibold text-slate-900 border-b border-gray-100 pb-3">Ticket Details</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-slate-500 uppercase font-bold">Category</label>
                                <div className="text-slate-900">{ticket.category}</div>
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 uppercase font-bold">Priority</label>
                                <div className="flex items-center gap-2 mt-1">
                                    {ticket.priority === "High" ? <AlertCircle size={16} className="text-red-500" /> :
                                        ticket.priority === "Medium" ? <Clock size={16} className="text-yellow-500" /> :
                                            <CheckCircle size={16} className="text-blue-500" />}
                                    <span className="text-slate-900">{ticket.priority}</span>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 uppercase font-bold">Assigned To</label>
                                {isAdmin ? (
                                    <select
                                        value={ticket.assignedTo?._id || ""}
                                        onChange={(e) => handleAssignUpdate(e.target.value)}
                                        className="mt-1 w-full p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    >
                                        <option value="">Unassigned</option>
                                        {assignableUsers.map(u => (
                                            <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="text-slate-900 mt-1 font-medium">
                                        {ticket.assignedTo?.name || "Unassigned"}
                                    </div>
                                )}
                            </div>
                        </div>

                        {isAdmin && (
                            <div className="pt-4 border-t border-gray-100 space-y-3">
                                <label className="text-xs text-slate-500 uppercase font-bold">Update Status</label>
                                <div className="flex flex-wrap gap-2">
                                    {["Open", "In Progress", "Pending", "Resolved", "Closed"].map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => handleStatusUpdate(status)}
                                            disabled={updatingStatus || ticket.status === status}
                                            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all
                                                ${ticket.status === status
                                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-200'
                                                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'}`}
                                        >
                                            {status}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
