import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      console.error("[Donate] PI_API_KEY is not configured");
      return NextResponse.json({ success: false, error: "Payment service is not configured." }, { status: 503 });
    }

    const body = await request.json();
    const paymentId = typeof body.paymentId === "string" ? body.paymentId.trim() : "";
    const txid = typeof body.txid === "string" ? body.txid.trim() : "";
    if (!paymentId || paymentId.length > 200 || !txid || txid.length > 200) {
      return NextResponse.json({ success: false, error: "Payment ID and transaction ID are required." }, { status: 400 });
    }

    const detailsResponse = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Key ${apiKey}` },
      cache: "no-store",
    });
    const details = await detailsResponse.json().catch(() => ({}));
    if (!detailsResponse.ok || details?.memo !== "Donation to Mobile World" || details?.metadata?.type !== "mobile_world_donation") {
      console.warn("[Donate] Rejected non-donation payment completion:", detailsResponse.status);
      return NextResponse.json({ success: false, error: "This payment is not a valid Mobile World donation." }, { status: 400 });
    }

    const piResponse = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`, {
      method: "POST",
      headers: { Authorization: `Key ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ txid }),
      cache: "no-store",
    });
    const data = await piResponse.json().catch(() => ({}));

    if (!piResponse.ok) {
      console.error("[Donate] Pi completion failed:", piResponse.status, data);
      return NextResponse.json({ success: false, error: data?.error || "Pi Network could not complete this donation." }, { status: piResponse.status });
    }

    return NextResponse.json({ success: true, payment: data, txid });
  } catch (error) {
    console.error("[Donate] Completion route error:", error);
    return NextResponse.json({ success: false, error: "Unable to complete donation." }, { status: 500 });
  }
}
