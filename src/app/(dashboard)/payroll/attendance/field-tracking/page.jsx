"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin, Users, Calendar, Search, Clock, Navigation,
  Download, RefreshCw, Eye, Battery, ChevronDown,
  AlertCircle, CheckCircle2, Loader2, TrendingUp,
  Building2, User, FileText, Camera, X, ExternalLink
} from "lucide-react";

// ─── Activity config ─────────────────────────────────────────────────────────
const ACTIVITY_CONFIG = {
  duty_start: { label: "Duty Start", color: "#10b981", bg: "#d1fae5", emoji: "🟢" },
  duty_end: { label: "Duty End", color: "#ef4444", bg: "#fee2e2", emoji: "🔴" },
  checkin: { label: "Check-in", color: "#8F2BFF", bg: "#EBDCFF", emoji: "📍" },
  visit_start: { label: "Reached Client", color: "#f59e0b", bg: "#fef3c7", emoji: "🏢" },
  visit_end: { label: "Left Client", color: "#3b82f6", bg: "#dbeafe", emoji: "✅" },
  periodic_ping: { label: "Auto Ping", color: "#8b5cf6", bg: "#ede9fe", emoji: "🛰️" },
};

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", hour12: true
  });
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric"
  });
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color }) {
  return (
    <div style={{
      background: "white", borderRadius: 16, padding: "16px 20px",
      border: "1px solid #f1f5f9", boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          {React.cloneElement(icon, { size: 18, color })}
        </div>
        <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: "#1e293b" }}>{value}</div>
    </div>
  );
}

// ─── Location Log Row ─────────────────────────────────────────────────────────
function LocationRow({ log, index, isLast, onPhotoClick }) {
  const act = ACTIVITY_CONFIG[log.activityType] || ACTIVITY_CONFIG.checkin;
  return (
    <div style={{ display: "flex", gap: 16, padding: "16px 0" }}>
      {/* Timeline */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 40 }}>
        <div style={{
          width: 40, height: 40, borderRadius: "50%", background: act.bg, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, border: `2px solid ${act.color}30`
        }}>
          {act.emoji}
        </div>
        {!isLast && <div style={{ flex: 1, width: 2, background: "#e2e8f0", marginTop: 6 }} />}
      </div>

      {/* Content */}
      <div style={{ flex: 1, paddingBottom: isLast ? 0 : 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{
              fontSize: 12, fontWeight: 700, color: act.color,
              background: act.bg, padding: "2px 8px", borderRadius: 999
            }}>
              {act.label}
            </span>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>
              #{index + 1}
            </span>
            {/* Client Badge */}
            {log.clientName && (
              <span style={{
                fontSize: 12, fontWeight: 700, color: "#854d0e",
                background: "#fef08a", padding: "2px 10px", borderRadius: 6,
                display: "inline-flex", alignItems: "center", gap: 4
              }}>
                <Building2 size={12} /> {log.clientName}
                {log.contactPerson && (
                  <span style={{ fontWeight: 500, color: "#a16207" }}>
                    • Met: {log.contactPerson}
                  </span>
                )}
              </span>
            )}
          </div>
          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>
            <Clock size={11} style={{ marginRight: 3, verticalAlign: "middle" }} />
            {formatTime(log.recordedAt)}
          </span>
        </div>

        {/* Location Name & Full Address */}
        <div style={{ marginTop: 6 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>
            <MapPin size={13} color="#8F2BFF" style={{ marginRight: 4, verticalAlign: "middle" }} />
            {log.locationName || "Location Recorded"}
          </div>
          {log.fullAddress && (
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2, paddingLeft: 18 }}>
              {log.fullAddress.split(",").slice(0, 4).join(", ")}
            </div>
          )}
        </div>

        {/* Discussion / Meeting Notes */}
        {log.discussionNotes && (
          <div style={{
            marginTop: 8, fontSize: 12, color: "#1e293b",
            background: "#fefce8", border: "1px solid #fef08a",
            padding: "10px 14px", borderRadius: 10
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "#854d0e", marginBottom: 3 }}>
              <FileText size={12} /> Client Discussion Notes:
            </div>
            <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
              {log.discussionNotes}
            </p>
          </div>
        )}

        {/* General Note */}
        {log.note && !log.discussionNotes && (
          <div style={{
            marginTop: 6, fontSize: 12, color: "#6b7280",
            background: "#f8fafc", padding: "6px 10px", borderRadius: 8,
            borderLeft: "3px solid #8F2BFF"
          }}>
            💬 {log.note}
          </div>
        )}

        {/* Geotagged Photo Proof Thumbnail */}
        {log.photoUrl && (
          <div style={{ marginTop: 10 }}>
            <button
              onClick={() => onPhotoClick(log.photoUrl, log)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "6px 12px", borderRadius: 8, border: "1.5px solid #eab308",
                background: "#fef9c3", color: "#854d0e", cursor: "pointer",
                fontSize: 12, fontWeight: 700, transition: "all 0.15s"
              }}
            >
              <img
                src={log.photoUrl}
                alt="Proof"
                style={{ width: 28, height: 28, borderRadius: 6, objectFit: "cover" }}
              />
              <Camera size={14} color="#854d0e" />
              <span>View Geotagged Photo Proof</span>
              <Eye size={12} color="#a16207" />
            </button>
          </div>
        )}

        {/* Badges / Links */}
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
          {log.accuracy && (
            <span style={{
              fontSize: 11, padding: "2px 8px", borderRadius: 999, fontWeight: 600,
              background: log.accuracy <= 20 ? "#d1fae5" : log.accuracy <= 50 ? "#fef3c7" : "#fee2e2",
              color: log.accuracy <= 20 ? "#065f46" : log.accuracy <= 50 ? "#92400e" : "#991b1b",
              display: "flex", alignItems: "center", gap: 4
            }}>
              <Navigation size={10} /> ±{Math.round(log.accuracy)}m
            </span>
          )}
          {log.batteryLevel != null && (
            <span style={{
              fontSize: 11, padding: "2px 8px", borderRadius: 999, fontWeight: 600,
              background: "#f1f5f9", color: "#475569",
              display: "flex", alignItems: "center", gap: 4
            }}>
              <Battery size={10} /> {log.batteryLevel}%
            </span>
          )}
          <a
            href={log.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: 11, padding: "2px 10px", borderRadius: 999, fontWeight: 600,
              background: "#dbeafe", color: "#1d4ed8", textDecoration: "none",
              display: "flex", alignItems: "center", gap: 4
            }}
          >
            🗺️ View on Map
          </a>
          <span style={{
            fontSize: 10, color: "#94a3b8",
            display: "flex", alignItems: "center", gap: 2
          }}>
            {log.latitude?.toFixed(5)}, {log.longitude?.toFixed(5)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN HR DASHBOARD ────────────────────────────────────────────────────────
export default function FieldTrackingDashboard() {
  const today = new Date().toISOString().split("T")[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [searchEmp, setSearchEmp] = useState("");
  const [error, setError] = useState("");

  // Photo modal
  const [lightboxImage, setLightboxImage] = useState(null);
  const [lightboxLog, setLightboxLog] = useState(null);

  // ─── Load employee list who have field logs on selected date ─────────────
  const loadEmployees = useCallback(async () => {
    setLoadingEmployees(true);
    setError("");
    try {
      const res = await fetch(`/api/field-tracking/employees?date=${selectedDate}`);
      const data = await res.json();
      if (data.success) {
        setEmployees(data.employees || []);
        if (data.employees?.length > 0 && !selectedEmployee) {
          setSelectedEmployee(data.employees[0]);
        }
      }
    } catch (err) {
      setError("Failed to load employees.");
    } finally {
      setLoadingEmployees(false);
    }
  }, [selectedDate]);

  // ─── Load logs for selected employee and date ────────────────────────────
  const loadLogs = useCallback(async () => {
    if (!selectedEmployee) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/field-tracking/history?employeeId=${selectedEmployee._id}&date=${selectedDate}`
      );
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      } else {
        setError(data.error || "Failed to load logs.");
      }
    } catch (err) {
      setError("Failed to load field tracking data.");
    } finally {
      setLoading(false);
    }
  }, [selectedEmployee, selectedDate]);

  useEffect(() => { loadEmployees(); }, [loadEmployees]);
  useEffect(() => { loadLogs(); }, [loadLogs]);

  // ─── Derived stats ────────────────────────────────────────────────────────
  const dutyStart = logs.find(l => l.activityType === "duty_start");
  const dutyEnd = logs.find(l => l.activityType === "duty_end");
  const clientVisits = logs.filter(l => l.activityType === "visit_start" || Boolean(l.clientName)).length;

  const filteredEmployees = employees.filter(emp => {
    const name = `${emp.personalDetails?.firstName} ${emp.personalDetails?.lastName}`.toLowerCase();
    return name.includes(searchEmp.toLowerCase()) || emp.employeeId?.toLowerCase().includes(searchEmp.toLowerCase());
  });

  // ─── Export CSV ───────────────────────────────────────────────────────────
  const exportCSV = () => {
    if (!logs.length) return;
    const empName = selectedEmployee
      ? `${selectedEmployee.personalDetails?.firstName} ${selectedEmployee.personalDetails?.lastName}`
      : "Employee";
    const rows = [
      [
        "#",
        "Time",
        "Activity",
        "Client Name",
        "Contact Person",
        "Discussion Notes",
        "Location",
        "Full Address",
        "Latitude",
        "Longitude",
        "Accuracy (m)",
        "Battery %",
        "General Note",
        "Photo Proof URL",
        "Google Maps Link"
      ],
      ...logs.map((log, i) => [
        i + 1,
        formatTime(log.recordedAt),
        ACTIVITY_CONFIG[log.activityType]?.label || log.activityType,
        log.clientName || "",
        log.contactPerson || "",
        (log.discussionNotes || "").replace(/[\r\n]+/g, " "),
        log.locationName || "",
        log.fullAddress || "",
        log.latitude?.toFixed(6) || "",
        log.longitude?.toFixed(6) || "",
        log.accuracy ? Math.round(log.accuracy) : "",
        log.batteryLevel != null ? log.batteryLevel : "",
        (log.note || "").replace(/[\r\n]+/g, " "),
        log.photoUrl || "",
        log.googleMapsUrl || ""
      ])
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `field-tracking-${empName.replace(/\s+/g, "-")}-${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at top right, #F5EEFF 0%, #ffffff 50%, #f8fafc 100%)",
      padding: "24px 24px 60px",
      fontFamily: "'Inter', -apple-system, sans-serif"
    }}>
      {/* CSS */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, background: "#F5EEFF",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <MapPin size={22} color="#8F2BFF" />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", margin: 0 }}>
                Field Tracking Dashboard
              </h1>
              <p style={{ fontSize: 13, color: "#64748b", margin: "2px 0 0" }}>
                Monitor real-time GPS locations, client visit discussions & geotagged photo proofs
              </p>
            </div>
          </div>

          {/* Date Picker */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Calendar size={16} color="#8F2BFF" />
            <input
              type="date"
              value={selectedDate}
              onChange={e => {
                setSelectedDate(e.target.value);
                setSelectedEmployee(null);
                setLogs([]);
              }}
              max={today}
              style={{
                padding: "8px 12px", borderRadius: 10, border: "1px solid #e2e8f0",
                fontSize: 13, color: "#374151", fontFamily: "inherit",
                background: "white", cursor: "pointer"
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20, alignItems: "start" }}>

        {/* Left Panel: Employee List */}
        <div style={{
          background: "white", borderRadius: 16, border: "1px solid #f1f5f9",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden"
        }}>
          <div style={{ padding: "16px", borderBottom: "1px solid #f1f5f9" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <Users size={14} color="#8F2BFF" />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>
                FIELD EMPLOYEES ({employees.length})
              </span>
              {loadingEmployees && <Loader2 size={12} color="#8F2BFF" className="spin" />}
            </div>
            <div style={{ position: "relative" }}>
              <Search size={13} color="#94a3b8" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
              <input
                type="text"
                placeholder="Search employee..."
                value={searchEmp}
                onChange={e => setSearchEmp(e.target.value)}
                style={{
                  width: "100%", padding: "7px 10px 7px 30px",
                  borderRadius: 8, border: "1px solid #e2e8f0",
                  fontSize: 12, color: "#374151", fontFamily: "inherit",
                  background: "#f8fafc", boxSizing: "border-box", outline: "none"
                }}
              />
            </div>
          </div>

          <div style={{ maxHeight: 500, overflowY: "auto" }}>
            {filteredEmployees.length === 0 && !loadingEmployees ? (
              <div style={{ padding: "24px 16px", textAlign: "center" }}>
                <MapPin size={28} style={{ display: "block", margin: "0 auto 8px", opacity: 0.2 }} />
                <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>
                  No field employees found for {formatDate(selectedDate)}
                </p>
              </div>
            ) : (
              filteredEmployees.map(emp => {
                const isSelected = selectedEmployee?._id === emp._id;
                const fullName = `${emp.personalDetails?.firstName || ""} ${emp.personalDetails?.lastName || ""}`.trim();
                return (
                  <button
                    key={emp._id}
                    onClick={() => setSelectedEmployee(emp)}
                    style={{
                      width: "100%", padding: "12px 16px",
                      background: isSelected ? "#F5EEFF" : "transparent",
                      border: "none", borderLeft: `3px solid ${isSelected ? "#8F2BFF" : "transparent"}`,
                      cursor: "pointer", textAlign: "left", transition: "all 0.15s"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: "50%",
                        background: isSelected ? "#8F2BFF" : "#e2e8f0",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: isSelected ? "white" : "#64748b",
                        fontSize: 12, fontWeight: 700, flexShrink: 0
                      }}>
                        {fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: isSelected ? "#8F2BFF" : "#1e293b" }}>
                          {fullName}
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>
                          {emp.employeeId} • {emp.jobDetails?.department || ""}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Tracking Details */}
        <div>
          {!selectedEmployee ? (
            <div style={{
              background: "white", borderRadius: 16, border: "1px solid #f1f5f9",
              padding: "60px 24px", textAlign: "center",
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)"
            }}>
              <MapPin size={48} style={{ display: "block", margin: "0 auto 12px", opacity: 0.15 }} />
              <h3 style={{ fontSize: 15, fontWeight: 600, color: "#94a3b8", margin: "0 0 8px" }}>
                Select an employee
              </h3>
              <p style={{ fontSize: 13, color: "#cbd5e1", margin: 0 }}>
                Choose an employee from the left panel to view their field tracking history.
              </p>
            </div>
          ) : (
            <>
              {/* Employee Header */}
              <div style={{
                background: "white", borderRadius: 16, border: "1px solid #f1f5f9",
                padding: "16px 20px", marginBottom: 16,
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10
              }}>
                <div>
                  <h2 style={{ fontSize: 17, fontWeight: 800, color: "#1e293b", margin: 0 }}>
                    {selectedEmployee.personalDetails?.firstName} {selectedEmployee.personalDetails?.lastName}
                  </h2>
                  <p style={{ fontSize: 12, color: "#64748b", margin: "2px 0 0" }}>
                    {selectedEmployee.employeeId} • {selectedEmployee.jobDetails?.designation} • {selectedEmployee.jobDetails?.department}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={loadLogs}
                    style={{
                      display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
                      borderRadius: 8, border: "1px solid #e2e8f0", background: "white",
                      fontSize: 12, fontWeight: 600, color: "#8F2BFF", cursor: "pointer"
                    }}
                  >
                    <RefreshCw size={13} className={loading ? "spin" : ""} /> Refresh
                  </button>
                  <button
                    onClick={exportCSV}
                    disabled={!logs.length}
                    style={{
                      display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
                      borderRadius: 8, border: "none", background: logs.length ? "#8F2BFF" : "#e2e8f0",
                      fontSize: 12, fontWeight: 600, color: logs.length ? "white" : "#94a3b8",
                      cursor: logs.length ? "pointer" : "not-allowed"
                    }}
                  >
                    <Download size={13} /> Export CSV
                  </button>
                </div>
              </div>

              {/* Stats Row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
                <StatCard icon={<MapPin />} label="Total Check-ins" value={logs.length} color="#8F2BFF" />
                <StatCard icon={<Clock />} label="Duty Start" value={dutyStart ? formatTime(dutyStart.recordedAt) : "—"} color="#10b981" />
                <StatCard icon={<Clock />} label="Duty End" value={dutyEnd ? formatTime(dutyEnd.recordedAt) : "—"} color="#ef4444" />
                <StatCard icon={<TrendingUp />} label="Client Visits" value={clientVisits} color="#f59e0b" />
              </div>

              {/* Error */}
              {error && (
                <div style={{
                  display: "flex", gap: 8, padding: "12px 16px", borderRadius: 12,
                  background: "#fee2e2", border: "1px solid #fca5a5", marginBottom: 16
                }}>
                  <AlertCircle size={16} color="#dc2626" />
                  <p style={{ fontSize: 13, color: "#991b1b", margin: 0 }}>{error}</p>
                </div>
              )}

              {/* Timeline */}
              <div style={{
                background: "white", borderRadius: 16, border: "1px solid #f1f5f9",
                padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)"
              }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#374151", margin: "0 0 16px" }}>
                  📍 Field Location & Visit Timeline — {formatDate(selectedDate)}
                </h3>

                {loading ? (
                  <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
                    <Loader2 size={28} className="spin" style={{ display: "block", margin: "0 auto 10px" }} />
                    <p style={{ fontSize: 13, margin: 0 }}>Loading tracking data...</p>
                  </div>
                ) : logs.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0" }}>
                    <MapPin size={40} style={{ display: "block", margin: "0 auto 12px", opacity: 0.2 }} />
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8", margin: "0 0 6px" }}>
                      No field activity found
                    </p>
                    <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0 }}>
                      This employee has not recorded any location check-ins on {formatDate(selectedDate)}.
                    </p>
                  </div>
                ) : (
                  <div>
                    {logs.map((log, index) => (
                      <LocationRow
                        key={log._id}
                        log={log}
                        index={index}
                        isLast={index === logs.length - 1}
                        onPhotoClick={(url, l) => {
                          setLightboxImage(url);
                          setLightboxLog(l);
                        }}
                      />
                    ))}
                    <div style={{
                      marginTop: 8, padding: "10px 14px", borderRadius: 10,
                      background: "#f8fafc", display: "flex", alignItems: "center", gap: 8,
                      fontSize: 12, color: "#64748b"
                    }}>
                      <CheckCircle2 size={14} color="#10b981" />
                      {logs.length} location entries recorded on this date.
                      {dutyStart && dutyEnd && (
                        <span style={{ marginLeft: 4 }}>
                          Field duty: {formatTime(dutyStart.recordedAt)} → {formatTime(dutyEnd.recordedAt)}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ─── HR FULL-SCREEN LIGHTBOX MODAL FOR GEOTAGGED PHOTO ───────────── */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(15,23,42,0.85)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 20
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "white", borderRadius: 18, overflow: "hidden",
              maxWidth: 620, width: "100%", boxShadow: "0 25px 60px rgba(0,0,0,0.5)"
            }}
          >
            {/* Modal Header */}
            <div style={{
              padding: "14px 18px", display: "flex", justifyContent: "space-between",
              alignItems: "center", borderBottom: "1px solid #f1f5f9"
            }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 800, color: "#1e293b", display: "flex", alignItems: "center", gap: 6 }}>
                  <Camera size={16} color="#ca8a04" />
                  Geotagged Photo Proof of Visit
                </span>
                <span style={{ fontSize: 11, color: "#64748b", display: "block", marginTop: 2 }}>
                  Captured live with hardware GPS coordinates
                </span>
              </div>
              <button
                onClick={() => setLightboxImage(null)}
                style={{
                  background: "#f1f5f9", border: "none", borderRadius: 8,
                  padding: "6px 10px", cursor: "pointer", color: "#64748b"
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Image */}
            <div style={{ background: "#0f172a", textAlign: "center" }}>
              <img
                src={lightboxImage}
                alt="Geotagged Proof"
                style={{ width: "100%", maxHeight: "60vh", objectFit: "contain", display: "block" }}
              />
            </div>

            {/* Modal Details Footer */}
            {lightboxLog && (
              <div style={{ padding: "16px 18px", background: "#f8fafc", borderTop: "1px solid #f1f5f9" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 12 }}>
                  <div>
                    <span style={{ color: "#64748b", display: "block", fontSize: 11 }}>Client / Site:</span>
                    <strong style={{ color: "#1e293b" }}>{lightboxLog.clientName || "Field Site"}</strong>
                    {lightboxLog.contactPerson && (
                      <span style={{ color: "#475569", display: "block", fontSize: 11 }}>
                        Met: {lightboxLog.contactPerson}
                      </span>
                    )}
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block", fontSize: 11 }}>Recorded At:</span>
                    <strong style={{ color: "#1e293b" }}>{formatTime(lightboxLog.recordedAt)}</strong>
                    <span style={{ color: "#475569", display: "block", fontSize: 11 }}>
                      {formatDate(lightboxLog.recordedAt)}
                    </span>
                  </div>
                </div>

                {lightboxLog.discussionNotes && (
                  <div style={{
                    marginTop: 10, padding: "8px 12px", borderRadius: 8,
                    background: "#fefce8", border: "1px solid #fef08a", fontSize: 12
                  }}>
                    <strong style={{ color: "#854d0e", display: "block", marginBottom: 2 }}>
                      📝 Discussion Notes:
                    </strong>
                    <span style={{ color: "#1e293b" }}>{lightboxLog.discussionNotes}</span>
                  </div>
                )}

                <div style={{
                  marginTop: 12, display: "flex", justifyContent: "space-between",
                  alignItems: "center", flexWrap: "wrap", gap: 8, paddingTop: 10,
                  borderTop: "1px solid #e2e8f0"
                }}>
                  <div style={{ fontSize: 11, color: "#64748b" }}>
                    📍 {lightboxLog.locationName || `${lightboxLog.latitude}, ${lightboxLog.longitude}`}
                  </div>
                  <a
                    href={lightboxLog.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "6px 12px", borderRadius: 8, background: "#8F2BFF",
                      color: "white", fontSize: 11, fontWeight: 700, textDecoration: "none"
                    }}
                  >
                    <ExternalLink size={12} /> Open in Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
