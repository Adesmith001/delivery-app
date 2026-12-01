import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { client, rpc } from "../client";
import type { Order, Tracking } from "../contracts";
import type { CustomerStore } from "../useCustomer";
import { Button } from "../../components/ui";
import { money } from "../../lib/catalog";
import { colors, ui } from "../../lib/theme";
import { PayButton } from "../PayButton";

export function Orders({ store, selected, onBasket, onExplore }: { store: CustomerStore; selected?: string; onBasket: () => void; onExplore: () => void }) {
  const [open, setOpen] = useState(selected ?? "");
  const [tab, setTab] = useState<"cart" | "ongoing">(selected ? "ongoing" : "cart");
  const [tracking, setTracking] = useState<Tracking | null>(null);
  const [items, setItems] = useState<{ id: string; name: string; quantity: number; unit_kobo: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  useEffect(() => { if (selected) { setOpen(selected); setTab("ongoing"); } }, [selected]);
  useEffect(() => {
    if (!open) return;
    let active = true;
    setTracking(null); setItems([]); setConfirmCancel(false);
    async function load() {
      try {
        const [next, receipt] = await Promise.all([
          rpc<Tracking>("track_order", { p_order_id: open }),
          client!.from("order_items").select("id,name,quantity,unit_kobo").eq("order_id", open),
        ]);
        if (receipt.error) throw new Error(receipt.error.message);
        if (active) { setTracking(next); setItems(receipt.data); }
      } catch (error) { if (active) store.setError(error instanceof Error ? error.message : "Could not refresh delivery details."); }
    }
    void load();
    const timer = setInterval(() => { void load(); }, 10000);
    return () => { active = false; clearInterval(timer); };
  }, [open, store.setError]);
  async function cancel(order: Order) {
    if (!confirmCancel) { setConfirmCancel(true); return; }
    setBusy(true);
    try {
      const next = await rpc<Order>("cancel_order", { p_order_id: order.id });
      setTracking((previous) => previous ? { order: next, location: null } : null);
      await store.refresh(); setConfirmCancel(false);
    } catch (error) { store.setError(error instanceof Error ? error.message : "Cancellation could not be confirmed. Please refresh."); }
    finally { setBusy(false); }
  }
  const count = store.cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = store.cart.reduce((sum, line) => {
    const product = store.products.find((item) => item.id === line.product_id);
    const extras = store.modifiers.filter((item) => line.modifier_ids?.includes(item.id));
    return sum + ((product?.price_kobo ?? 0) + extras.reduce((total, item) => total + item.price_kobo, 0)) * line.quantity;
  }, 0);

  return <View style={{ gap: 18 }}>
    <Text style={ui.title}>Orders</Text>
    <View style={{ flexDirection: "row", padding: 5, gap: 5, backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, borderRadius: 20 }}>
      {([ ["cart", "My Cart"], ["ongoing", "Ongoing"] ] as const).map(([key, label]) => <Pressable key={key} accessibilityRole="button"
        accessibilityState={{ selected: tab === key }} onPress={() => { setTab(key); if (key === "cart") setOpen(""); }}
        style={{ flex: 1, alignItems: "center", paddingVertical: 13, borderRadius: 15, backgroundColor: tab === key ? "#ffecaa" : "transparent" }}>
        <Text style={[ui.body, { fontWeight: "700" }]}>{label}</Text>
      </Pressable>)}
    </View>

    {tab === "cart" ? <>
      <Pressable accessibilityRole="button" onPress={() => setTab("ongoing")}
        style={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 17, backgroundColor: "#fff9e6", borderColor: "#f8e5a1", borderWidth: 1, borderRadius: 20 }}>
        <Feather name="archive" size={23} color={colors.green} />
        <Text style={[ui.heading, { flex: 1 }]}>Order history</Text>
        <Feather name="arrow-right" size={21} color={colors.ink} />
      </Pressable>
      {count ? <View style={ui.card}>
        <Text style={ui.heading}>{count} item{count === 1 ? "" : "s"} in your cart</Text>
        <Text style={ui.body}>Estimated items total · {money(cartTotal)}</Text>
        <Button label="Review your cart" onPress={onBasket} />
      </View> : <View style={[ui.empty, { paddingTop: 68, gap: 12 }]}>
        <Feather name="shopping-bag" size={54} color="#999e9b" />
        <Text style={[ui.heading, { textAlign: "center" }]}>Your cart is empty!</Text>
        <Text style={[ui.muted, { textAlign: "center", maxWidth: 275 }]}>Add items from any store and they’ll line up here.</Text>
        <Button label="Explore vendors" onPress={onExplore} />
      </View>}
    </> : <>
      {!store.orders.length && <View style={ui.empty}>
        <Feather name="package" size={46} color={colors.muted} />
        <Text style={ui.heading}>No active orders yet</Text>
        <Text style={ui.muted}>Your deliveries will appear here.</Text>
      </View>}
      {store.orders.map((order) => <View style={[ui.card, { padding: 0, gap: 0, overflow: "hidden" }]} key={order.id}>
        <View style={[ui.row, { padding: 16, justifyContent: "flex-start" }]}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#f8e9e7", alignItems: "center", justifyContent: "center" }}>
            <Feather name="shopping-bag" size={20} color={colors.green} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[ui.heading, { fontSize: 18 }]}>Order #{order.id.slice(0, 8)}</Text>
            <Text style={ui.muted}>{order.status.replace(/_/g, " ")}</Text>
          </View>
          <Text style={ui.price}>{money(order.total_kobo)}</Text>
        </View>
        <View style={{ borderTopWidth: 1, borderColor: colors.line, padding: 15, gap: 5 }}>
          <Text style={ui.body}>{new Date(order.created_at).toLocaleString()}</Text>
          {order.address && <Text style={ui.muted} numberOfLines={1}>Delivering to {order.address.address}</Text>}
        </View>
        <View style={{ backgroundColor: "#f5f7f6", padding: 10 }}>
          <Button label={open === order.id ? "Close receipt" : "View receipt and delivery"} onPress={() => setOpen(open === order.id ? "" : order.id)} />
        </View>
        {open === order.id && tracking && <View style={{ gap: 14, padding: 16 }}>
          <Text style={ui.heading}>{tracking.order.status.replace(/_/g, " ")}</Text>
          <Text style={ui.body}>{tracking.order.address.address}</Text>
          {items.map((item) => <Text style={ui.body} key={item.id}>{item.quantity} × {item.name} · {money(item.quantity * item.unit_kobo)}</Text>)}
          <Text style={ui.body}>Delivery {money(tracking.order.fee_kobo)}</Text><Text style={ui.price}>Total {money(tracking.order.total_kobo)}</Text>
          <Text style={ui.body}>Payment {tracking.order.payment_status.replace(/_/g, " ")}</Text>
          {tracking.order.status === "awaiting_payment" && <><Text style={ui.muted}>Payment confirmation updates automatically after Bachs processes your payment.</Text>
            <PayButton orderId={order.id} onError={store.setError} refresh={store.refresh} /></>}
          {tracking.order.pin && !["delivered", "cancelled"].includes(tracking.order.status) && <Text style={ui.heading}>Delivery PIN {tracking.order.pin}</Text>}
          <Text style={ui.muted}>Share your PIN when you receive your delivery.</Text>
          {!!tracking.order.exception_reason && <Text style={ui.body}>{tracking.order.exception_reason}</Text>}
          {["placed", "awaiting_payment"].includes(tracking.order.status) && <Button disabled={busy}
            label={confirmCancel ? "Confirm cancellation" : "Cancel order"} onPress={() => cancel(tracking.order)} />}
        </View>}
      </View>)}
    </>}
  </View>;
}
