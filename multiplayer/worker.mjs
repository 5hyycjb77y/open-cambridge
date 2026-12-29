import { allow, decode, LIMIT, roomName, validId } from "../viewer/multiplayer-net.mjs";

// A separate object per room. Only the socket attachment survives hibernation.
export function member(url) {
  const { searchParams } = new URL(url);
  const room = searchParams.get("room"), id = searchParams.get("id");
  return room && roomName(room) === room && validId(id) ? { room, id, times: [], dropped: 0 } : null;
}

// Returns the frame to forward, "" to skip it, or null to refuse the sender.
// A stalled connection delivers its backlog all at once. Skip what is over the
// limit and only refuse someone who keeps flooding.
export function message(user, raw, now = Date.now()) {
  if (!allow(user.times, now)) return ++user.dropped > 90 ? null : "";
  user.dropped = 0;
  const frame = decode(raw, now);
  if (!frame || frame.id !== user.id) return null;
  return JSON.stringify(frame);
}

export default {
  fetch(request, env) {
    const user = member(request.url);
    if (!user || request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response("Expected a room WebSocket", { status: 400 });
    const room = env.ROOMS.idFromName(user.room);
    return env.ROOMS.get(room).fetch(request);
  },
};

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
  }
  fetch(request) {
    const user = member(request.url);
    const [client, socket] = Object.values(new WebSocketPair());
    if (this.ctx.getWebSockets().length >= LIMIT || this.ctx.getWebSockets(user.id).length) {
      socket.accept();
      socket.close(4001, "Room full");
    } else {
      this.ctx.acceptWebSocket(socket, [user.id]);
      socket.serializeAttachment(user);
      socket.send("time " + Date.now());
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  sendOthers(sender, data) {
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === sender || ws.readyState !== 1) continue;
      try { ws.send(data); } catch { ws.close(1011, "Unavailable"); }
    }
  }
  webSocketMessage(socket, raw) {
    const user = socket.deserializeAttachment();
    const data = message(user, raw);
    if (data === null) return socket.close(1008, "Invalid update");
    socket.serializeAttachment(user);
    if (data) this.sendOthers(socket, data);
  }
  webSocketClose(socket) {
    const { id } = socket.deserializeAttachment();
    this.sendOthers(socket, JSON.stringify({ id, leave: true }));
    socket.close(1000);
  }
  webSocketError(socket) {
    socket.close(1011, "Unavailable");
  }
}
