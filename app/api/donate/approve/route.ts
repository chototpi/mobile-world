import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function getPiApiKey(): string | null {
  return process.env.PI_API_KEY || null;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = getPiApiKey();
    if (!apiKey) {
      console.error("[Donate] PI_API_KEY is not configured");
      return NextResponse.json({ success: false, error: "Payment service is not configured." }, { status: 503 });
    }

    const body = await request.json();
    const paymentId = typeof body.paymentId === "string" ? body.paymentId.trim() : "";
    if (!paymentId || paymentId.length > 200) {
      return NextResponse.json({ success: false, error: "Invalid payment ID." }, { status: 400 });
    }

    const detailsResponse = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Key ${apiKey}` },
      cache: "no-store",
    });
    const details = await detailsResponse.json().catch(() => ({}));
    if (!detailsResponse.ok || details?.memo !== "Donation to Mobile World" || details?.metadata?.type !== "mobile_world_donation") {
      console.warn("[Donate] Rejected non-donation payment approval:", detailsResponse.status);
      return NextResponse.json({ success: false, error: "This payment is not a valid Mobile World donation." }, { status: 400 });
    }

    const piResponse = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/approve`, {
      method: "POST",
      headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" },
      cache: "no-store",
    });
    const data = await piResponse.json().catch(() => ({}));

    if (!piResponse.ok) {
      console.error("[Donate] Pi approval failed:", piResponse.status, data);
      return NextResponse.json({ success: false, error: data?.error || "Pi Network could not approve this donation." }, { status: piResponse.status });
    }

    return NextResponse.json({ success: true, payment: data });
  } catch (error) {
    console.error("[Donate] Approval route error:", error);
    return NextResponse.json({ success: false, error: "Unable to approve donation." }, { status: 500 });
  }
}
