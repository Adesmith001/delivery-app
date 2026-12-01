import { useState } from "react";
import * as WebBrowser from "expo-web-browser";
import { Button } from "../components/ui";
import { invoke } from "./client";
export function PayButton({ orderId, onError, refresh }: { orderId: string; onError: (message: string) => void; refresh: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [verifiedUrl, setVerifiedUrl] = useState("");
  async function pay() {
    setBusy(true); onError("");
    try {
      const checkout = await invoke<{ checkout_url: string }>("bachs-checkout", { order_id: orderId });
      const url = new URL(checkout.checkout_url);
      if (url.protocol !== "https:" || !["checkout.bachs.io", "sandbox-checkout.bachs.io"].includes(url.hostname)) throw new Error("The payment link could not be verified. Contact the store.");
      setVerifiedUrl(checkout.checkout_url);
      await WebBrowser.openBrowserAsync(checkout.checkout_url);
      await refresh();
    } catch (error) { onError(error instanceof Error ? error.message : "Payment could not be opened. Retry from this receipt."); }
    finally { setBusy(false); }
  }
  return <><Button disabled={busy} label={busy ? "Opening secure payment…" : "Pay securely with Bachs"} onPress={pay} />
    {!!verifiedUrl && <Button disabled={busy} label="Reopen Bachs payment page" onPress={() => {
      void WebBrowser.openBrowserAsync(verifiedUrl).then(refresh).catch(() => onError("Payment page could not open. Check your browser settings and try again."));
    }} />}</>;
}
