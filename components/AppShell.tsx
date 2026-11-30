import { BottomNav } from "./BottomNav";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useStore } from "../lib/store";
import { go } from "../lib/navigation";
import { money, subtotal } from "../lib/catalog";
import { colors, ui } from "../lib/theme";
import { Icon, IconButton, Button } from "./ui";
import { ProductSheet, Selection } from "./ProductSheet";
import { AreaSheet } from "./AreaSheet";
import { Home } from "../screens/Home";
import { Shop } from "../screens/Shop";
import { Basket } from "../screens/Basket";
import { Checkout } from "../screens/Checkout";
import { Orders } from "../screens/Orders";
import { Tracking } from "../screens/Tracking";
export function AppShell({
  screen = "Home",
  department = "",
  id = "",
}: {
  screen?: string;
  department?: string;
  id?: string;
}) {
  const { store, ready, error, setError, placing } = useStore();
  const [selection, setSelection] = useState<Selection | null>(null),
    [areaOpen, setAreaOpen] = useState(false);
  const count = store.lines.reduce((sum, line) => sum + line.quantity, 0),
    showBasket = (screen === "Home" || screen === "Shop") && count > 0;
  if (!ready)
    return (
      <SafeAreaView style={[ui.page, { justifyContent: "center" }]}>
        <ActivityIndicator color={colors.green} />
      </SafeAreaView>
    );
  return (
    <SafeAreaView style={ui.page}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[ui.row, { paddingHorizontal: 20, paddingVertical: 14 }]}>
          {["Basket", "Checkout", "Tracking"].includes(screen) && (
            <IconButton
              label="Go back"
              name="arrow-left"
              onPress={() => (router.canGoBack() ? router.back() : go("Home"))}
            />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose delivery area"
            onPress={() => setAreaOpen(true)}
            style={[ui.row, { flex: 1, justifyContent: "flex-start", gap: 8 }]}
          >
            <Icon name="map-pin" color={colors.green} />
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontSize: 10, color: colors.muted, letterSpacing: 1 }}
              >
                DELIVER TO
              </Text>
              <Text
                numberOfLines={1}
                style={{ fontSize: 14, fontWeight: "600", color: colors.ink }}
              >
                {store.area}
              </Text>
            </View>
            <Icon name="chevron-down" size={17} />
          </Pressable>
          <View
            style={{
              backgroundColor: colors.gold,
              borderRadius: 14,
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{ fontSize: 20, fontWeight: "800", color: colors.green }}
            >
              s.
            </Text>
          </View>
        </View>
        {!!error && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setError("")}
            style={[ui.error, { marginHorizontal: 20 }]}
          >
            <Text style={ui.body}>{error} ×</Text>
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          {screen === "Home" && <Home select={setSelection} />}
          {screen === "Shop" && (
            <Shop
              key={department}
              department={department}
              select={setSelection}
            />
          )}
          {screen === "Basket" && <Basket select={setSelection} />}
          {screen === "Checkout" && <Checkout />}
          {screen === "Orders" && <Orders />}
          {screen === "Tracking" && <Tracking id={id} />}
        </View>
        {showBasket && (
          <View
            style={{ position: "absolute", bottom: 90, left: 20, right: 20 }}
          >
            <Button
              label={`View basket (${count}) · ${money(
                subtotal(store.lines)
              )} →`}
              onPress={() => go("Basket")}
            />
          </View>
        )}
        <BottomNav screen={screen} count={count} placing={placing} />
        <ProductSheet
          key={
            selection
              ? `${selection.product.id}-${selection.line?.key ?? "new"}`
              : "closed"
          }
          selection={selection}
          onClose={() => setSelection(null)}
        />
        <AreaSheet open={areaOpen} close={() => setAreaOpen(false)} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
