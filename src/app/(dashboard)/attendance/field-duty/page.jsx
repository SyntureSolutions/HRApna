"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  MapPin, Navigation, Clock, CheckCircle2, PlayCircle,
  StopCircle, Loader2, Battery, AlertCircle, RefreshCw,
  MessageSquare, ChevronDown, ChevronUp, Wifi, WifiOff,
  Camera, Image as ImageIcon, X, Building2, User, FileText,
  Eye, ExternalLink
} from "lucide-react";

// ─── Activity type config ────────────────────────────────────────────────────
const ACTIVITY_TYPES = [
  { value: "duty_start", label: "🟢 Start Field Duty", color: "#10b981", bg: "#d1fae5" },
  { value: "checkin", label: "📍 Hourly Check-in", color: "#6366f1", bg: "#e0e7ff" },
  { value: "visit_start", label: "🏢 Reached Client", color: "#f59e0b", bg: "#fef3c7" },
  { value: "visit_end", label: "✅ Left Client Site", color: "#3b82f6", bg: "#dbeafe" },
  { value: "duty_end", label: "🔴 End Field Duty", color: "#ef4444", bg: "#fee2e2" },
];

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
      ±{Math.round(accuracy)}m {isGood ? "High Accuracy" : isMed ? "Good" : "Approx"}
    </span>
  );
}

// ─── Helper: Draw Geotag Watermark onto Image Canvas ──────────────────────────
async function createGeotaggedImage(file, { latitude, longitude, clientName, locationName }) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        // Constrain max resolution for fast mobile upload (~1000px)
        const maxDim = 1000;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // Watermark Banner at bottom
        const bannerHeight = Math.max(75, Math.round(height * 0.14));
        ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
        ctx.fillRect(0, height - bannerHeight, width, bannerHeight);

        // Watermark Accent line
        ctx.fillStyle = "#6366f1";
        ctx.fillRect(0, height - bannerHeight, width, 3);

        // Watermark Text
        const baseFontSize = Math.max(13, Math.round(bannerHeight * 0.22));
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${baseFontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

        const now = new Date();
        const dateStr = now.toLocaleDateString("en-IN", {
          day: "2-digit", month: "short", year: "numeric",
          hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
        });

        const line1 = clientName ? `🏢 ${clientName}` : `📍 Field Site Visit`;
        ctx.fillText(line1, 14, height - bannerHeight + baseFontSize + 8);

        ctx.font = `${Math.round(baseFontSize * 0.88)}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.fillStyle = "#cbd5e1";
        const coordsText = latitude && longitude
          ? `🛰️ GPS: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          : `🛰️ GPS Geotagged`;
        ctx.fillText(`${coordsText} | 🕒 ${dateStr}`, 14, height - bannerHeight + (baseFontSize * 2) + 12);

        if (locationName) {
          ctx.fillStyle = "#94a3b8";
          ctx.font = `${Math.round(baseFontSize * 0.78)}px -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillText(`📍 ${locationName.slice(0, 55)}`, 14, height - bannerHeight + (baseFontSize * 3) + 16);
        }

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ─── Single Log Item in Employee Timeline ────────────────────────────────────
function LogItem({ log, index, onImageClick }) {
  const activity = ACTIVITY_TYPES.find(a => a.value === log.activityType) || ACTIVITY_TYPES[1];
  return (
    <div style={{
      display: "flex", gap: 12, padding: "14px 0",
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
      <div style={{ flex: 1, paddingBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: activity.color }}>
            {activity.label}
          </span>
          <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>
            <Clock size={11} style={{ marginRight: 3, verticalAlign: "middle" }} />
            {formatTime(log.recordedAt)}
          </span>
        </div>

        {/* Client Name Badge */}
        {log.clientName && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            marginTop: 4, padding: "3px 9px", borderRadius: 6,
            background: "#fef3c7", color: "#92400e", fontSize: 12, fontWeight: 700
          }}>
            <Building2 size={12} /> {log.clientName}
            {log.contactPerson && (
              <span style={{ fontWeight: 500, color: "#b45309" }}>• {log.contactPerson}</span>
            )}
          </div>
        )}

        {/* Location Name */}
        <div style={{ fontSize: 13, color: "#374151", marginTop: 4, fontWeight: 500 }}>
          📍 {log.locationName || "Location Recorded"}
        </div>

        {/* Discussion / Meeting Notes */}
        {log.discussionNotes && (
          <div style={{
            fontSize: 12, color: "#334155", marginTop: 6, padding: "8px 10px",
            background: "#f8fafc", borderRadius: 8, borderLeft: "3px solid #f59e0b"
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#b45309", marginBottom: 2 }}>
              📝 Discussion Summary:
            </div>
            {log.discussionNotes}
          </div>
        )}

        {/* General Note */}
        {log.note && !log.discussionNotes && (
          <div style={{
            fontSize: 12, color: "#6b7280", marginTop: 4, padding: "4px 8px",
            background: "#f8fafc", borderRadius: 6, borderLeft: "3px solid #6366f1"
          }}>
            💬 {log.note}
          </div>
        )}

        {/* Photo Proof Preview (if attached) */}
        {log.photoUrl && (
          <div style={{ marginTop: 8 }}>
            <button
              onClick={() => onImageClick(log.photoUrl, log)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "4px 10px", borderRadius: 8, border: "1px solid #cbd5e1",
                background: "#f8fafc", cursor: "pointer", fontSize: 11, fontWeight: 600, color: "#475569"
              }}
            >
              <img
                src={log.photoUrl}
                alt="Proof"
                style={{ width: 22, height: 22, borderRadius: 4, objectFit: "cover" }}
              />
              <Camera size={12} color="#6366f1" /> View Geotagged Photo
            </button>
          </div>
        )}

        {/* Badges / Links */}
        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
          {log.accuracy && <GpsBadge accuracy={log.accuracy} />}
          {log.batteryLevel != null && (
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
              background: "#f1f5f9", color: "#475569", display: "flex", alignItems: "center", gap: 4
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

  // Client Visit specific state
  const [clientName, setClientName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [discussionNotes, setDiscussionNotes] = useState("");
  const [recentClients, setRecentClients] = useState([]);

  // Photo Geotagging state
  const [photoPreview, setPhotoPreview] = useState(null); // base64
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  // Lightbox modal for viewing photos
  const [lightboxImage, setLightboxImage] = useState(null);
  const [lightboxLog, setLightboxLog] = useState(null);

  const [lastLocation, setLastLocation] = useState(null);
  const [todayLogs, setTodayLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [battery, setBattery] = useState(null);
  const [isOnline, setIsOnline] = useState(true);

  const today = new Date();
  const dutyActive = todayLogs.some(l => l.activityType === "duty_start") &&
    !todayLogs.some(l => l.activityType === "duty_end");

  const isClientVisit = selectedActivity === "visit_start" || selectedActivity === "visit_end";

  // ─── Fetch battery level ─────────────────────────────────────────────────
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.getBattery) {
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

  // ─── Load today's logs & recent clients ──────────────────────────────────
  const loadTodayLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch("/api/field-tracking/log");
      const data = await res.json();
      if (data.success) {
        setTodayLogs(data.logs || []);
        if (data.recentClients) {
          setRecentClients(data.recentClients);
        }
      }
    } catch (err) {
      console.error("Failed to load logs:", err);
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => { loadTodayLogs(); }, [loadTodayLogs]);

  // ─── Handle Photo Selection & Watermarking ──────────────────────────────
  const handlePhotoCapture = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessingPhoto(true);
    setErrorMessage("");

    try {
      // Try to get quick GPS coordinates for the photo watermark
      let coords = { latitude: 0, longitude: 0 };
      if (navigator.geolocation) {
        try {
          coords = await new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
              pos => resolve(pos.coords),
              () => resolve({ latitude: 0, longitude: 0 }),
              { timeout: 5000, enableHighAccuracy: true }
            );
          });
        } catch {}
      }

      const watermarked = await createGeotaggedImage(file, {
        latitude: coords.latitude || 0,
        longitude: coords.longitude || 0,
        clientName: clientName.trim(),
        locationName: ""
      });

      setPhotoPreview(watermarked);
    } catch (err) {
      console.error("Photo processing error:", err);
      setErrorMessage("Could not process photo. Please try again.");
    } finally {
      setProcessingPhoto(false);
      // Reset input value so same photo can be re-selected if desired
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ─── Main: Capture GPS and Submit ─────────────────────────────────────────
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

    // Validation for Reached Client
    if (selectedActivity === "visit_start" && !clientName.trim()) {
      setErrorMessage("Please enter or select the Client / Company Name.");
      setStatus("error");
      return;
    }

    setStatus("locating");
    setErrorMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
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
              clientName: clientName.trim(),
              contactPerson: contactPerson.trim(),
              discussionNotes: discussionNotes.trim(),
              photo: photoPreview || undefined,
              note: note.trim(),
              batteryLevel: battery
            })
          });

          const data = await res.json();

          if (data.success) {
            setLastLocation(data.log);
            setStatus("success");

            // Reset form fields
            setNote("");
            setShowNoteBox(false);
            setDiscussionNotes("");
            setContactPerson("");
            setPhotoPreview(null);
            if (selectedActivity === "visit_start") {
              // Pre-select Left Client Site for next checkin
              setSelectedActivity("visit_end");
            } else {
              setClientName("");
              setSelectedActivity("checkin");
            }

            // Refresh logs list
            await loadTodayLogs();
            setTimeout(() => setStatus("idle"), 3500);
          } else {
            throw new Error(data.error || "Failed to save location.");
          }
        } catch (err) {
          setErrorMessage(err.message);
          setStatus("error");
        }
      },
      (gpsError) => {
        let msg = "Could not get your location. ";
        if (gpsError.code === 1) msg += "Please allow location permission in your browser settings.";
        else if (gpsError.code === 2) msg += "GPS signal not found. Try going outside or enabling mobile data.";
        else if (gpsError.code === 3) msg += "GPS timed out. Please try again.";
        setErrorMessage(msg);
        setStatus("error");
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const getButtonConfig = () => {
    if (status === "locating") return { text: "Getting GPS...", icon: <Loader2 size={20} className="spin" />, disabled: true, bg: "#6366f1" };
    if (status === "submitting") return { text: "Saving & Uploading...", icon: <Loader2 size={20} className="spin" />, disabled: true, bg: "#6366f1" };
    if (status === "success") return { text: "Location Recorded! ✓", icon: <CheckCircle2 size={20} />, disabled: true, bg: "#10b981" };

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
      {/* CSS */}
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
            <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Field Duty Tracker</h1>
            <p style={{ fontSize: 13, opacity: 0.75, margin: "4px 0 0" }}>{formatDate(today)}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, opacity: 0.85 }}>
              {isOnline
                ? <><Wifi size={12} /> Online</>
                : <><WifiOff size={12} color="#fca5a5" /> Offline</>
              }
            </div>
            {battery !== null && (
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, opacity: 0.85 }}>
                <Battery size={12} /> {battery}%
              </div>
            )}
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

        {/* Stats Row */}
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
                ? formatTime(todayLogs.find(l => l.activityType === "duty_start").recordedAt)
                : "—"}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Duty Started</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#f59e0b" }}>
              {todayLogs.filter(l => l.activityType === "duty_end").length > 0
                ? formatTime(todayLogs.filter(l => l.activityType === "duty_end").slice(-1)[0].recordedAt)
                : "—"}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Duty Ended</div>
          </div>
        </div>

        {/* Activity Selector */}
        <div style={{ marginBottom: 16 }}>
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

        {/* ─── CLIENT VISIT EXPANDED FORM (Reached Client / Left Client) ────── */}
        {isClientVisit && (
          <div style={{
            background: "#fefce8",
            border: "1.5px solid #fef08a",
            borderRadius: 14,
            padding: 16,
            marginBottom: 16
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8, background: "#fef08a",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Building2 size={16} color="#854d0e" />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#854d0e" }}>
                  Client Visit Details
                </span>
                <span style={{ fontSize: 11, color: "#a16207", display: "block" }}>
                  Record discussion notes & photo proof for HR
                </span>
              </div>
            </div>

            {/* Client Name Input + Quick Select */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#713f12", display: "block", marginBottom: 4 }}>
                Client / Company Name *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
                placeholder="E.g., Tata Motors, ABC Retail, Reliance..."
                style={{
                  width: "100%", padding: "9px 12px", borderRadius: 8,
                  border: "1px solid #fde047", fontSize: 13, background: "white",
                  boxSizing: "border-box", outline: "none", color: "#1e293b"
                }}
              />

              {/* Quick-Pick recent clients */}
              {recentClients.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                  <span style={{ fontSize: 10, color: "#a16207", alignSelf: "center" }}>Recent:</span>
                  {recentClients.slice(0, 4).map((c, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setClientName(c)}
                      style={{
                        fontSize: 11, padding: "2px 8px", borderRadius: 999,
                        background: clientName === c ? "#ca8a04" : "#fef9c3",
                        color: clientName === c ? "white" : "#854d0e",
                        border: "1px solid #fef08a", cursor: "pointer", fontWeight: 500
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Contact Person Met */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#713f12", display: "block", marginBottom: 4 }}>
                Contact Person Met With (optional)
              </label>
              <div style={{ position: "relative" }}>
                <User size={14} color="#a16207" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
                <input
                  type="text"
                  value={contactPerson}
                  onChange={e => setContactPerson(e.target.value)}
                  placeholder="E.g., Mr. Sharma (Purchase Manager)"
                  style={{
                    width: "100%", padding: "9px 12px 9px 32px", borderRadius: 8,
                    border: "1px solid #fde047", fontSize: 13, background: "white",
                    boxSizing: "border-box", outline: "none", color: "#1e293b"
                  }}
                />
              </div>
            </div>

            {/* Discussion Notes */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#713f12", display: "block", marginBottom: 4 }}>
                Meeting Discussion / Visit Summary *
              </label>
              <textarea
                value={discussionNotes}
                onChange={e => setDiscussionNotes(e.target.value)}
                placeholder="What was discussed? E.g., Demonstrated new catalog, discussed Q4 order, follow-up meeting scheduled next week..."
                rows={3}
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 8,
                  border: "1px solid #fde047", fontSize: 13, background: "white",
                  boxSizing: "border-box", outline: "none", color: "#1e293b",
                  resize: "vertical", fontFamily: "inherit"
                }}
              />
            </div>

            {/* Geo-tagged Photo Proof */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#713f12", display: "block", marginBottom: 6 }}>
                📸 Geolocation Photo Proof (Visit Verification)
              </label>

              {/* Hidden File Input configured for Camera Capture on Mobile */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoCapture}
                style={{ display: "none" }}
              />

              {!photoPreview ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={processingPhoto}
                  style={{
                    width: "100%", padding: "12px", borderRadius: 10,
                    border: "2px dashed #eab308", background: "white",
                    color: "#854d0e", cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center", gap: 8,
                    fontSize: 13, fontWeight: 600, transition: "all 0.15s"
                  }}
                >
                  {processingPhoto ? (
                    <><Loader2 size={16} className="spin" /> Geotagging photo...</>
                  ) : (
                    <><Camera size={16} color="#ca8a04" /> Take Photo at Client Location</>
                  )}
                </button>
              ) : (
                <div style={{
                  position: "relative", borderRadius: 10, overflow: "hidden",
                  border: "2px solid #ca8a04", background: "black"
                }}>
                  <img
                    src={photoPreview}
                    alt="Geotagged Proof"
                    style={{ width: "100%", maxHeight: 220, objectFit: "cover", display: "block" }}
                  />
                  <div style={{
                    position: "absolute", top: 8, right: 8, display: "flex", gap: 6
                  }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        padding: "4px 8px", borderRadius: 6, border: "none",
                        background: "rgba(0,0,0,0.75)", color: "white",
                        fontSize: 11, fontWeight: 600, cursor: "pointer"
                      }}
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoPreview(null)}
                      style={{
                        padding: "4px 6px", borderRadius: 6, border: "none",
                        background: "rgba(220,38,38,0.85)", color: "white",
                        fontSize: 11, cursor: "pointer"
                      }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                  <div style={{
                    position: "absolute", bottom: 6, left: 8,
                    background: "rgba(16,185,129,0.9)", color: "white",
                    padding: "2px 8px", borderRadius: 999, fontSize: 10, fontWeight: 700,
                    display: "flex", alignItems: "center", gap: 4
                  }}>
                    <CheckCircle2 size={10} /> Watermarked with GPS Coordinates
                  </div>
                </div>
              )}
              <span style={{ fontSize: 11, color: "#a16207", display: "block", marginTop: 4 }}>
                Watermarks site photo with live GPS, client name, and timestamp.
              </span>
            </div>
          </div>
        )}

        {/* ─── GENERAL NOTE (Optional, when not in client visit mode) ────── */}
        {!isClientVisit && (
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
                placeholder="E.g., On highway travelling to next sector, lunch break..."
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
        )}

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
            display: "flex", gap: 8, padding: "12px 14px", borderRadius: 10,
            background: "#d1fae5", border: "1px solid #6ee7b7", marginBottom: 14
          }}>
            <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ fontSize: 13, color: "#065f46", margin: 0, fontWeight: 700 }}>
                Check-in Recorded Successfully!
              </p>
              <p style={{ fontSize: 11, color: "#065f46", margin: "2px 0 0" }}>
                📍 {lastLocation.locationName}
              </p>
              {lastLocation.clientName && (
                <p style={{ fontSize: 11, color: "#047857", margin: "2px 0 0", fontWeight: 600 }}>
                  🏢 Client: {lastLocation.clientName}
                </p>
              )}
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
          🛰️ Accurate satellite GPS captured directly from hardware chip.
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
            Today's Location & Visit History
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
              <LogItem
                key={log._id}
                log={log}
                index={index}
                onImageClick={(url, l) => {
                  setLightboxImage(url);
                  setLightboxLog(l);
                }}
              />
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

      {/* ─── LIGHTBOX MODAL FOR PHOTO PROOF ───────────────────────────────── */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(15,23,42,0.85)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "white", borderRadius: 16, overflow: "hidden",
              maxWidth: 500, width: "100%", boxShadow: "0 25px 50px rgba(0,0,0,0.5)"
            }}
          >
            <div style={{
              padding: "12px 16px", display: "flex", justifyContent: "space-between",
              alignItems: "center", borderBottom: "1px solid #f1f5f9"
            }}>
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
                  📷 Geotagged Visit Proof
                </span>
                {lightboxLog?.clientName && (
                  <span style={{ fontSize: 11, color: "#64748b", display: "block" }}>
                    Client: {lightboxLog.clientName}
                  </span>
                )}
              </div>
              <button
                onClick={() => setLightboxImage(null)}
                style={{
                  background: "#f1f5f9", border: "none", borderRadius: 8,
                  padding: "4px 8px", cursor: "pointer", color: "#64748b"
                }}
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={lightboxImage}
              alt="Geotagged Proof Full"
              style={{ width: "100%", maxHeight: "65vh", objectFit: "contain", background: "#0f172a" }}
            />
            {lightboxLog && (
              <div style={{ padding: "12px 16px", background: "#f8fafc", fontSize: 11, color: "#475569" }}>
                <div>📍 {lightboxLog.locationName}</div>
                <div style={{ marginTop: 2 }}>
                  🛰️ GPS: {lightboxLog.latitude?.toFixed(6)}, {lightboxLog.longitude?.toFixed(6)} • 🕒 {formatTime(lightboxLog.recordedAt)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
