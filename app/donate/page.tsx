"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Loader2, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { piService } from "@/lib/pi-service";

type PaymentState = "idle" | "processing" | "success" | "error";

export default function DonatePage() {
  const { isAuthenticated, username, uid, refreshPaymentAuth } = usePiAuth();
  const [amount, setAmount] = useState("1");
  const [state, setState] = useState<PaymentState>("idle");
  const [message, setMessage] = useState("");
  const [txid, setTxid] = useState("");

  const donate = async () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || !/^\d+(\.\d{1,7})?$/.test(amount.trim())) {
      setState("error");
      setMessage("Please enter a valid Pi amount greater than 0.");
      return;
    }
    if (!isAuthenticated) {
      setState("error");
      setMessage("Please sign in with Pi before making a donation.");
      return;
    }

    setState("processing");
    setMessage("Connecting to Pi Network...");
    setTxid("");

    try {
      const accessToken = await refreshPaymentAuth();
      await piService.init();
      const piSdk = typeof window !== "undefined" ? (window as any).Pi : null;
      if (!piSdk || typeof piSdk.createPayment !== "function") {
        throw new Error("Please open Mobile World in Pi Browser to make a donation.");
      }

      piSdk.createPayment(
        {
          amount: value,
          memo: "Donation to Mobile World",
          metadata: { type: "mobile_world_donation", app: "Mobile World", uid: uid || "", username: username || "Pi Pioneer" },
        },
        {
          onReadyForServerApproval: async (paymentId: string) => {
            try {
              const response = await fetch("/api/donate/approve", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentId }),
              });
              const result = await response.json();
              if (!response.ok || !result.success) throw new Error(result.error || "Donation approval failed.");
              setMessage("Payment approved. Please confirm the transaction in Pi Browser.");
            } catch (error) {
              console.error("[Donate] Approval error:", error);
              setState("error");
              setMessage(error instanceof Error ? error.message : "Could not approve donation.");
            }
          },
          onReadyForServerCompletion: async (paymentId: string, transactionId: string) => {
            try {
              const response = await fetch("/api/donate/complete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentId, txid: transactionId }),
              });
              const result = await response.json();
              if (!response.ok || !result.success) throw new Error(result.error || "Donation completion failed.");
              setTxid(transactionId);
              setState("success");
              setMessage("Thank you! Your donation to Mobile World was completed successfully.");
            } catch (error) {
              console.error("[Donate] Completion error:", error);
              setState("error");
              setMessage(error instanceof Error ? error.message : "Could not complete donation.");
            }
          },
          onCancel: () => {
            setState("idle");
            setMessage("Donation was cancelled.");
          },
          onError: (error: Error) => {
            console.error("[Donate] Pi payment error:", error);
            setState("error");
            setMessage(error.message || "Pi payment failed. Please try again.");
          },
        },
      );
    } catch (error) {
      console.error("[Donate] Start payment error:", error);
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to start donation.");
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8f6] px-4 pb-10 pt-5">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-800">
          <ArrowLeft className="h-4 w-4" /> Back to Mobile World
        </Link>

        <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
          <div className="bg-gradient-to-br from-[#12372d] via-[#174638] to-[#0d2923] px-6 py-8 text-center text-white">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-rose-200">
              <Heart className="h-8 w-8" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">Support our journey</p>
            <h1 className="mt-2 text-3xl font-black">Donate to Mobile World</h1>
            <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-emerald-50/85">Your support helps us improve the app and build more useful experiences for the Pi community.</p>
          </div>

          <div className="space-y-5 px-5 py-6">
            <div>
              <label htmlFor="donation-amount" className="mb-2 block text-sm font-semibold text-slate-800">Donation amount (Pi)</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-100">
                <input id="donation-amount" type="number" min="0.0000001" step="0.0000001" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} disabled={state === "processing"} className="w-full bg-transparent text-xl font-bold text-slate-900 outline-none" placeholder="Enter Pi amount" />
                <span className="font-bold text-emerald-800">π</span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {["0.1", "0.5", "1", "5"].map((preset) => (
                  <button key={preset} type="button" onClick={() => setAmount(preset)} disabled={state === "processing"} className={`rounded-lg border px-2 py-2 text-sm font-semibold transition ${amount === preset ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600 hover:border-emerald-500"}`}>
                    {preset} π
                  </button>
                ))}
              </div>
            </div>

            {!isAuthenticated && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Sign in with your Pi account before donating.</p>}

            <Button onClick={donate} disabled={state === "processing" || !isAuthenticated} className="h-12 w-full rounded-xl bg-emerald-800 font-bold text-white hover:bg-emerald-900">
              {state === "processing" ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing...</> : <><Heart className="mr-2 h-4 w-4" />Donate {amount || "0"} Pi</>}
            </Button>

            {message && (
              <div role="status" className={`flex gap-2 rounded-xl px-3 py-3 text-sm ${state === "success" ? "bg-emerald-50 text-emerald-800" : state === "error" ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-800"}`}>
                {state === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : state === "error" ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />}
                <span>{message}</span>
              </div>
            )}

            {txid && <a href={`https://blockexplorer.minepi.com/tx/${encodeURIComponent(txid)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 break-all text-xs text-emerald-800 underline">View transaction <ExternalLink className="h-3 w-3 shrink-0" /></a>}

            <p className="text-center text-[11px] leading-relaxed text-slate-400">Donations are voluntary and non-refundable. Please review the amount carefully before confirming in Pi Browser.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
