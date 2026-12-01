import { useRef, useState } from "react";
import { Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { rpc } from "../client";
import type { Order, Quote } from "../contracts";
import type { CustomerStore } from "../useCustomer";
import { Button } from "../../components/ui";
import { ui } from "../../lib/theme";
import { money } from "../../lib/catalog";

export type CheckoutSelection = { quote: Quote; address: string; fingerprint: string };
export function Checkout({ store, userId, selection, complete, back }: {
  store: CustomerStore; userId: string; selection: CheckoutSelection; complete: (order: Order) => void; back: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const { quote, address } = selection;
  const valid = selection.fingerprint === JSON.stringify(store.cart);
  async function submit() {
    if (locked.current || !valid) return;
    locked.current = true; setBusy(true); store.setError("");
    try {
      const key = `checkout-request-${userId}`;
      await store.flushCart();
      const fingerprint = JSON.stringify([store.cartRevision, store.cart, address, "cash", quote.total_kobo]);
      const previous = await AsyncStorage.getItem(key);
      const saved = previous ? JSON.parse(previous) : null;
      const requestId = saved?.fingerprint === fingerprint ? saved.id : Crypto.randomUUID();
      await AsyncStorage.setItem(key, JSON.stringify({ fingerprint, id: requestId }));
      const order = await rpc<Order>("place_order", { p_lines: store.cart, p_address_id: address, p_payment_method: "cash", p_request_id: requestId, p_expected_total_kobo: quote.total_kobo });
      // Persist empty basket before forgetting this request, so a lost response can be retried safely.
      await store.completeCheckout();
      await AsyncStorage.removeItem(key).catch(() => {});
      await store.refresh();
      complete(order);
    } catch (error) { store.setError(error instanceof Error ? error.message : "Order could not be confirmed. Retry to check the same request."); }
    finally { locked.current = false; setBusy(false); }
  }
  const recipient = store.addresses.find((item) => item.id === address);
  return <View style={{ gap: 18 }}>
    <Text style={ui.title}>Confirm your delivery</Text>
    <Text style={ui.body}>{recipient?.name} · {recipient?.phone}</Text><Text style={ui.body}>{recipient?.address}</Text>
    <View style={ui.card}>
      {quote.lines.map((line, index) => <Text key={index} style={ui.body}>{line.quantity} × {line.name} · {money(line.unit_kobo * line.quantity)}</Text>)}
      <Text style={ui.body}>Delivery {money(quote.fee_kobo)}</Text><Text style={ui.heading}>Total {money(quote.total_kobo)}</Text>
    </View>
    <Text style={ui.body}>Cash on delivery. Have the full amount ready for your rider.</Text>
    {!valid && <Text accessibilityRole="alert" style={ui.body}>Your basket changed. Check your delivery total again.</Text>}
    <Button disabled={busy || !valid} label={busy ? "Confirming your order…" : `Place cash order · ${money(quote.total_kobo)}`} onPress={submit} />
    <Button disabled={busy} label="Back to basket" onPress={back} />
  </View>;
}
