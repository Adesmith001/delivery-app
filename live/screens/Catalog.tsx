import { useState } from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { products as demoProducts, money } from "../../lib/catalog";
import { Button, Quantity, Section } from "../../components/ui";
import { ui, colors } from "../../lib/theme";
import type { CustomerStore } from "../useCustomer";
import type { Product } from "../contracts";

const categoryColors = ["#fdf2f5", "#ecf9f5", "#f1edfc", "#eef5fa", "#fff7e2", "#fceef4"];

function Item({ product, store }: { product: Product; store: CustomerStore }) {
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const options = store.modifiers.filter((item) => item.product_id === product.id);
  const picture = product.image_url ? { uri: product.image_url } : demoProducts.find((p) => p.id === product.id)?.image;
  const amount = product.price_kobo + options.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + item.price_kobo, 0);
  return <View style={[ui.card, { width: 252, padding: 12, gap: 10, backgroundColor: "#fff" }]}>
    {picture ? <Image source={picture} resizeMode="cover" style={{ width: "100%", height: 148, borderRadius: 15, backgroundColor: colors.soft }} /> :
      <View style={{ width: "100%", height: 148, borderRadius: 15, backgroundColor: colors.mint, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 36 }}>🍲</Text>
      </View>}
    <Text style={ui.heading} numberOfLines={2}>{product.name}</Text>
    {!!product.description && <Text style={ui.muted} numberOfLines={2}>{product.description}</Text>}
    {options.map((option) => <Pressable key={option.id} accessibilityRole="checkbox"
      accessibilityState={{ checked: selected.includes(option.id) }} style={[ui.row, { gap: 6 }]}
      onPress={() => setSelected((values) => values.includes(option.id) ? values.filter((id) => id !== option.id) : [...values, option.id])}>
      <Text style={[ui.body, { flex: 1 }]} numberOfLines={1}>{selected.includes(option.id) ? "☑" : "☐"} {option.name}</Text><Text style={ui.muted}>+{money(option.price_kobo)}</Text>
    </Pressable>)}
    <View style={ui.row}>
      <Text style={ui.price}>{money(amount * quantity)}</Text>
      <Quantity value={quantity} onChange={(delta) => setQuantity(Math.max(1, Math.min(99, product.stock, quantity + delta)))} />
    </View>
    <Button disabled={!store.cartReady || product.stock < quantity} label={product.stock < 1 ? "Sold out" : `Add to basket · ${money(amount * quantity)}`}
      onPress={() => store.add({ product_id: product.id, quantity, modifier_ids: selected })} />
  </View>;
}

export function Catalog({ store, mode = "home" }: { store: CustomerStore; mode?: "home" | "search" }) {
  const [search, setSearch] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [department, setDepartment] = useState("");
  const [category, setCategory] = useState("");
  const visible = store.products.filter((product) => (!department || product.department === department) &&
    (!category || product.category_id === category) && product.name.toLowerCase().includes(search.trim().toLowerCase()));
  const addRecent = () => {
    const value = search.trim();
    if (value) setRecent((values) => [value, ...values.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 4));
  };
  const categories = store.categories.filter((item) => !department || item.department === department);

  return <View style={{ gap: 22 }}>
    {mode === "home" ? <>
      <View style={{ gap: 5 }}>
        <Text style={ui.title}>What are you craving?</Text>
        <Text style={ui.muted}>Meals and everyday essentials, one delivery.</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={() => setDepartment("restaurant")}
        style={{ backgroundColor: colors.green, borderRadius: 20, padding: 20, gap: 8 }}>
        <Text style={{ color: "#d5f4e9", fontSize: 13, fontWeight: "700" }}>GOOD FOOD, CLOSE BY</Text>
        <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700", maxWidth: 250 }}>Find something lovely to eat</Text>
        <Text style={{ color: "#d5f4e9", fontSize: 14 }}>Browse local restaurants  →</Text>
      </Pressable>
      <Section title="Categories" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {categories.slice(0, 8).map((item, index) => <Pressable key={item.id} accessibilityRole="button" onPress={() => { setCategory(item.id); setDepartment(item.department); }}
          style={{ width: "48%", minHeight: 76, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: categoryColors[index % categoryColors.length], justifyContent: "center" }}>
          <Text style={{ fontSize: 18, marginBottom: 3 }}>{["🥐", "🍉", "🍛", "🍕", "🥗", "🥤"][index % 6]}</Text>
          <Text style={[ui.body, { fontWeight: "600" }]} numberOfLines={1}>{item.name}</Text>
        </Pressable>)}
      </View>
      <Section title="Popular near you" action="See all" onPress={() => { setDepartment(""); setCategory(""); }} />
    </> : <>
      <TextInput accessibilityLabel="Search products" placeholder="⌕  Food" value={search} onChangeText={setSearch}
        onSubmitEditing={addRecent} returnKeyType="search" style={[ui.input, { minHeight: 58, borderRadius: 20 }]} />
      {!!recent.length && <View style={{ gap: 12 }}>
        <Section title="Recent searches" />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {recent.map((term) => <Pressable key={term} accessibilityRole="button" onPress={() => setSearch(term)}
            style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 22, paddingHorizontal: 13, paddingVertical: 9 }}>
            <Text style={ui.body}>◷  {term}</Text>
          </Pressable>)}
        </View>
      </View>}
      <Section title="Categories" />
    </>}

    <View style={{ flexDirection: "row", gap: 9 }}>
      {[{ id: "", label: "All" }, { id: "restaurant", label: "Restaurants" }, { id: "supermarket", label: "Local markets" }].map((value) =>
        <Pressable accessibilityRole="button" key={value.id} onPress={() => { setDepartment(value.id); setCategory(""); }}
          style={{ backgroundColor: department === value.id ? colors.green : colors.soft, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 22 }}>
          <Text style={{ color: department === value.id ? "#fff" : colors.ink, fontWeight: "600", fontSize: 13 }}>{value.label}</Text>
        </Pressable>)}
    </View>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {[{ id: "", name: "Everything", department: "" }, ...categories].map((item) =>
        <Pressable accessibilityRole="button" key={item.id || "all-categories"} onPress={() => setCategory(item.id)}
          style={{ backgroundColor: category === item.id ? colors.mint : "#f8f8f7", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 }}>
          <Text style={[ui.muted, { color: category === item.id ? colors.green : colors.ink }]}>{item.name}</Text>
        </Pressable>)}
    </View>
    {mode === "search" && <Section title="You’ll love these" />}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 4 }}>
      {visible.map((product) => <Item key={product.id} product={product} store={store} />)}
    </ScrollView>
    {!store.loading && !visible.length && <Text style={ui.body}>No products found. Try another search or refresh the store.</Text>}
  </View>;
}
