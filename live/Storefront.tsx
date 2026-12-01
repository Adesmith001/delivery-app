import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useCustomer } from "./useCustomer";
import { client } from "./client";
import { Catalog } from "./screens/Catalog";
import { Addresses } from "./screens/Addresses";
import { Basket } from "./screens/Basket";
import { Checkout, type CheckoutSelection } from "./screens/Checkout";
import { Orders } from "./screens/Orders";
import { Button } from "../components/ui";
import { colors, ui } from "../lib/theme";

const tabs = [
  { key: "home", label: "Home", icon: "home" as const },
  { key: "search", label: "Search", icon: "search" as const },
  { key: "orders", label: "Orders", icon: "shopping-bag" as const },
  { key: "support", label: "Support", icon: "headphones" as const },
  { key: "profile", label: "Profile", icon: "user" as const },
];

export function Storefront({ userId }: { userId: string }) {
  const store = useCustomer(userId);
  const { view = "home", order } = useLocalSearchParams<{ view?: string; order?: string }>();
  const [selection, setSelection] = useState<CheckoutSelection | null>(null);
  const count = store.cart.reduce((sum, line) => sum + line.quantity, 0);
  const activeTab = view === "shop" ? "search" : view;
  const address = store.addresses[0];
  const navigate = (key: string) => router.navigate({ pathname: "/", params: { view: key } });
  const placing = view === "checkout" && !!selection;

  return <View style={{ flex: 1, backgroundColor: colors.paper }}>
    {view !== "checkout" && <View style={[ui.row, { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16, borderBottomWidth: 1, borderColor: colors.line }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Choose delivery address" onPress={() => navigate("addresses")}
        style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Feather name="map-pin" size={20} color={colors.green} />
        <View style={{ flex: 1 }}>
          <Text style={ui.muted}>Delivering to</Text>
          <Text style={ui.body} numberOfLines={1}>{address?.name ?? "Choose an address"}</Text>
        </View>
        <Feather name="chevron-down" size={19} color={colors.muted} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Basket (${count})`} onPress={() => navigate("basket")}
        style={{ flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: colors.green, borderRadius: 24, paddingHorizontal: 14, paddingVertical: 11 }}>
        <Feather name="shopping-bag" size={17} color="#fff" />
        <Text style={{ color: "#fff", fontWeight: "700" }}>{count}</Text>
      </Pressable>
    </View>}

    {!!store.error && <View style={[ui.error, { marginHorizontal: 16, marginTop: 12 }]}>
      <Text accessibilityRole="alert" style={ui.body}>{store.error}</Text>
      <Button label="Dismiss message" onPress={() => store.setError("")} />
    </View>}
    {store.loading && <ActivityIndicator accessibilityLabel="Loading store" style={{ marginTop: 12 }} />}
    {view === "addresses" ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}><Addresses store={store} /></ScrollView> :
      view === "orders" ? <ScrollView contentContainerStyle={ui.content}><Orders store={store} selected={order}
        onBasket={() => navigate("basket")} onExplore={() => navigate("search")} /></ScrollView> :
      view === "checkout" && selection ? <ScrollView contentContainerStyle={ui.content}>
        <Checkout store={store} userId={userId} selection={selection}
          back={() => navigate("basket")}
          complete={(placed) => { setSelection(null); router.navigate({ pathname: "/", params: { view: "orders", order: placed.id } }); }} />
      </ScrollView> :
      view === "basket" || view === "checkout" ? <ScrollView contentContainerStyle={ui.content}>
        <Basket store={store} onQuote={(quote, addressId) => {
          setSelection({ quote, address: addressId, fingerprint: JSON.stringify(store.cart) });
          navigate("checkout");
        }} />
      </ScrollView> :
      view === "profile" ? <ScrollView contentContainerStyle={ui.content}>
        <Text style={ui.title}>Your profile</Text>
        <View style={[ui.card, { alignItems: "center", backgroundColor: "#fff8f4", borderColor: "#fff0e8" }]}>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.peach, alignItems: "center", justifyContent: "center" }}>
            <Feather name="user" size={32} color={colors.green} />
          </View>
          <Text style={ui.heading}>Your Chowdeck account</Text>
          <Text style={ui.muted}>Manage your details, saved addresses, and orders.</Text>
        </View>
        <Button label={`Saved addresses (${store.addresses.length})`} onPress={() => navigate("addresses")} />
        <Button label="Order history" onPress={() => navigate("orders")} />
        <Button label="Sign out" onPress={() => { void client?.auth.signOut(); }} />
      </ScrollView> :
      view === "support" ? <ScrollView contentContainerStyle={ui.content}>
        <Text style={ui.title}>We’re here to help</Text>
        <Text style={ui.muted}>Find a quick answer or open a recent order to get help with a delivery.</Text>
        <View style={ui.card}>
          <Text style={ui.heading}>Need help with an order?</Text>
          <Text style={ui.body}>Check its latest status, delivery details, and payment from your order history.</Text>
          <Button label="View my orders" onPress={() => navigate("orders")} />
        </View>
        <View style={ui.card}>
          <Text style={ui.heading}>Delivery address</Text>
          <Text style={ui.body}>Review your saved addresses and confirm the map pin before checkout.</Text>
          <Button label="Manage addresses" onPress={() => navigate("addresses")} />
        </View>
      </ScrollView> : <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
        <Catalog mode={view === "search" ? "search" : "home"} store={store} />
      </ScrollView>}

    {!placing && <View style={{ position: "absolute", left: 14, right: 14, bottom: 12, borderRadius: 30, borderWidth: 1, borderColor: colors.line,
      backgroundColor: "#ffffff", paddingVertical: 8, paddingHorizontal: 4, flexDirection: "row", boxShadow: "0px 6px 22px #14362a1c" }}>
      {tabs.map((tab) => <Pressable key={tab.key} disabled={placing} accessibilityRole="button" accessibilityLabel={tab.label}
        accessibilityState={{ selected: activeTab === tab.key }} onPress={() => navigate(tab.key)}
        style={{ flex: 1, minHeight: 58, alignItems: "center", justifyContent: "center", gap: 3 }}>
        <Feather name={tab.icon} size={20} color={activeTab === tab.key ? colors.green : colors.muted} />
        <Text style={{ fontSize: 11, fontWeight: activeTab === tab.key ? "700" : "500", color: activeTab === tab.key ? colors.ink : colors.muted }}>{tab.label}</Text>
        {tab.key === "orders" && count > 0 && <View style={{ position: "absolute", right: 13, top: 1, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 10, fontWeight: "700", color: colors.ink }}>{count}</Text>
        </View>}
      </Pressable>)}
    </View>}
  </View>;
}
