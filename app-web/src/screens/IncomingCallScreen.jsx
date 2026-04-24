// screens/IncomingCallScreen.jsx
import React, { useEffect } from "react";

export default function IncomingCallScreen({ caller, isGroup = false, participants = [], onAccept, onReject }) {
  // Ring tone via Web Audio API (no audio file needed)
  useEffect(() => {
    let stopped = false;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const handles = [];

    function ring() {
      if (stopped) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 440;
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.6);
      if (!stopped) handles.push(setTimeout(ring, 2000));
    }

    handles.push(setTimeout(ring, 200));
    return () => {
      stopped = true;
      handles.forEach(clearTimeout);
      ctx.close();
    };
  }, []);

  const getSubtitle = () => {
    if (isGroup) {
      return `Group call from ${caller} (${participants.length} people)`;
    }
    return "Incoming call";
  };

  const getAvatarColor = () => {
    return isGroup ? "#8b5cf6" : "#10b981"; // Purple for group, green for 1:1
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "calc(100vh - 48px)",
      fontFamily: "Arial, sans-serif",
      background: "#0f172a",
      color: "white"
    }}>
      <div style={{
        width: "96px",
        height: "96px",
        borderRadius: "50%",
        background: getAvatarColor(),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "38px",
        fontWeight: "700",
        marginBottom: "16px"
      }}>
        {caller?.[0]?.toUpperCase() || "?"}
      </div>

      <p style={{ margin: "0 0 4px", color: "#94a3b8", fontSize: "14px" }}>{getSubtitle()}</p>
      <h2 style={{ margin: "0 0 8px", fontSize: "22px" }}>{caller}</h2>

      {/* Show participants for group calls */}
      {isGroup && participants.length > 0 && (
        <div style={{
          margin: "0 0 32px",
          padding: "12px 16px",
          background: "#1e293b",
          borderRadius: "12px",
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          justifyContent: "center",
          maxWidth: "400px"
        }}>
          {participants.map((p) => (
            <span
              key={p}
              style={{
                padding: "4px 10px",
                background: "#334155",
                borderRadius: "16px",
                fontSize: "12px",
                color: "#94a3b8"
              }}
            >
              {p}
            </span>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: "48px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          <button
            onClick={onReject}
            style={{
              width: "68px", height: "68px", borderRadius: "50%",
              background: "#ef4444", border: "none", cursor: "pointer",
              fontSize: "26px", color: "white",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
            title="Decline"
          >
            ✕
          </button>
          <span style={{ fontSize: "12px", color: "#64748b" }}>Decline</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          <button
            onClick={onAccept}
            style={{
              width: "68px", height: "68px", borderRadius: "50%",
              background: "#10b981", border: "none", cursor: "pointer",
              fontSize: "26px", color: "white",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
            title="Accept"
          >
            ✓
          </button>
          <span style={{ fontSize: "12px", color: "#64748b" }}>Accept</span>
        </div>
      </div>
    </div>
  );
}
