// Loopback only. No extensions negotiated. Masked client frames, including
// fragmented text and interleaved control frames, follow RFC 6455 section 5.
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { isUtf8 } from "node:buffer";
import { member, message } from "./worker.mjs";
import { LIMIT, MAX_BYTES } from "../viewer/multiplayer-net.mjs";

function frame(op, data) {
  const bytes = Buffer.from(data), n = bytes.length;
  const header = n < 126 ? [128 | op, n] : [128 | op, 126, n >> 8, n & 255];
  return Buffer.concat([Buffer.from(header), bytes]);
}

function receive(socket, text, close) {
  let pending = Buffer.alloc(0), part = null;
  return chunk => {
    pending = Buffer.concat([pending, chunk]);
    while (pending.length >= 2 && !socket.writableEnded) {
      const first = pending[0], op = first & 15, last = first & 128;
      let n = pending[1] & 127, at = 2;
      if (!(pending[1] & 128) || (first & 112) || (op >= 8 && (!last || n > 125))) return close(1002);
      if (n === 127) return close(1009);
      if (n === 126) {
        if (pending.length < 4) return;
        n = pending.readUInt16BE(2);
        if (n < 126) return close(1002);
        at += 2;
      }
      if (n > MAX_BYTES || (op < 8 && n + (part?.length ?? 0) > MAX_BYTES)) return close(1009);
      if (pending.length < at + 4 + n) return;
      const data = pending.subarray(at + 4, at + 4 + n);
      for (let i = 0; i < n; i++) data[i] ^= pending[at + (i & 3)];
      pending = pending.subarray(at + 4 + n);
      if (op === 8) return close(n === 1 ? 1002 : 1000);
      if (op === 9) { socket.write(frame(10, data)); continue; }
      if (op === 10) continue;
      if (op !== (part ? 0 : 1)) return close(1002);
      part = part ? Buffer.concat([part, data]) : data;
      if (last) {
        if (!isUtf8(part)) return close(1007);
        text(part.toString());
        part = null;
      }
    }
  };
}

export function devRelay() {
  const rooms = new Map();
  const server = createServer((req, res) => res.writeHead(426).end());
  server.on("upgrade", (req, socket, head) => {
    const user = req.url.startsWith("/") && member("http://localhost" + req.url);
    const key = req.headers["sec-websocket-key"];
    socket.on("error", () => socket.destroy());
    if (!user || req.headers.upgrade?.toLowerCase() !== "websocket" ||
        req.headers["sec-websocket-version"] !== "13" || !/^[\w+/]{22}==$/.test(key))
      return socket.end("HTTP/1.1 400 Bad Request\r\n\r\n", () => socket.destroy());
    const accept = createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
    socket.write("HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n");
    const close = code => socket.end(frame(8, [code >> 8, code & 255]), () => socket.destroy());
    const group = rooms.get(user.room) ?? new Map();
    if (group.size >= LIMIT || group.has(user.id)) return close(4001);
    rooms.set(user.room, group);
    group.set(user.id, socket);
    socket.setNoDelay(true);
    socket.write(frame(1, "time " + Date.now()));
    function broadcast(raw) {
      const data = frame(1, raw);
      for (const peer of group.values()) {
        if (peer === socket || !peer.writable) continue;
        if (peer.writableLength > 16384) peer.destroy();
        else peer.write(data);
      }
    }
    socket.on("end", () => socket.end());
    socket.on("close", () => {
      group.delete(user.id);
      if (!group.size) rooms.delete(user.room);
      else broadcast(JSON.stringify({ id: user.id, leave: true }));
    });
    const consume = receive(socket, raw => {
      const data = message(user, raw);
      if (data === null) return close(1008);
      if (data) broadcast(data);
    }, close);
    socket.on("data", consume);
    consume(head);
  });
  server.shutdown = () => {
    for (const group of rooms.values()) for (const socket of group.values()) socket.destroy();
    return new Promise(resolve => server.close(resolve));
  };
  return server;
}

if (import.meta.main) {
  const server = devRelay();
  server.listen(Number(process.env.PORT ?? 8787), "127.0.0.1", () => {
    console.log("Local Walk relay listening on ws://127.0.0.1:" + server.address().port);
  });
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => server.shutdown());
}
