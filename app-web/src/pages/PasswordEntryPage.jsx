import React, { useState } from "react";

const CORRECT_PIN = "!prActU$";

export default function PasswordEntryPage({ onAuthenticated }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (pin === CORRECT_PIN) {
      setError("");
      onAuthenticated();
    } else {
      setError("Incorrect PIN. Please try again.");
      setPin("");
    }
  }

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "calc(100vh - 48px)",
      fontFamily: "Arial, sans-serif",
      background: "#0f172a"
    }}>
      <div style={{
        background: "#1e293b",
        padding: "40px",
        borderRadius: "16px",
        boxShadow: "0 4px 32px rgba(0,0,0,0.4)",
        width: "100%",
        maxWidth: "360px",
        boxSizing: "border-box"
      }}>
        <h2 style={{ margin: "0 0 4px", color: "#f1f5f9", fontSize: "22px" }}>iPractus</h2>
        <p style={{ margin: "0 0 28px", color: "#94a3b8", fontSize: "14px" }}>
          Enter PIN to access the application
        </p>

        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN"
            style={{
              width: "100%",
              padding: "12px 14px",
              fontSize: "16px",
              background: "#0f172a",
              color: "#f1f5f9",
              border: "2px solid #334155",
              borderRadius: "10px",
              outline: "none",
              boxSizing: "border-box",
              marginBottom: "16px"
            }}
          />
          <button
            type="submit"
            disabled={pin.trim().length === 0}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "16px",
              fontWeight: "600",
              background: pin.trim().length > 0 ? "#6366f1" : "#334155",
              color: pin.trim().length > 0 ? "white" : "#64748b",
              border: "none",
              borderRadius: "10px",
              cursor: pin.trim().length > 0 ? "pointer" : "not-allowed",
              transition: "background 0.15s"
            }}
          >
            Unlock
          </button>
        </form>

        {error && (
          <p style={{ color: "#ef4444", marginTop: "16px", fontSize: "14px", textAlign: "center" }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
