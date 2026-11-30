import { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { products, money, deliveryFee } from "../lib/catalog";
import { colors, ui } from "../lib/theme";
import { useStore } from "../lib/store";
import { Icon, Section } from "../components/ui";
import { ProductCard } from "../components/ProductCard";
import { Selection } from "../components/ProductSheet";
export function Shop({
  department = "",
  select,
}: {
  department?: string;
  select: (s: Selection) => void;
}) {
  const { add } = useStore();
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All"),
    [active, setActive] = useState(department);
  const categories = [
    "All",
    ...new Set(
      products
        .filter((p) => !active || p.department === active)
        .map((p) => p.category)
    ),
  ];
  const visible = products.filter(
    (p) =>
      (!active || p.department === active) &&
      (category === "All" || p.category === category) &&
      `${p.name} ${p.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={ui.content}
    >
      {!!active && (
        <>
          <Image
            source={
              active === "Restaurant" ? products[0].image : products[10].image
            }
            style={{ height: 190, width: "100%", borderRadius: 22 }}
          />
          <View style={{ gap: 8 }}>
            <Text style={ui.title}>
              Store - demo {active === "Restaurant" ? "Kitchen" : "Market"}
            </Text>
            <Text style={ui.muted}>
              {active === "Restaurant"
                ? "Fresh meals, familiar favourites"
                : "Everyday essentials, all in one place"}
            </Text>
            <View style={[ui.row, ui.card]}>
              <View>
                <Text style={ui.muted}>Delivery</Text>
                <Text style={ui.body}>{money(deliveryFee)}</Text>
              </View>
              <View>
                <Text style={ui.muted}>Arrival</Text>
                <Text style={ui.body}>25–40 min</Text>
              </View>
              <View>
                <Text style={ui.muted}>Location</Text>
                <Text style={ui.body}>One store</Text>
              </View>
            </View>
          </View>
        </>
      )}
      {!active && <Section title="Find your favourites" />}
      <View style={[ui.input, ui.row]}>
        <Icon name="search" color={colors.muted} />
        <TextInput
          accessibilityLabel="Search products"
          placeholder="Meals, groceries, drinks…"
          value={query}
          onChangeText={setQuery}
          style={{ flex: 1, fontSize: 15, color: colors.ink }}
        />
        {!!query && (
          <Pressable
            accessibilityLabel="Clear search"
            onPress={() => setQuery("")}
          >
            <Icon name="x" size={18} />
          </Pressable>
        )}
      </View>
      <View style={ui.row}>
        {["", "Restaurant", "Supermarket"].map((d) => (
          <Pressable
            key={d}
            accessibilityRole="button"
            onPress={() => {
              setActive(d);
              setCategory("All");
            }}
            style={{
              paddingVertical: 12,
              borderBottomWidth: 2,
              borderColor: active === d ? colors.green : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: active === d ? "700" : "400",
                color: active === d ? colors.green : colors.muted,
              }}
            >
              {d || "Everything"}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {categories.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategory(c)}
            accessibilityRole="button"
            style={{
              paddingHorizontal: 18,
              paddingVertical: 11,
              borderRadius: 24,
              backgroundColor: c === category ? colors.green : colors.soft,
            }}
          >
            <Text
              style={{
                color: c === category ? "#fff" : colors.ink,
                fontWeight: "600",
              }}
            >
              {c}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View>
        {visible.map((p) => (
          <ProductCard
            list
            key={p.id}
            product={p}
            onSelect={() => p.available && select({ product: p })}
            onAdd={() =>
              p.department === "Restaurant" ? select({ product: p }) : add(p)
            }
          />
        ))}
        {!visible.length && (
          <View style={ui.empty}>
            <Icon name="search" size={32} />
            <Text style={ui.heading}>No matches yet</Text>
            <Text style={ui.muted}>Try a different name or category.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

