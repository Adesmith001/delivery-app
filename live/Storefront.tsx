import { useLocalSearchParams, router } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useCustomer } from "./useCustomer";
import { client } from "./client";
import { Catalog } from "./screens/Catalog";
import { Addresses } from "./screens/Addresses";
import { Basket } from "./screens/Basket";
import { Button } from "../components/ui";
import { colors, ui } from "../lib/theme";

export function Storefront({ userId }: { userId: string }) {
  const store = useCustomer(userId);
  const { view = "shop" } = useLocalSearchParams<{ view?: string }>();
  const count = store.cart.reduce((sum, line) => sum + line.quantity, 0);
  return <View style={{ flex: 1 }}>
    <View style={[ui.row, { padding: 20 }]}>
      <Text style={[ui.heading, { color: colors.green }]}>Store</Text>
      <Pressable accessibilityRole="button" onPress={() => { void client?.auth.signOut(); }}><Text style={ui.link}>Sign out</Text></Pressable>
    </View>
    <View style={[ui.row, { paddingHorizontal: 20 }]}>
      {[["shop", "Shop"], ["basket", `Basket (${count})`], ["addresses", "Addresses"]].map(([key, label]) =>
        <Pressable key={key} accessibilityRole="button" onPress={() => router.navigate({ pathname: "/", params: { view: key } })}
          style={{ paddingVertical: 14, borderBottomWidth: 2, borderColor: view === key ? colors.green : "transparent" }}>
          <Text style={ui.body}>{label}</Text></Pressable>)}
    </View>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
      {!!store.error && <View style={ui.card}><Text accessibilityRole="alert" style={ui.body}>{store.error}</Text>
        <Button label="Dismiss message" onPress={() => store.setError("")} /></View>}
      {store.loading && <ActivityIndicator accessibilityLabel="Loading store" />}
      <Button label="Refresh store" onPress={() => { void store.refresh(); }} />
      {view === "addresses" ? <Addresses store={store} /> : view === "basket" ? <Basket store={store} /> : <Catalog store={store} />}
    </ScrollView>
  </View>;
}
