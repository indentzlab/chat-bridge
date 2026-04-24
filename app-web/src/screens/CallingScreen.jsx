// screens/CallingScreen.jsx
import React, { useEffect, useState } from "react";

export default function CallingScreen({ callee, onCancel }) {
  const [dots, setDots] = useState(".");

  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 500);
    return () => clearInterval(t);
  }, []);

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
      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.5); }
          50% { box-shadow: 0 0 0 24px rgba(99,102,241,0); }
        }
      `}</style>

      <div style={{
        width: "96px",
        height: "96px",
        borderRadius: "50%",
        background: "#6366f1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "38px",
        fontWeight: "700",
        marginBottom: "24px",
        animation: "pulse 1.5s ease-in-out infinite"
      }}>
        {callee?.[0]?.toUpperCase() || "?"}
      </div>

      <h2 style={{ margin: "0 0 8px", fontSize: "22px" }}>{callee}</h2>
      <p style={{ margin: "0 0 56px", color: "#94a3b8", fontSize: "15px" }}>
        Calling{dots}
      </p>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
        <button
          onClick={onCancel}
          style={{
            width: "68px",
            height: "68px",
            borderRadius: "50%",
            background: "#ef4444",
            border: "none",
            cursor: "pointer",
            fontSize: "26px",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
          title="Cancel call"
        >
          ✕
        </button>
        <span style={{ fontSize: "12px", color: "#64748b" }}>Cancel</span>
      </div>
    </div>
  );
}
