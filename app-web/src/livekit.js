// Backend API URL:
// 1) Uses VITE_API_BASE when explicitly set
// 2) Otherwise derives from current browser host (works on phone browser over LAN)
const defaultHost =
  typeof window !== "undefined" && window.location?.hostname
    ? window.location.hostname
    : "localhost";
export const API_BASE = import.meta.env.VITE_API_BASE || `http://${defaultHost}:8000`;

// The shared presence room — all users join this silently to see who's online
export const LOBBY_ROOM = "__lobby__";

// role: null | "broadcaster" | "viewer"
export async function fetchLiveKitToken(room, identity, role = null) {
  const body = { room, identity };
  if (role) body.role = role;

  const res = await fetch(`${API_BASE}/livekit/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Token API failed: ${msg}`);
  }

  return res.json(); // { token, url, room, identity }
}

export async function deleteRoom(room) {
  await fetch(`${API_BASE}/livekit/rooms/${encodeURIComponent(room)}`, {
    method: "DELETE",
  });
  // Ignore errors — room may already be gone
}

export async function fetchActiveRooms() {
  const res = await fetch(`${API_BASE}/livekit/rooms`);
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Rooms API failed: ${msg}`);
  }
  return res.json(); // [{ name, numParticipants, creationTime }]
}
