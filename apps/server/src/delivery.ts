import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import type { WebSocket } from "ws";

// Each socket owns a server-issued, unguessable channel. Carry it through BullMQ,
// never through a public trace ID, URL, log entry or telemetry response.
const channels = new Map<string, WebSocket>();
const current = new AsyncLocalStorage<string>();
export function connect(socket: WebSocket) {
  const channel = randomUUID();
  channels.set(channel, socket);
  const disconnect = () => channels.delete(channel);
  socket.once("close", disconnect);
  socket.once("error", disconnect);
  socket.send(JSON.stringify({ type: "CONNECTED", channel }));
}
export const connectionCount = () => channels.size;
export const withChannel = <T>(channel: string, fn: () => T) => current.run(channel, fn);
export function deliver(event: unknown) {
  const channel = current.getStore();
  const socket = channel && channels.get(channel);
  if (socket && socket.readyState === 1) socket.send(JSON.stringify(event));
}
