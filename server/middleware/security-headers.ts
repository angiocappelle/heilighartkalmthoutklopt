/** Extra response headers on the published server. No frame lock: the preview sits in an iframe. */
export default async function securityHeaders(
  _event: unknown,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const result = await next();
  if (!(result instanceof Response)) return result;
  const headers = new Headers(result.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (!headers.has("Content-Security-Policy")) {
    headers.set(
      "Content-Security-Policy",
      "default-src 'self'; base-uri 'self'; object-src 'none'; img-src 'self' data: blob: https://grok.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://grok.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self' 'unsafe-inline' https://grok.com; connect-src 'self' https://grok.com",
    );
  }
  return new Response(result.body, { status: result.status, statusText: result.statusText, headers });
}
