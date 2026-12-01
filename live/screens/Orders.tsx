import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { client, rpc } from "../client";
import type { Order, Tracking } from "../contracts";
import type { CustomerStore } from "../useCustomer";
import { Button } from "../../components/ui";
import { money } from "../../lib/catalog";
import { ui } from "../../lib/theme";

export function Orders({ store, selected }: { store: CustomerStore; selected?: string }) {
  const [open, setOpen] = useState(selected ?? "");
  const [tracking, setTracking] = useState<Tracking | null>(null);
  const [items, setItems] = useState<{ id: string; name: string; quantity: number; unit_kobo: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  useEffect(() => { if (selected) setOpen(selected); }, [selected]);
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
  return <View style={{ gap: 18 }}>
    <Text style={ui.title}>Your orders</Text>
    {!store.loading && !store.orders.length && <Text style={ui.body}>Your first delivery starts in the shop.</Text>}
    {store.orders.map((order) => <View style={ui.card} key={order.id}>
      <Text style={ui.heading}>#{order.id.slice(0, 8)}</Text><Text style={ui.body}>{order.status.replace(/_/g, " ")} · {money(order.total_kobo)}</Text>
      <Text style={ui.muted}>{new Date(order.created_at).toLocaleString()}</Text>
      <Button label={open === order.id ? "Close receipt" : "View receipt and delivery"} onPress={() => setOpen(open === order.id ? "" : order.id)} />
      {open === order.id && tracking && <View style={{ gap: 14 }}>
        <Text style={ui.heading}>{tracking.order.status.replace(/_/g, " ")}</Text>
        <Text style={ui.body}>{tracking.order.address.address}</Text>
        {items.map((item) => <Text style={ui.body} key={item.id}>{item.quantity} × {item.name} · {money(item.quantity * item.unit_kobo)}</Text>)}
        <Text style={ui.body}>Delivery {money(tracking.order.fee_kobo)}</Text><Text style={ui.price}>Total {money(tracking.order.total_kobo)}</Text>
        <Text style={ui.body}>Payment {tracking.order.payment_status.replace(/_/g, " ")}</Text>
        {tracking.order.pin && !["delivered", "cancelled"].includes(tracking.order.status) && <Text style={ui.heading}>Delivery PIN {tracking.order.pin}</Text>}
        <Text style={ui.muted}>Share your PIN when you receive your delivery.</Text>
        {!!tracking.order.exception_reason && <Text style={ui.body}>{tracking.order.exception_reason}</Text>}
        {["placed", "awaiting_payment"].includes(tracking.order.status) && <Button disabled={busy}
          label={confirmCancel ? "Confirm cancellation" : "Cancel order"} onPress={() => cancel(tracking.order)} />}
      </View>}
    </View>)}
  </View>;
}
