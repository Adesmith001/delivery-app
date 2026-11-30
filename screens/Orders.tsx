import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useStore } from "../lib/store";
import { initialStore, money, stages, stageAt } from "../lib/catalog";
import { go } from "../lib/navigation";
import { ui, colors } from "../lib/theme";
import { Button, Icon } from "../components/ui";
export function Orders() {
  const { store, update, setError } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <ScrollView contentContainerStyle={ui.content}>
        <Text style={ui.title}>Your orders</Text>
        <Text style={ui.muted}>All your favourites, in one place.</Text>
        {!store.orders.length && (
          <View style={ui.empty}>
            <Icon name="clipboard" size={40} color={colors.green} />
            <Text style={ui.heading}>Your first order starts here</Text>
            <Button label="Explore the store" onPress={() => go("Home")} />
          </View>
        )}
        {store.orders.map((order) => (
          <Pressable
            accessibilityRole="button"
            key={order.id}
            style={ui.card}
            onPress={() => go("Tracking", { id: order.id })}
          >
            <View style={ui.row}>
              <Text style={ui.price}>{order.id}</Text>
              <Text style={ui.price}>{money(order.total)}</Text>
            </View>
            <Text style={ui.link}>{stages[stageAt(order.created)]} →</Text>
            <Text style={ui.muted}>
              {order.lines.map((line) => line.product.name).join(" · ")}
            </Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" onPress={() => setConfirm(true)}>
          <Text style={ui.link}>Reset demo</Text>
        </Pressable>
      </ScrollView>
      <Modal
        visible={confirm}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirm(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#102b2366",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View style={[ui.card, { backgroundColor: "#fff", padding: 24 }]}>
            <Text style={ui.heading}>Start a fresh demo?</Text>
            <Text style={ui.body}>
              Clear your basket and sample order history for another take.
            </Text>
            <Button
              label="Reset everything"
              onPress={async () => {
                try {
                  await update(initialStore);
                  setError("");
                  setConfirm(false);
                  go("Home");
                } catch {
                  setConfirm(false);
                }
              }}
            />
            <Button label="Keep my orders" onPress={() => setConfirm(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}
