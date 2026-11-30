import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { rpc } from "../client";
import type { Quote } from "../contracts";
import type { CustomerStore } from "../useCustomer";
import { money } from "../../lib/catalog";
import { Button, Quantity } from "../../components/ui";
import { ui } from "../../lib/theme";

export function Basket({ store, onQuote }: { store: CustomerStore; onQuote?: (quote: Quote, address: string) => void }) {
  const [address, setAddress] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const fingerprint = JSON.stringify([store.cart, address]);
  const latest = useRef(fingerprint);
  const quoted = useRef("");
  latest.current = fingerprint;
  useEffect(() => { setQuote(null); }, [address, store.cart]);
  async function calculate() {
    const requested = fingerprint;
    setBusy(true); setQuote(null);
    try {
      const next = await rpc<Quote>("quote_order", { p_lines: store.cart, p_address_id: address });
      if (latest.current === requested) { quoted.current = requested; setQuote(next); }
    } catch (error) { store.setError(error instanceof Error ? error.message : "Could not calculate delivery. Please retry."); }
    finally { setBusy(false); }
  }
  return <View style={{ gap: 18 }}>
    <Text style={ui.title}>Your basket</Text>
    {!store.cart.length && <Text style={ui.body}>Add meals or groceries to get started.</Text>}
    {store.cart.map((line, index) => {
      const product = store.products.find((product) => product.id === line.product_id);
      const extras = store.modifiers.filter((modifier) => line.modifier_ids?.includes(modifier.id));
      return <View key={`${line.product_id}-${index}`} style={ui.card}>
        <Text style={ui.heading}>{product?.name ?? "Product unavailable"}</Text>
        {extras.map((extra) => <Text key={extra.id} style={ui.muted}>{extra.name}</Text>)}
        <Text style={ui.price}>{money(((product?.price_kobo ?? 0) + extras.reduce((sum, item) => sum + item.price_kobo, 0)) * line.quantity)}</Text>
        <Quantity value={line.quantity} onChange={(delta) => store.setCart((previous) => previous.map((item, i) => i === index ? { ...item, quantity: Math.min(99, item.quantity + delta) } : item).filter((item) => item.quantity > 0))} />
        <Button label="Remove item" onPress={() => store.setCart((previous) => previous.filter((_item, i) => i !== index))} />
      </View>;
    })}
    <Text style={ui.heading}>Deliver to</Text>
    {!store.addresses.length && <Text style={ui.body}>Save a confirmed address in Addresses first.</Text>}
    {store.addresses.map((item) => <Pressable key={item.id} accessibilityRole="radio" accessibilityState={{ checked: address === item.id }}
      onPress={() => setAddress(item.id)} style={ui.card}>
      <Text style={ui.price}>{address === item.id ? "●" : "○"} {item.name}</Text><Text style={ui.body}>{item.address}</Text>
    </Pressable>)}
    <Button disabled={busy || !address || !store.cart.length} label={busy ? "Checking prices and stock…" : "Check delivery and total"} onPress={calculate} />
    {quote && quoted.current === fingerprint && <View style={ui.card}>
      <Text style={ui.body}>Items {money(quote.subtotal_kobo)}</Text><Text style={ui.body}>Delivery {money(quote.fee_kobo)}</Text>
      <Text style={ui.heading}>Total {money(quote.total_kobo)}</Text>
      {onQuote && <Button label="Continue to checkout" onPress={() => onQuote(quote, address)} />}
    </View>}
  </View>;
}
