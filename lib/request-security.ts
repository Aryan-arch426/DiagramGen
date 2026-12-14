export const MAX_REQUEST_BYTES = 64 * 1024;

/** Browser cross-site requests cannot spend this server's provider quota. */
export function isAllowedOrigin(headers: Headers, requestUrl: string): boolean {
  if (headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = headers.get("origin");
  if (!origin) return true; // Non-browser API clients can omit Origin.
  try { return new URL(origin).origin === new URL(requestUrl).origin; } catch { return false; }
}

/** Count actual bytes, including chunked requests that omit Content-Length. */
export async function readLimitedJson(request: Request, limit = MAX_REQUEST_BYTES): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && Number(length) > limit) throw new RangeError("Request too large");
  if (!request.body) throw new SyntaxError("Missing JSON");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) { await reader.cancel(); throw new RangeError("Request too large"); }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally { reader.releaseLock(); }
}
