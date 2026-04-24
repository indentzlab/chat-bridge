// pages/CallingPage.jsx
import React, { useState, useCallback } from "react";
import { LiveKitRoom } from "@livekit/components-react";
import "@livekit/components-styles";

import { fetchLiveKitToken, LOBBY_ROOM } from "../livekit";
import { useCallSignaling } from "../useCallSignaling";

import LoginScreen from "../screens/LoginScreen";
import LobbyScreen from "../screens/LobbyScreen";
import CallingScreen from "../screens/CallingScreen";
import IncomingCallScreen from "../screens/IncomingCallScreen";
import VideoCallScreen from "../screens/VideoCallScreen";

// ─── Inner signaling layer ────────────────────────────────────────────────────
// Rendered inside the lobby <LiveKitRoom>. Handles CALL_ACCEPT / CALL_REJECT /
// CALL_END / GROUP signals and delegates screen rendering based on appState.
function LobbySignalingLayer({ myIdentity, appState, callInfo, onCallAccepted, onCallRejected, onIncomingCall, onCall, onGroupInvite }) {
  const handleMessage = useCallback((msg) => {
    // One-to-one call messages
    if (appState === "CALLING") {
      if (msg.type === "CALL_ACCEPT") onCallAccepted(msg.room);
      if (msg.type === "CALL_REJECT") onCallRejected();
      if (msg.type === "CALL_END")    onCallRejected();
    }
    if (appState === "RINGING" && msg.type === "CALL_END") {
      onCallRejected(); // caller hung up before we answered
    }

    // Group call invite received (while in lobby)
    if (msg.type === "GROUP_INVITE") {
      // Check if we are an invitee (in the 'to' list)
      // Note: The creator doesn't receive their own GROUP_INVITE since they
      // initiated it, so we only need to handle incoming invites
      const isInvitee = msg.to && msg.to.includes(myIdentity);

      if (isInvitee) {
        // We received an invite - show ringing screen
        onIncomingCall({
          caller: msg.from,
          callRoom: msg.room,
          isGroup: true,
          participants: msg.participants || []
        });
      }
    }
  }, [appState, onCallAccepted, onCallRejected, onIncomingCall, myIdentity]);

  const { sendCallEnd, sendCallReject, sendCallAccept } = useCallSignaling(myIdentity, handleMessage);

  async function cancelCall() {
    if (callInfo?.callee) await sendCallEnd(callInfo.callee);
    onCallRejected();
  }

  async function rejectCall() {
    if (callInfo?.caller) await sendCallReject(callInfo.caller);
    onCallRejected();
  }

  async function acceptCall() {
    if (callInfo?.caller) await sendCallAccept(callInfo.caller, callInfo.callRoom);
    onCallAccepted(callInfo.callRoom);
  }

  async function rejectGroupCall() {
    if (callInfo?.inviter) await sendCallReject(callInfo.inviter);
    onCallRejected();
  }

  if (appState === "LOBBY") {
    return (
      <LobbyScreen
        myIdentity={myIdentity}
        onCall={onCall}
        onIncomingCall={onIncomingCall}
        onCreateGroup={onGroupInvite}
      />
    );
  }

  if (appState === "CALLING") {
    return (
      <CallingScreen
        callee={callInfo?.callee || ""}
        onCancel={cancelCall}
      />
    );
  }

  if (appState === "RINGING") {
    if (callInfo?.isGroup) {
      // Capture callRoom in closure to avoid stale state issues
      const room = callInfo.callRoom;
      return (
        <IncomingCallScreen
          caller={callInfo?.inviter || ""}
          isGroup={true}
          participants={callInfo?.participants || []}
          onAccept={() => {
            if (!room) {
              console.error("acceptGroupCall: no callRoom in callInfo", callInfo);
              return;
            }
            onCallAccepted(room);
          }}
          onReject={rejectGroupCall}
        />
      );
    }
    return (
      <IncomingCallScreen
        caller={callInfo?.caller || ""}
        onAccept={acceptCall}
        onReject={rejectCall}
      />
    );
  }

  return null;
}

// ─── CallingPage ──────────────────────────────────────────────────────────────
export default function CallingPage() {
  const [myIdentity, setMyIdentity] = useState(null);
  const [appState, setAppState] = useState("IDLE"); // IDLE | LOBBY | CALLING | RINGING | CONNECTED
  const [lobbyConn, setLobbyConn] = useState(null);  // { token, url }
  const [videoConn, setVideoConn] = useState(null);   // { token, url, otherIdentity?, participants[]?, isGroup? }
  const [callInfo, setCallInfo] = useState(null);      // 1:1: { callee?, caller?, callRoom, isGroup:false } | Group: { inviter?, participants[], callRoom, isGroup:true }

  // ── Login: enter name and join the lobby room ───────────────────────────────
  async function handleLogin(name) {
    try {
      const data = await fetchLiveKitToken(LOBBY_ROOM, name);
      setMyIdentity(name);
      setLobbyConn({ token: data.token, url: data.url });
      setAppState("LOBBY");
    } catch (e) {
      alert("Could not connect to lobby: " + (e.message || String(e)));
    }
  }

  // ── Outgoing call initiated (1:1) ────────────────────────────────────────────
  function handleCall({ callee, callRoom }) {
    setCallInfo({ callee, callRoom, isGroup: false });
    setAppState("CALLING");
  }

  // ── Incoming call received (1:1 or group) ─────────────────────────────────────
  function handleIncomingCall({ caller, callRoom, isGroup = false, participants = [] }) {
    if (isGroup) {
      // Handle group invite
      setCallInfo({
        inviter: caller,
        participants,
        callRoom,
        isGroup: true,
        isCreator: false
      });
    } else {
      // Handle 1:1 call
      setCallInfo({ caller, callRoom, isGroup: false });
    }
    setAppState("RINGING");
  }

  // ── Group call creation ───────────────────────────────────────────────────────
  async function handleCreateGroup(_participantIdentities, groupRoom, participants) {
    // Set call info first
    setCallInfo({
      callRoom: groupRoom,
      participants,
      isGroup: true,
      isCreator: true
    });

    // Join the video room (invites were already sent from LobbyScreen)
    try {
      const data = await fetchLiveKitToken(groupRoom, myIdentity);
      setVideoConn({
        token: data.token,
        url: data.url,
        participants,
        isGroup: true,
        isCreator: true, // Creator initiated the group call
        callRoom: groupRoom
      });
      setAppState("CONNECTED");
    } catch (e) {
      alert("Could not join video room: " + (e.message || String(e)));
      setCallInfo(null);
      setAppState("LOBBY");
    }
  }

  // ── Call accepted (either we accepted or they accepted us) ──────────────────
  async function handleCallAccepted(callRoom) {
    if (!callRoom) {
      console.error("handleCallAccepted: no callRoom provided", { callRoom, callInfo });
      alert("Could not join video room: Missing room name");
      setCallInfo(null);
      setAppState("LOBBY");
      return;
    }

    try {
      const data = await fetchLiveKitToken(callRoom, myIdentity);

      if (callInfo?.isGroup) {
        // Group call
        setVideoConn({
          token: data.token,
          url: data.url,
          participants: callInfo.participants,
          isGroup: true,
          isCreator: callInfo.isCreator || false,
          callRoom: callRoom
        });
      } else {
        // 1:1 call
        const otherIdentity = callInfo?.callee || callInfo?.caller;
        setVideoConn({
          token: data.token,
          url: data.url,
          otherIdentity,
          isGroup: false,
          callRoom: callRoom
        });
      }
      setAppState("CONNECTED");
    } catch (e) {
      alert("Could not join video room: " + (e.message || String(e)));
      setCallInfo(null);
      setAppState("LOBBY");
    }
  }

  // ── Call ended, rejected, or cancelled → back to lobby ─────────────────────
  function handleReturnToLobby() {
    setCallInfo(null);
    setVideoConn(null);
    setAppState("LOBBY");
  }

  // ─── IDLE ───────────────────────────────────────────────────────────────────
  if (appState === "IDLE") {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // ─── CONNECTED ──────────────────────────────────────────────────────────────
  if (appState === "CONNECTED" && videoConn) {
    return (
      <VideoCallScreen
        conn={videoConn}
        myIdentity={myIdentity}
        otherIdentity={videoConn.otherIdentity}
        isGroup={videoConn.isGroup || false}
        isCreator={callInfo?.isCreator || false}
        callRoom={videoConn.callRoom || callInfo?.callRoom || null}
        participants={videoConn.participants || []}
        onLeave={handleReturnToLobby}
      />
    );
  }

  // ─── LOBBY / CALLING / RINGING ───────────────────────────────────────────────
  // Keep the lobby LiveKitRoom mounted throughout these states so signals
  // continue to arrive even while CallingScreen or IncomingCallScreen is showing.
  return (
    <LiveKitRoom
      serverUrl={lobbyConn.url}
      token={lobbyConn.token}
      connect={true}
      video={false}
      audio={false}
    >
      <LobbySignalingLayer
        myIdentity={myIdentity}
        appState={appState}
        callInfo={callInfo}
        onCall={handleCall}
        onIncomingCall={handleIncomingCall}
        onCallAccepted={handleCallAccepted}
        onCallRejected={handleReturnToLobby}
        onGroupInvite={handleCreateGroup}
      />
    </LiveKitRoom>
  );
}
