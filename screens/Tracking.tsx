import { useEffect, useState } from "react";
import { AppState, Pressable, ScrollView, Text, View } from "react-native";
import { useStore } from "../lib/store";
import { money, stageAt, stages } from "../lib/catalog";
import { go } from "../lib/navigation";
import { colors, ui } from "../lib/theme";
import { Button, Icon } from "../components/ui";
import { Summary } from "../components/Summary";
export function Tracking({ id }: { id: string }) {
  const { store } = useStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const listener = AppState.addEventListener("change", () =>
      setNow(Date.now())
    );
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  const order = store.orders.find((item) => item.id === id);
  if (!order)
    return (
      <View style={ui.content}>
        <Text style={ui.heading}>Order unavailable</Text>
        <Button label="View orders" onPress={() => go("Orders")} />
      </View>
    );
  const stage = stageAt(order.created, now);
  return (
    <ScrollView contentContainerStyle={ui.content}>
      <View
        style={{
          backgroundColor: colors.mint,
          padding: 24,
          borderRadius: 24,
          gap: 16,
        }}
      >
        <View style={ui.row}>
          <Icon
            name={stage === 3 ? "check-circle" : "shopping-bag"}
            size={32}
            color={colors.green}
          />
          <Text style={ui.link}>{order.id}</Text>
        </View>
        <Text style={ui.title}>
          {stage === 3 ? "At your door. Enjoy!" : "Your order is on its way"}
        </Text>
        <Text style={ui.body}>
          {stage === 3
            ? "Delivered just for you"
            : "Estimated arrival · 25–40 minutes"}
        </Text>
        <Text style={ui.muted}>Demo order · Simulated delivery</Text>
      </View>
      <View style={ui.card}>
        {stages.map((label, index) => (
          <View
            key={label}
            style={[
              ui.row,
              { justifyContent: "flex-start", paddingVertical: 9 },
            ]}
          >
            <View
              style={[
                ui.circle,
                {
                  backgroundColor: index <= stage ? colors.green : colors.soft,
                },
              ]}
            >
              <Icon
                name={index <= stage ? "check" : "clock"}
                color={index <= stage ? "#fff" : colors.muted}
              />
            </View>
            <Text
              style={[ui.body, { fontWeight: index === stage ? "700" : "400" }]}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>
      <Text style={ui.heading}>Your receipt</Text>
      <View style={ui.card}>
        {order.lines.map((line) => (
          <View key={line.key} style={ui.row}>
            <View style={{ flex: 1 }}>
              <Text style={ui.body}>
                {line.quantity} × {line.product.name}
              </Text>
              {line.extra && <Text style={ui.muted}>With extra plantain</Text>}
            </View>
            <Text style={ui.price}>
              {money(
                (line.product.price + (line.extra ? 50000 : 0)) * line.quantity
              )}
            </Text>
          </View>
        ))}
        <Summary amount={order.subtotal} fee={order.total - order.subtotal} />
      </View>
      <View style={ui.card}>
        <Text style={ui.price}>Delivered to</Text>
        <Text style={ui.body}>
          {order.name} · {order.phone}
        </Text>
        <Text style={ui.muted}>{order.address}</Text>
        <Text style={ui.muted}>Demo payment · No money charged</Text>
      </View>
      <Button label="Back to the store" onPress={() => go("Home")} />
    </ScrollView>
  );
}
