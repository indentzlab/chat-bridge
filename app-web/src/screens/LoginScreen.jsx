// screens/LoginScreen.jsx
import React, { useState } from "react";

export default function LoginScreen({ onLogin }) {
  const [name, setName] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length > 0) onLogin(trimmed);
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
        <h2 style={{ margin: "0 0 4px", color: "#f1f5f9", fontSize: "22px" }}>iPractus Calling</h2>
        <p style={{ margin: "0 0 28px", color: "#94a3b8", fontSize: "14px" }}>
          Enter your name to see who's online
        </p>

        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (e.g. Alice)"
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
            disabled={name.trim().length === 0}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "16px",
              fontWeight: "600",
              background: name.trim().length > 0 ? "#6366f1" : "#334155",
              color: name.trim().length > 0 ? "white" : "#64748b",
              border: "none",
              borderRadius: "10px",
              cursor: name.trim().length > 0 ? "pointer" : "not-allowed",
              transition: "background 0.15s"
            }}
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}
