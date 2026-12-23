import http from "node:http";

/** Header carrying the address of the machine that really connected. Always overwritten here, so it can't be typed by a visitor. */
export const SOCKET_HEADER = "x-jd-socket";

/**
 * Next.js doesn't tell pages who is connected: it only fills X-Forwarded-For when the visitor didn't send
 * one, so that header can be faked. This notes the connection's own address on every request.
 */
export function noteRealAddress() {
  const proto = http.Server.prototype as http.Server & { __jdNoted?: boolean };
  if (proto.__jdNoted) return;
  proto.__jdNoted = true;
  const emit = proto.emit;
  proto.emit = function (this: http.Server, event: string | symbol, ...args: unknown[]) {
    if (event === "request") {
      const req = args[0] as http.IncomingMessage;
      req.headers[SOCKET_HEADER] = req.socket.remoteAddress ?? "";
    }
    return (emit as (...a: unknown[]) => boolean).call(this, event, ...args);
  } as typeof proto.emit;
}
