import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";


const BACKEND_ORIGIN = (
  process.env.PAYOFPI_BACKEND_ORIGIN || "https://api.onlypi.me"
).replace(/\/$/, "");

async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");

  // Same-origin only: browser calls this route on the Pay Of Pi host.
  if (origin && origin !== requestUrl.origin) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request blocked" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { path = [] } = await context.params;
  const suffix = path.map((part) => encodeURIComponent(part)).join("/");
  const target = `${BACKEND_ORIGIN}/server/payofpi/${suffix}${requestUrl.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  const sessionCookie = request.cookies.get("payofpi_session")?.value;

  if (contentType) headers.set("content-type", contentType);
  if (accept) headers.set("accept", accept);
  if (sessionCookie) {
    // Session IDs are base64url; do not double-encode the cookie value.
    headers.set("cookie", `payofpi_session=${sessionCookie}`);
  }
  headers.set("x-payofpi-request", "1");

  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });
  } catch (error) {
    console.error("Pay Of Pi backend proxy error:", error);
    return NextResponse.json(
      { success: false, error: "Pay Of Pi backend unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }

  const responseHeaders = new Headers();
  const upstreamContentType = upstream.headers.get("content-type");
  if (upstreamContentType) {
    responseHeaders.set("content-type", upstreamContentType);
  }
  responseHeaders.set("Cache-Control", "no-store");

  const upstreamBody =
    upstream.status === 204 || upstream.status === 304
      ? null
      : await upstream.arrayBuffer();

  const result = new NextResponse(upstreamBody, {
    status: upstream.status,
    headers: responseHeaders,
  });

  // Forward Set-Cookie as a real response header. This is essential:
  // the browser must store the HttpOnly cookie on the frontend origin.
  const upstreamHeaders = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  let setCookies: string[] = [];

  if (typeof upstreamHeaders.getSetCookie === "function") {
    setCookies = upstreamHeaders.getSetCookie();
  } else {
    const single = upstream.headers.get("set-cookie");
    if (single) setCookies = [single];
  }

  for (const value of setCookies) {
    const cookie = value
      .replace(/;\s*Domain=[^;]*/i, "")
      .replace(/;\s*Path=\/server\/payofpi(?=;|$)/i, "; Path=/")
      .replace(/;\s*SameSite=None/i, "; SameSite=Lax");

    result.headers.append("Set-Cookie", cookie);
  }

  return result;
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
