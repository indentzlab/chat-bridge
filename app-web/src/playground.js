// =============================================================================
// LIVEKIT PLAYGROUND — Uncomment sections to experiment
// Run `npm run dev` in livekit/app-web/ then paste into browser console,
// or import this file temporarily in main.jsx and call the functions.
// =============================================================================

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1: Fetch a token from your backend manually
// ─────────────────────────────────────────────────────────────────────────────

// async function testFetchToken() {
//   const res = await fetch("http://localhost:8000/livekit/token", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "test-room", identity: "alice" })
//   });
//   const data = await res.json();
//   console.log("Token response:", data);
//   // data = { token: "eyJ...", url: "wss://...", room: "test-room", identity: "alice" }
// }
// testFetchToken();


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2: Connect to a LiveKit room programmatically (no React)
// Requires: import { Room, RoomEvent } from "livekit-client";
// ─────────────────────────────────────────────────────────────────────────────

// async function testConnectToRoom() {
//   // Step A: get a token from backend
//   const res = await fetch("http://localhost:8000/livekit/token", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "test-room", identity: "alice" })
//   });
//   const { token, url } = await res.json();
//
//   // Step B: create a Room object and connect
//   const room = new Room();
//   await room.connect(url, token);
//   console.log("Connected! Room name:", room.name);
//   console.log("My identity:", room.localParticipant.identity);
//
//   // Step C: list all remote participants
//   const participants = [...room.remoteParticipants.values()];
//   console.log("Remote participants:", participants.map(p => p.identity));
//
//   // Step D: disconnect when done
//   // await room.disconnect();
// }
// testConnectToRoom();


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3: Listen to participant join/leave events
// ─────────────────────────────────────────────────────────────────────────────

// async function testParticipantEvents() {
//   const res = await fetch("http://localhost:8000/livekit/token", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "test-room", identity: "alice" })
//   });
//   const { token, url } = await res.json();
//
//   const room = new Room();
//
//   // Listen BEFORE connecting so you don't miss early events
//   room.on(RoomEvent.ParticipantConnected, (participant) => {
//     console.log("Someone joined:", participant.identity);
//   });
//   room.on(RoomEvent.ParticipantDisconnected, (participant) => {
//     console.log("Someone left:", participant.identity);
//   });
//
//   await room.connect(url, token);
//   console.log("Listening for participants in 'test-room'...");
// }
// testParticipantEvents();


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 4: Send a data message to all participants in the room
// ─────────────────────────────────────────────────────────────────────────────

// async function testSendDataMessage() {
//   const res = await fetch("http://localhost:8000/livekit/token", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "test-room", identity: "alice" })
//   });
//   const { token, url } = await res.json();
//
//   const room = new Room();
//   await room.connect(url, token);
//
//   // Send a JSON message to ALL other participants
//   const message = { type: "HELLO", from: "alice", text: "Hi everyone!" };
//   const encoded = new TextEncoder().encode(JSON.stringify(message));
//   await room.localParticipant.publishData(encoded, { reliable: true });
//   console.log("Message sent!");
// }
// testSendDataMessage();


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 5: Receive data messages from other participants
// ─────────────────────────────────────────────────────────────────────────────

// async function testReceiveDataMessage() {
//   const res = await fetch("http://localhost:8000/livekit/token", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "test-room", identity: "bob" })
//   });
//   const { token, url } = await res.json();
//
//   const room = new Room();
//
//   // Listen for data BEFORE connecting
//   room.on(RoomEvent.DataReceived, (payload, participant) => {
//     const decoded = new TextDecoder().decode(payload);
//     const message = JSON.parse(decoded);
//     console.log("Received from", participant?.identity, ":", message);
//   });
//
//   await room.connect(url, token);
//   console.log("Listening for data messages as 'bob'...");
//   // Now open Section 4 in another tab as 'alice' — bob will see the message here
// }
// testReceiveDataMessage();


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 6: Connect silently (no camera/mic) — how the lobby works
// ─────────────────────────────────────────────────────────────────────────────

// async function testSilentConnection() {
//   const res = await fetch("http://localhost:8000/livekit/token", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "__lobby__", identity: "alice" })
//   });
//   const { token, url } = await res.json();
//
//   const room = new Room();
//   await room.connect(url, token, { autoSubscribe: true });
//   // Do NOT call enableCameraAndMicrophone() — stay silent
//   console.log("Connected silently to lobby. Can send/receive data but no camera/mic.");
//
//   // You can still see who else is in the room:
//   const others = [...room.remoteParticipants.values()].map(p => p.identity);
//   console.log("Others in lobby:", others);
// }
// testSilentConnection();


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 7: Full call signal simulation — how the calling interface works
// Open Tab 1, call aliceFlow(). Open Tab 2, call bobFlow().
// Watch the console in both tabs to see the exchange.
// ─────────────────────────────────────────────────────────────────────────────

// async function aliceFlow() {
//   const { token, url } = await (await fetch("http://localhost:8000/livekit/token", {
//     method: "POST", headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "__lobby__", identity: "alice" })
//   })).json();
//
//   const room = new Room();
//   room.on(RoomEvent.DataReceived, (payload, participant) => {
//     const msg = JSON.parse(new TextDecoder().decode(payload));
//     console.log("[alice] Received:", msg);
//     if (msg.type === "CALL_ACCEPT") {
//       console.log("[alice] Bob accepted! Both should join video room:", msg.room);
//     }
//   });
//   await room.connect(url, token);
//
//   // Wait 3 seconds for bob to join, then call him
//   setTimeout(async () => {
//     const callRoom = `call-alice-bob-${Date.now()}`;
//     const msg = { type: "CALL_REQUEST", from: "alice", to: "bob", room: callRoom };
//     await room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(msg)), { reliable: true });
//     console.log("[alice] Call request sent to bob, waiting...");
//   }, 3000);
// }

// async function bobFlow() {
//   const { token, url } = await (await fetch("http://localhost:8000/livekit/token", {
//     method: "POST", headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ room: "__lobby__", identity: "bob" })
//   })).json();
//
//   const room = new Room();
//   room.on(RoomEvent.DataReceived, async (payload, participant) => {
//     const msg = JSON.parse(new TextDecoder().decode(payload));
//     console.log("[bob] Received:", msg);
//     if (msg.type === "CALL_REQUEST") {
//       console.log("[bob] Alice is calling! Accepting...");
//       const reply = { type: "CALL_ACCEPT", from: "bob", to: "alice", room: msg.room };
//       await room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(reply)), { reliable: true });
//       console.log("[bob] Both should now join:", msg.room);
//     }
//   });
//   await room.connect(url, token);
//   console.log("[bob] Connected to lobby, waiting for calls...");
// }
