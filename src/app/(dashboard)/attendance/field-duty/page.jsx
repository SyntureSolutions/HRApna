"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin, Navigation, Clock, CheckCircle2, PlayCircle,
  StopCircle, Loader2, Battery, AlertCircle, RefreshCw,
  MessageSquare, ChevronDown, ChevronUp, Wifi, WifiOff
} from "lucide-react";

// ─── Activity type config ────────────────────────────────────────────────────
const ACTIVITY_TYPES = [
  { value: "duty_start", label: "🟢 Start Field Duty", color: "#10b981", bg: "#d1fae5" },
  { value: "checkin", label: "📍 Hourly Check-in", color: "#6366f1", bg: "#e0e7ff" },
  { value: "visit_start", label: "🏢 Reached Client", color: "#f59e0b", bg: "#fef3c7" },
  { value: "visit_end", label: "✅ Left Client Site", color: "#3b82f6", bg: "#dbeafe" },
  { value: "duty_end", label: "🔴 End Field Duty", color: "#ef4444", bg: "#fee2e2" },
];

// ─── Helper: Format time nicely ──────────────────────────────────────────────
function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", hour12: true
  });
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

// ─── GPS Status Badge ────────────────────────────────────────────────────────
function GpsBadge({ accuracy }) {
  if (!accuracy) return null;
  const isGood = accuracy <= 20;
  const isMed = accuracy <= 50;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
      background: isGood ? "#d1fae5" : isMed ? "#fef3c7" : "#fee2e2",
      color: isGood ? "#065f46" : isMed ? "#92400e" : "#991b1b"
    }}>
      <Navigation size={10} />
      ±{Math.round(accuracy)}m {isGood ? "Excellent" : isMed ? "Good" : "Poor"}
    </span>
  );
}

// ─── Single Log Item ─────────────────────────────────────────────────────────
function LogItem({ log, index }) {
  const activity = ACTIVITY_TYPES.find(a => a.value === log.activityType) || ACTIVITY_TYPES[1];
  return (
    <div style={{
      display: "flex", gap: 12, padding: "12px 0",
      borderBottom: "1px solid #f1f5f9"
    }}>
      {/* Timeline dot */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 32 }}>
        <div style={{
          width: 32, height: 32, borderRadius: "50%", background: activity.bg,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 700, color: activity.color, flexShrink: 0
        }}>{index + 1}</div>
        <div style={{ flex: 1, width: 2, background: "#e2e8f0", marginTop: 4 }} />
      </div>
      {/* Content */}
      <div style={{ flex: 1, paddingBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: activity.color }}>
            {activity.label}
          </span>
          <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap", marginLeft: 8 }}>
            {formatTime(log.recordedAt)}
          </span>
        </div>
        <div style={{ fontSize: 13, color: "#374151", marginTop: 2, fontWeight: 500 }}>
          📍 {log.locationName || "Location Recorded"}
        </div>
        {log.note && (
          <div style={{
            fontSize: 12, color: "#6b7280", marginTop: 4, padding: "4px 8px",
            background: "#f8fafc", borderRadius: 6, borderLeft: "3px solid #6366f1"
          }}>
            💬 {log.note}
          </div>
        )}
        <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
          {log.accuracy && <GpsBadge accuracy={log.accuracy} />}
          {log.batteryLevel && (
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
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
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
              background: "#dbeafe", color: "#1d4ed8", textDecoration: "none",
              display: "flex", alignItems: "center", gap: 4
            }}
          >
            🗺️ View Map
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function FieldDutyPage() {
  const [status, setStatus] = useState("idle"); // idle | locating | submitting | success | error
  const [selectedActivity, setSelectedActivity] = useState("checkin");
  const [note, setNote] = useState("");
  const [showNoteBox, setShowNoteBox] = useState(false);
  const [lastLocation, setLastLocation] = useState(null);
  const [todayLogs, setTodayLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [battery, setBattery] = useState(null);
  const [isOnline, setIsOnline] = useState(true);

  const today = new Date();
  const dutyActive = todayLogs.some(l => l.activityType === "duty_start") &&
    !todayLogs.some(l => l.activityType === "duty_end");

  // ─── Fetch battery level ─────────────────────────────────────────────────
  useEffect(() => {
    if (navigator.getBattery) {
      navigator.getBattery().then(b => {
        setBattery(Math.round(b.level * 100));
        b.addEventListener("levelchange", () => setBattery(Math.round(b.level * 100)));
      });
    }
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // ─── Load today's logs ───────────────────────────────────────────────────
  const loadTodayLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch("/api/field-tracking/log");
      const data = await res.json();
      if (data.success) setTodayLogs(data.logs || []);
    } catch (err) {
      console.error("Failed to load logs:", err);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => { loadTodayLogs(); }, [loadTodayLogs]);

  // ─── Main: Capture GPS and send to server ────────────────────────────────
  const handleCheckin = () => {
    if (!isOnline) {
      setErrorMessage("You are offline. Please connect to the internet and try again.");
      setStatus("error");
      return;
    }

    if (!navigator.geolocation) {
      setErrorMessage("Your browser does not support location access. Please use Chrome on Android.");
      setStatus("error");
      return;
    }

    setStatus("locating");
    setErrorMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        // GPS captured successfully
        const { latitude, longitude, accuracy } = position.coords;
        setStatus("submitting");

        try {
          const res = await fetch("/api/field-tracking/log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              latitude,
              longitude,
              accuracy,
              activityType: selectedActivity,
              note: note.trim(),
              batteryLevel: battery
            })
          });

          const data = await res.json();

          if (data.success) {
            setLastLocation(data.log);
            setStatus("success");
            setNote("");
            setShowNoteBox(false);
            // Refresh logs list
            await loadTodayLogs();
            // Reset to idle after 3 seconds
            setTimeout(() => setStatus("idle"), 3000);
          } else {
            throw new Error(data.error || "Failed to save location.");
          }
        } catch (err) {
          setErrorMessage(err.message);
          setStatus("error");
        }
      },
      (gpsError) => {
        // GPS error
        let msg = "Could not get your location. ";
        if (gpsError.code === 1) msg += "Please allow location permission in your browser settings.";
        else if (gpsError.code === 2) msg += "GPS signal not found. Try going outside or enabling mobile data.";
        else if (gpsError.code === 3) msg += "GPS timed out. Please try again.";
        setErrorMessage(msg);
        setStatus("error");
      },
      {
        enableHighAccuracy: true, // Uses real GPS satellite chip
        timeout: 15000,           // Wait up to 15 seconds
        maximumAge: 0             // Never use cached location
      }
    );
  };

  const getButtonConfig = () => {
    if (status === "locating") return { text: "Getting GPS...", icon: <Loader2 size={20} className="spin" />, disabled: true, bg: "#6366f1" };
    if (status === "submitting") return { text: "Saving...", icon: <Loader2 size={20} className="spin" />, disabled: true, bg: "#6366f1" };
    if (status === "success") return { text: "Location Saved! ✓", icon: <CheckCircle2 size={20} />, disabled: true, bg: "#10b981" };

    const act = ACTIVITY_TYPES.find(a => a.value === selectedActivity) || ACTIVITY_TYPES[1];
    return { text: act.label, icon: <MapPin size={20} />, disabled: false, bg: act.color };
  };

  const btnConfig = getButtonConfig();

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 30%, #4338ca 60%, #6366f1 100%)",
      padding: "0 0 80px 0",
      fontFamily: "'Inter', -apple-system, sans-serif"
    }}>
      {/* CSS for spinner */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .pulse { animation: pulse 2s ease-in-out infinite; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "24px 20px 0", color: "white" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Field Duty</h1>
            <p style={{ fontSize: 13, opacity: 0.75, margin: "4px 0 0" }}>{formatDate(today)}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
            {/* Online/Offline Indicator */}
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, opacity: 0.85 }}>
              {isOnline
                ? <><Wifi size={12} /> Online</>
                : <><WifiOff size={12} color="#fca5a5" /> Offline</>
              }
            </div>
            {/* Battery */}
            {battery !== null && (
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, opacity: 0.85 }}>
                <Battery size={12} /> {battery}%
              </div>
            )}
            {/* Duty Status */}
            <div style={{
              display: "flex", alignItems: "center", gap: 6, padding: "4px 10px",
              borderRadius: 999, fontSize: 12, fontWeight: 600,
              background: dutyActive ? "rgba(16,185,129,0.25)" : "rgba(255,255,255,0.15)",
              border: `1px solid ${dutyActive ? "rgba(16,185,129,0.5)" : "rgba(255,255,255,0.2)"}`
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: "50%",
                background: dutyActive ? "#10b981" : "#94a3b8"
              }} className={dutyActive ? "pulse" : ""} />
              {dutyActive ? "Duty Active" : "Off Duty"}
            </div>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div style={{
        margin: "24px 16px 0",
        background: "white",
        borderRadius: 20,
        padding: 20,
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
      }}>

        {/* Today's ping count */}
        <div style={{
          display: "flex", justifyContent: "space-around", padding: "0 0 16px",
          borderBottom: "1px solid #f1f5f9", marginBottom: 16
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#6366f1" }}>{todayLogs.length}</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Total Check-ins</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#10b981" }}>
              {todayLogs.filter(l => l.activityType === "duty_start").length > 0
                ? formatTime(todayLogs[0].recordedAt)
                : "—"}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Duty Started</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#f59e0b" }}>
              {todayLogs.filter(l => l.activityType === "duty_end").length > 0
                ? formatTime(todayLogs[todayLogs.length - 1].recordedAt)
                : "—"}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Duty Ended</div>
          </div>
        </div>

        {/* Activity Selector */}
        <div style={{ marginBottom: 14 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 8 }}>
            SELECT CHECK-IN TYPE
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {ACTIVITY_TYPES.map(act => (
              <button
                key={act.value}
                onClick={() => setSelectedActivity(act.value)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 14px", borderRadius: 10, border: "2px solid",
                  borderColor: selectedActivity === act.value ? act.color : "#e2e8f0",
                  background: selectedActivity === act.value ? act.bg : "white",
                  cursor: "pointer", transition: "all 0.15s",
                  fontSize: 13, fontWeight: selectedActivity === act.value ? 700 : 500,
                  color: selectedActivity === act.value ? act.color : "#374151"
                }}
              >
                {act.label}
                {selectedActivity === act.value && <CheckCircle2 size={16} color={act.color} />}
              </button>
            ))}
          </div>
        </div>

        {/* Note Box (optional) */}
        <div style={{ marginBottom: 14 }}>
          <button
            onClick={() => setShowNoteBox(!showNoteBox)}
            style={{
              display: "flex", alignItems: "center", gap: 6, background: "none",
              border: "none", cursor: "pointer", color: "#6366f1",
              fontSize: 13, fontWeight: 600, padding: 0
            }}
          >
            <MessageSquare size={14} />
            Add a note (optional)
            {showNoteBox ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showNoteBox && (
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="E.g. Reached ABC Corp office, meeting with Mr. Sharma..."
              maxLength={300}
              rows={2}
              style={{
                width: "100%", marginTop: 8, padding: "10px 12px",
                borderRadius: 10, border: "1px solid #e2e8f0",
                fontSize: 13, color: "#374151", resize: "vertical",
                outline: "none", fontFamily: "inherit", boxSizing: "border-box"
              }}
            />
          )}
        </div>

        {/* Error Message */}
        {status === "error" && (
          <div style={{
            display: "flex", gap: 8, padding: "10px 12px", borderRadius: 10,
            background: "#fee2e2", border: "1px solid #fca5a5", marginBottom: 14
          }}>
            <AlertCircle size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12, color: "#991b1b", margin: 0 }}>{errorMessage}</p>
          </div>
        )}

        {/* Success Message */}
        {status === "success" && lastLocation && (
          <div style={{
            display: "flex", gap: 8, padding: "10px 12px", borderRadius: 10,
            background: "#d1fae5", border: "1px solid #6ee7b7", marginBottom: 14
          }}>
            <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ fontSize: 12, color: "#065f46", margin: 0, fontWeight: 600 }}>
                Location saved successfully!
              </p>
              <p style={{ fontSize: 11, color: "#065f46", margin: "2px 0 0" }}>
                📍 {lastLocation.locationName}
              </p>
            </div>
          </div>
        )}

        {/* Main Check-in Button */}
        <button
          onClick={handleCheckin}
          disabled={btnConfig.disabled}
          style={{
            width: "100%", padding: "16px", borderRadius: 14,
            background: btnConfig.bg, border: "none", color: "white",
            fontSize: 16, fontWeight: 700, cursor: btnConfig.disabled ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            opacity: btnConfig.disabled ? 0.85 : 1,
            boxShadow: `0 8px 24px ${btnConfig.bg}55`,
            transition: "all 0.2s"
          }}
        >
          {btnConfig.icon}
          {btnConfig.text}
        </button>

        <p style={{
          textAlign: "center", fontSize: 11, color: "#94a3b8", marginTop: 10, marginBottom: 0
        }}>
          🛰️ Uses your phone's GPS chip. Accurate within 5–15 metres.
        </p>
      </div>

      {/* Today's Log Timeline */}
      <div style={{
        margin: "16px 16px 0",
        background: "white",
        borderRadius: 20,
        padding: 20,
        boxShadow: "0 8px 32px rgba(0,0,0,0.15)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", margin: 0 }}>
            Today's Location History
          </h2>
          <button
            onClick={loadTodayLogs}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#6366f1", display: "flex", alignItems: "center", gap: 4,
              fontSize: 12, fontWeight: 600
            }}
          >
            <RefreshCw size={13} className={loadingLogs ? "spin" : ""} />
            Refresh
          </button>
        </div>

        {loadingLogs ? (
          <div style={{ textAlign: "center", padding: "20px 0", color: "#94a3b8" }}>
            <Loader2 size={24} className="spin" style={{ margin: "0 auto 8px", display: "block" }} />
            <p style={{ fontSize: 13, margin: 0 }}>Loading today's logs...</p>
          </div>
        ) : todayLogs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "24px 0", color: "#94a3b8" }}>
            <MapPin size={36} style={{ margin: "0 auto 8px", display: "block", opacity: 0.3 }} />
            <p style={{ fontSize: 14, fontWeight: 600, margin: "0 0 4px" }}>No check-ins yet today</p>
            <p style={{ fontSize: 12, margin: 0 }}>Tap "Start Field Duty" when you begin your field work.</p>
          </div>
        ) : (
          <div>
            {todayLogs.map((log, index) => (
              <LogItem key={log._id} log={log} index={index} />
            ))}
            <div style={{
              marginTop: 8, padding: "10px 12px", borderRadius: 10,
              background: "#f8fafc", textAlign: "center",
              fontSize: 12, color: "#64748b"
            }}>
              {todayLogs.length} location{todayLogs.length !== 1 ? "s" : ""} recorded today
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
