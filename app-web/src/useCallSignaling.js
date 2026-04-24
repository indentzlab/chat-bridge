// useCallSignaling.js
// Must be used inside a <LiveKitRoom> context.
// Handles sending and receiving call-signaling data messages via LiveKit.
import { useEffect, useCallback, useRef } from "react";
import { useRoomContext } from "@livekit/components-react";
import { RoomEvent } from "livekit-client";

function encode(obj) {
  return new TextEncoder().encode(JSON.stringify(obj));
}

function decode(payload) {
  try {
    return JSON.parse(new TextDecoder().decode(payload));
  } catch {
    return null;
  }
}

// Returns a canonical room-name prefix for a call between two users.
// Both names are sorted so makeCallRoomName("alice","bob") === makeCallRoomName("bob","alice").
// Append a timestamp/nonce at the call site when you need a unique room per session:
//   const room = makeCallRoomName(me, them) + "-" + Date.now();
export function makeCallRoomName(a, b) {
  return `call-${[a, b].sort().join("-")}`;
}

// Creates a unique session-based room name for group calls.
// Example: "call-group-1234567890-abc123"
export function makeGroupCallRoomName() {
  return `call-group-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * useCallSignaling
 *
 * @param {string} myIdentity - local participant identity
 * @param {function} onMessage - called with parsed msg object whenever a data message arrives that is addressed to us
 */
export function useCallSignaling(myIdentity, onMessage) {
  const room = useRoomContext();

  const onMessageRef = useRef(onMessage);
  useEffect(() => { onMessageRef.current = onMessage; });

  useEffect(() => {
    if (!room) return;
    function handleData(payload, participant) {
      const msg = decode(payload);
      if (!msg) return;
      // Filter: only handle messages addressed to us (or broadcasts with no 'to')
      // msg.to can be: undefined (broadcast), string (1:1), or array (group)
      if (msg.to) {
        if (Array.isArray(msg.to)) {
          // Group message: check if we're in the recipient list
          if (!msg.to.includes(myIdentity)) return;
        } else if (msg.to !== myIdentity) {
          // 1:1 message: check if it's addressed to us
          return;
        }
      }
      onMessageRef.current(msg);
    }
    room.on(RoomEvent.DataReceived, handleData);
    return () => room.off(RoomEvent.DataReceived, handleData);
  }, [room, myIdentity]);

  const sendCallRequest = useCallback(async (toIdentity, callRoom) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({ type: "CALL_REQUEST", from: myIdentity, to: toIdentity, room: callRoom }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  const sendCallAccept = useCallback(async (toIdentity, callRoom) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({ type: "CALL_ACCEPT", from: myIdentity, to: toIdentity, room: callRoom }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  const sendCallReject = useCallback(async (toIdentity) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({ type: "CALL_REJECT", from: myIdentity, to: toIdentity }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  const sendCallEnd = useCallback(async (toIdentity) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({ type: "CALL_END", from: myIdentity, to: toIdentity }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  // Group call signaling functions

  // Send group invites to multiple participants
  const sendGroupInvite = useCallback(async (toIdentities, groupRoom, participants) => {
    if (!room?.localParticipant) return;
    const msg = {
      type: "GROUP_INVITE",
      from: myIdentity,
      to: toIdentities, // Array of identities
      room: groupRoom,
      participants // All participants including creator
    };
    await room.localParticipant.publishData(encode(msg), { reliable: true });
  }, [room, myIdentity]);

  // Accept a group invite
  const sendGroupAccept = useCallback(async (toIdentity, groupRoom) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({
        type: "GROUP_ACCEPT",
        from: myIdentity,
        to: toIdentity,
        room: groupRoom
      }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  // Reject a group invite
  const sendGroupReject = useCallback(async (toIdentity) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({
        type: "GROUP_REJECT",
        from: myIdentity,
        to: toIdentity
      }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  // Broadcast when joining a group call (sent from video room, not lobby)
  const sendGroupJoin = useCallback(async (groupRoom) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({
        type: "GROUP_JOIN",
        from: myIdentity,
        room: groupRoom
      }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  // Broadcast when leaving a group call (sent from video room)
  const sendGroupLeave = useCallback(async (groupRoom) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({
        type: "GROUP_LEAVE",
        from: myIdentity,
        room: groupRoom
      }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  // Broadcast to end the group call for everyone (only creator can send this)
  const sendGroupEnd = useCallback(async (groupRoom) => {
    if (!room?.localParticipant) return;
    await room.localParticipant.publishData(
      encode({
        type: "GROUP_END",
        from: myIdentity,
        room: groupRoom
      }),
      { reliable: true }
    );
  }, [room, myIdentity]);

  return {
    sendCallRequest,
    sendCallAccept,
    sendCallReject,
    sendCallEnd,
    sendGroupInvite,
    sendGroupAccept,
    sendGroupReject,
    sendGroupJoin,
    sendGroupLeave,
    sendGroupEnd
  };
}
