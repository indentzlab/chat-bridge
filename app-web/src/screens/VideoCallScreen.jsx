// screens/VideoCallScreen.jsx
import React, { useCallback, useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { useCallSignaling } from "../useCallSignaling";
import LiveKitErrorBoundary from "../LiveKitErrorBoundary";

// Inner — must be inside <LiveKitRoom>
function VideoCallInner({ myIdentity, otherIdentity, isGroup, isCreator, callRoom, participants, onLeave }) {
  const [showEndCallDialog, setShowEndCallDialog] = useState(false);

  const handleMessage = useCallback((msg) => {
    // For 1:1 calls: CALL_END ends the call
    // For group calls: GROUP_END ends the call for everyone, GROUP_LEAVE is just someone leaving
    if (msg.type === "CALL_END" || msg.type === "GROUP_END") {
      onLeave();
    }
  }, [onLeave]);

  const { sendCallEnd, sendGroupLeave, sendGroupEnd } = useCallSignaling(myIdentity, handleMessage);

  async function leaveForMe() {
    if (isGroup) {
      await sendGroupLeave(callRoom); // Notify others we're leaving
    } else if (otherIdentity) {
      await sendCallEnd(otherIdentity);
    }
    setShowEndCallDialog(false);
    onLeave(); // Just leave for ourselves
  }

  async function endForEveryone() {
    if (isGroup && isCreator) {
      await sendGroupEnd(callRoom); // End call for everyone
    }
    setShowEndCallDialog(false);
    onLeave();
  }

  function handleLeaveClick() {
    if (isGroup && isCreator) {
      // Show dialog with two options
      setShowEndCallDialog(true);
    } else {
      // Regular participant or 1:1 call - just leave
      leaveForMe();
    }
  }

  // Get display title for the call
  const getCallTitle = () => {
    if (isGroup) {
      return `Group Call (${participants?.length || 0} people)`;
    }
    return `Call with ${otherIdentity}`;
  };

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Top bar */}
      <div style={{
        flexShrink: 0,
        padding: "8px 16px",
        display: "flex",
        alignItems: "center",
        background: "#0f172a",
        borderBottom: "1px solid #1e293b"
      }}>
        <span style={{ fontSize: "14px", color: "#94a3b8" }}>
          {getCallTitle()}
        </span>
        <button
          onClick={handleLeaveClick}
          style={{
            marginLeft: "auto",
            padding: "8px 20px",
            background: "#ef4444",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "14px"
          }}
        >
          Leave Call
        </button>
      </div>

      {/* End Call Dialog */}
      {showEndCallDialog && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.75)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div style={{
            background: "#1e293b",
            padding: "32px",
            borderRadius: "16px",
            maxWidth: "400px",
            width: "90%",
            textAlign: "center"
          }}>
            <h3 style={{ margin: "0 0 16px", color: "white", fontSize: "20px" }}>End Call?</h3>
            <p style={{ margin: "0 0 24px", color: "#94a3b8", fontSize: "14px" }}>
              You're the host. Do you want to end the call for everyone or just leave?
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={leaveForMe}
                style={{
                  padding: "12px 24px",
                  background: "#475569",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "14px"
                }}
              >
                Leave for me
              </button>
              <button
                onClick={endForEveryone}
                style={{
                  padding: "12px 24px",
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "14px"
                }}
              >
                End for everyone
              </button>
            </div>
            <button
              onClick={() => setShowEndCallDialog(false)}
              style={{
                marginTop: "16px",
                padding: "8px 16px",
                background: "transparent",
                color: "#94a3b8",
                border: "none",
                cursor: "pointer",
                fontSize: "14px"
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Video fills the rest */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <LiveKitErrorBoundary>
          <VideoConference />
        </LiveKitErrorBoundary>
      </div>
    </div>
  );
}

// Outer — manages the video room LiveKitRoom connection
export default function VideoCallScreen({ conn, myIdentity, otherIdentity, isGroup = false, isCreator = false, callRoom = null, participants = [], onLeave }) {
  // conn = { token, url } for the private video room (NOT the lobby)
  return (
    <LiveKitRoom
      serverUrl={conn.url}
      token={conn.token}
      connect={true}
      video={true}
      audio={true}
      style={{ height: "calc(100vh - 48px)" }}
    >
      <VideoCallInner
        myIdentity={myIdentity}
        otherIdentity={otherIdentity}
        isGroup={isGroup}
        isCreator={isCreator}
        callRoom={callRoom}
        participants={participants}
        onLeave={onLeave}
      />
    </LiveKitRoom>
  );
}
