import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_ORIGIN = (
  process.env.PAYOFPI_BACKEND_ORIGIN || "https://api.onlypi.me"
).replace(/\/$/, "");

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ success: false, error: "Cross-origin request blocked" }, { status: 403 });
  }

  const { path = [] } = await context.params;
  const suffix = path.map((part) => encodeURIComponent(part)).join("/");
  const incomingUrl = new URL(request.url);
  const target = `${BACKEND_ORIGIN}/server/payofpi/${suffix}${incomingUrl.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  const cookie = request.cookies.get("payofpi_session")?.value;

  if (contentType) headers.set("content-type", contentType);
  if (accept) headers.set("accept", accept);
  if (cookie) headers.set("cookie", `payofpi_session=${encodeURIComponent(cookie)}`);
  headers.set("x-payofpi-request", "1");

  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD"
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
  const cacheControl = upstream.headers.get("cache-control");
  if (upstreamContentType) responseHeaders.set("content-type", upstreamContentType);
  responseHeaders.set("Cache-Control", cacheControl || "no-store");

  const upstreamBody = upstream.status === 204 || upstream.status === 304
    ? null
    : await upstream.arrayBuffer();
  const result = new NextResponse(upstreamBody, {
    status: upstream.status,
    headers: responseHeaders,
  });

  // The browser cookie belongs to the Next.js app origin (first-party).
  // The proxy forwards it to the API host on subsequent requests.
  const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const cookies = typeof getSetCookie === "function"
    ? getSetCookie.call(upstream.headers)
    : (upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie") as string] : []);

  for (const cookieValue of cookies) {
    const rewritten = cookieValue
      .replace(/Path=\/server\/payofpi/i, "Path=/")
      .replace(/SameSite=None/i, "SameSite=Lax");
    result.headers.append("Set-Cookie", rewritten);
  }

  return result;
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
