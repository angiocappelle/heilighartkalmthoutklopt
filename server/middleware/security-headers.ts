/** Extra response headers on the published server, including a same-origin frame lock. */
export default async function securityHeaders(
  event: { url?: URL },
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const result = await next();
  if (!(result instanceof Response)) return result;
  const headers = new Headers(result.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  const path = event?.url?.pathname ?? "";
  const type = headers.get("content-type") ?? "";
  if (type.includes("text/html") || path.startsWith("/_server") || path.startsWith("/toets")) {
    headers.set("Cache-Control", "private, no-store");
  }
  if (!headers.has("Content-Security-Policy")) {
    headers.set(
      "Content-Security-Policy",
      "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; img-src 'self' data: blob: https://grok.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://grok.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self' 'unsafe-inline' https://grok.com; connect-src 'self' https://grok.com",
    );
  }
  return new Response(result.body, { status: result.status, statusText: result.statusText, headers });
}