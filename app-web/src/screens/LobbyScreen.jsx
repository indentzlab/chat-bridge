// screens/LobbyScreen.jsx
// Must be rendered inside a <LiveKitRoom> context.
import React, { useCallback, useState } from "react";
import { useParticipants } from "@livekit/components-react";
import { useCallSignaling, makeCallRoomName, makeGroupCallRoomName } from "../useCallSignaling";

export default function LobbyScreen({ myIdentity, onCall, onIncomingCall, onCreateGroup }) {
  const [selectedParticipants, setSelectedParticipants] = useState(new Set());
  const [isGroupMode, setIsGroupMode] = useState(false);

  const handleMessage = useCallback((msg) => {
    if (msg.type === "CALL_REQUEST") {
      onIncomingCall({ caller: msg.from, callRoom: msg.room });
    }
    if (msg.type === "GROUP_INVITE") {
      // Check if we're in the invite list (msg.to is an array for group invites)
      if (msg.to && msg.to.includes(myIdentity)) {
        onIncomingCall({
          caller: msg.from,
          callRoom: msg.room,
          isGroup: true,
          participants: msg.participants || []
        });
      }
    }
  }, [onIncomingCall, myIdentity]);

  const { sendCallRequest, sendGroupInvite } = useCallSignaling(myIdentity, handleMessage);

  // All participants in the lobby room (includes local participant)
  const participants = useParticipants();
  const others = participants.filter(p => p.identity !== myIdentity);

  async function callUser(targetIdentity) {
    const callRoom = makeCallRoomName(myIdentity, targetIdentity) + "-" + Date.now();
    await sendCallRequest(targetIdentity, callRoom);
    onCall({ callee: targetIdentity, callRoom });
  }

  function toggleParticipantSelection(identity) {
    const newSelection = new Set(selectedParticipants);
    if (newSelection.has(identity)) {
      newSelection.delete(identity);
    } else {
      newSelection.add(identity);
    }
    setSelectedParticipants(newSelection);
  }

  function toggleGroupMode() {
    setIsGroupMode(!isGroupMode);
    setSelectedParticipants(new Set());
  }

  async function startGroupCall() {
    if (selectedParticipants.size < 1) return; // Need at least 1 other person
    const groupRoom = makeGroupCallRoomName();
    const participantIdentities = Array.from(selectedParticipants);
    const allParticipants = [myIdentity, ...participantIdentities];

    // Send invites first from the lobby room context
    await sendGroupInvite(participantIdentities, groupRoom, allParticipants);

    // Notify parent to join the video room with the SAME room name
    onCreateGroup(participantIdentities, groupRoom, allParticipants);
  }

  return (
    <div style={{
      height: "calc(100vh - 48px)",
      background: "#0f172a",
      fontFamily: "Arial, sans-serif",
      overflowY: "auto"
    }}>
      <div style={{ maxWidth: "520px", margin: "0 auto", padding: "32px 16px" }}>
        {/* Header */}
        <div style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "24px"
        }}>
          <div>
            <h2 style={{ margin: 0, color: "#f1f5f9", fontSize: "20px" }}>
              {isGroupMode ? "Create Group Call" : "Who's Online"}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
              Signed in as <span style={{ color: "#94a3b8", fontWeight: "600" }}>{myIdentity}</span>
            </p>
          </div>
          <div style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            {/* Online status */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "#1e293b",
              padding: "6px 12px",
              borderRadius: "20px"
            }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981" }} />
              <span style={{ fontSize: "13px", color: "#94a3b8" }}>Online</span>
            </div>

            {/* Group mode toggle */}
            <button
              onClick={toggleGroupMode}
              style={{
                padding: "8px 16px",
                background: isGroupMode ? "#6366f1" : "#1e293b",
                color: isGroupMode ? "#fff" : "#94a3b8",
                border: isGroupMode ? "1px solid #6366f1" : "1px solid #334155",
                borderRadius: "20px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600",
                transition: "all 0.2s"
              }}
            >
              {isGroupMode ? "← Cancel" : "+ Group Call"}
            </button>
          </div>
        </div>

        {/* Section label */}
        <div style={{
          fontSize: "11px",
          fontWeight: "700",
          color: "#475569",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginBottom: "12px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <span>Users ({others.length})</span>
          {isGroupMode && selectedParticipants.size > 0 && (
            <span style={{ color: "#6366f1" }}>
              {selectedParticipants.size} selected
            </span>
          )}
        </div>

        {/* Empty state */}
        {others.length === 0 && (
          <div style={{
            padding: "48px 32px",
            textAlign: "center",
            color: "#475569",
            background: "#1e293b",
            borderRadius: "16px",
            border: "1px dashed #334155"
          }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>👋</div>
            <p style={{ margin: "0 0 6px", color: "#94a3b8", fontWeight: "500" }}>
              No one else is online yet
            </p>
            <p style={{ margin: 0, fontSize: "13px" }}>
              Open another browser tab to test calling
            </p>
          </div>
        )}

        {/* Group call start button */}
        {isGroupMode && selectedParticipants.size > 0 && (
          <button
            onClick={startGroupCall}
            style={{
              width: "100%",
              padding: "14px",
              background: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "15px",
              fontWeight: "600",
              marginBottom: "16px"
            }}
          >
            Start Group Call ({selectedParticipants.size} participant{selectedParticipants.size > 1 ? "s" : ""})
          </button>
        )}

        {/* User list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {others.map(participant => {
            const isSelected = selectedParticipants.has(participant.identity);
            return (
              <div
                key={participant.identity}
                onClick={() => isGroupMode && toggleParticipantSelection(participant.identity)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "14px 16px",
                  background: isSelected ? "#1e1b4b" : "#1e293b",
                  borderRadius: "14px",
                  border: isSelected ? "2px solid #6366f1" : "1px solid #334155",
                  cursor: isGroupMode ? "pointer" : "default",
                  transition: "all 0.2s"
                }}
              >
                {/* Checkbox for group mode */}
                {isGroupMode && (
                  <div style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "6px",
                    border: isSelected ? "2px solid #6366f1" : "2px solid #475569",
                    background: isSelected ? "#6366f1" : "transparent",
                    marginRight: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                  }}>
                    {isSelected && <span style={{ color: "white", fontSize: "14px" }}>✓</span>}
                  </div>
                )}

                {/* Avatar */}
                <div style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: "#6366f1",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "700",
                  fontSize: "18px",
                  marginRight: "14px",
                  flexShrink: 0
                }}>
                  {participant.identity?.[0]?.toUpperCase() || "?"}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: "600",
                    color: "#f1f5f9",
                    fontSize: "15px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}>
                    {participant.identity}
                  </div>
                  <div style={{ fontSize: "12px", color: "#10b981", marginTop: "2px" }}>
                    ● Available
                  </div>
                </div>

                {/* Call button - only show in non-group mode */}
                {!isGroupMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      callUser(participant.identity);
                    }}
                    style={{
                      padding: "9px 22px",
                      background: "#6366f1",
                      color: "white",
                      border: "none",
                      borderRadius: "10px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "600",
                      flexShrink: 0
                    }}
                  >
                    Call
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
