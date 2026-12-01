import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { rpc } from "../client";
import type { Order, Quote } from "../contracts";
import type { CustomerStore } from "../useCustomer";
import { Button } from "../../components/ui";
import { colors, ui } from "../../lib/theme";
import { money } from "../../lib/catalog";

export type CheckoutSelection = { quote: Quote; address: string; fingerprint: string };
export function Checkout({ store, userId, selection, complete, back }: {
  store: CustomerStore; userId: string; selection: CheckoutSelection; complete: (order: Order) => void; back: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"cash" | "bachs">("cash");
  const locked = useRef(false);
  const { quote, address } = selection;
  const valid = selection.fingerprint === JSON.stringify(store.cart);
  async function submit() {
    if (locked.current || !valid) return;
    locked.current = true; setBusy(true); store.setError("");
    try {
      const key = `checkout-request-${userId}`;
      await store.flushCart();
      const fingerprint = JSON.stringify([store.cartRevision, store.cart, address, method, quote.total_kobo]);
      const previous = await AsyncStorage.getItem(key);
      const saved = previous ? JSON.parse(previous) : null;
      const requestId = saved?.fingerprint === fingerprint ? saved.id : Crypto.randomUUID();
      await AsyncStorage.setItem(key, JSON.stringify({ fingerprint, id: requestId }));
      const order = await rpc<Order>("place_order", { p_lines: store.cart, p_address_id: address, p_payment_method: method, p_request_id: requestId, p_expected_total_kobo: quote.total_kobo });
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
    <Text style={ui.title}>Checkout</Text>
    <View style={{ flexDirection: "row", gap: 12 }}>
      {["Your Order", "Delivery & Payment"].map((label, index) => <View key={label} style={{ flex: 1, gap: 9 }}>
        <Text style={[ui.body, { fontWeight: index === 1 ? "700" : "500", color: index === 1 ? colors.ink : colors.muted }]}>{label}</Text>
        <View style={{ height: 6, borderRadius: 6, backgroundColor: colors.green }} />
      </View>)}
    </View>
    <View style={{ backgroundColor: colors.mint, borderRadius: 14, padding: 14, flexDirection: "row", gap: 9, alignItems: "center" }}>
      <Text style={{ color: colors.green, fontSize: 17 }}>ⓘ</Text>
      <Text style={[ui.body, { color: colors.green, fontWeight: "600" }]}>Delivery requires PIN confirmation</Text>
    </View>
    <View style={{ backgroundColor: colors.soft, marginHorizontal: -20, padding: 18 }}>
      <Text style={ui.heading}>Order summary</Text>
    </View>
    <View style={[ui.card, { backgroundColor: "#fff", padding: 16 }]}>
      {quote.lines.map((line, index) => <View key={index} style={ui.row}>
        <Text style={[ui.body, { flex: 1 }]}>{line.quantity} × {line.name}</Text>
        <Text style={ui.price}>{money(line.unit_kobo * line.quantity)}</Text>
      </View>)}
      <View style={[ui.row, { borderTopWidth: 1, borderColor: colors.line, paddingTop: 12 }]}>
        <Text style={ui.body}>Delivery</Text><Text style={ui.body}>{money(quote.fee_kobo)}</Text>
      </View>
      <View style={ui.row}><Text style={ui.heading}>Total</Text><Text style={ui.heading}>{money(quote.total_kobo)}</Text></View>
    </View>
    <Text style={ui.heading}>Delivery to</Text>
    <View style={[ui.card, { backgroundColor: "#fff", padding: 16 }]}>
      <Text style={ui.muted}>{recipient?.name} · {recipient?.phone}</Text>
      <Text style={ui.body}>{recipient?.address}</Text>
    </View>
    <Text style={ui.heading}>Payment method</Text>
    {(["cash", "bachs"] as const).map((value) => <Pressable key={value} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: method === value }}
      onPress={() => setMethod(value)} style={[ui.card, { backgroundColor: method === value ? "#f1f8f5" : "#fff", borderColor: method === value ? colors.green : colors.line, padding: 15 }]}>
      <Text style={[ui.body, { fontWeight: method === value ? "700" : "500" }]}>{method === value ? "●" : "○"}  {value === "cash" ? "Cash on delivery" : "Pay online with Bachs"}</Text>
      {value === method && <Text style={ui.muted}>{value === "cash" ? "Have the full amount ready for your rider." : "Your basket is reserved for 15 minutes. Pay securely from your order receipt."}</Text>}
    </Pressable>)}
    {!valid && <Text accessibilityRole="alert" style={ui.body}>Your basket changed. Check your delivery total again.</Text>}
    <Text style={[ui.muted, { textAlign: "center" }]}>By proceeding, you agree to our terms of use and privacy policy.</Text>
    <Button disabled={busy || !valid} label={busy ? "Confirming your order…" : `${method === "cash" ? "Place cash order" : "Make Payment"} · ${money(quote.total_kobo)}`} onPress={submit} />
    <Pressable accessibilityRole="button" disabled={busy} onPress={back} style={{ alignItems: "center", padding: 12 }}><Text style={ui.link}>Back to basket</Text></Pressable>
  </View>;
}
