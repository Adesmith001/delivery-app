import { useState } from "react";
import { Image, Pressable, Text, TextInput, View } from "react-native";
import { products as demoProducts, money } from "../../lib/catalog";
import { Button, Quantity } from "../../components/ui";
import { ui, colors } from "../../lib/theme";
import type { CustomerStore } from "../useCustomer";
import type { Product } from "../contracts";

function Item({ product, store }: { product: Product; store: CustomerStore }) {
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const options = store.modifiers.filter((item) => item.product_id === product.id);
  const picture = product.image_url ? { uri: product.image_url } : demoProducts.find((p) => p.id === product.id)?.image;
  const amount = product.price_kobo + options.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + item.price_kobo, 0);
  return <View style={[ui.card, { gap: 14 }]}>
    {picture && <Image source={picture} style={{ width: "100%", height: 180, borderRadius: 14 }} />}
    <View style={ui.row}><Text style={[ui.heading, { flex: 1 }]}>{product.name}</Text><Text style={ui.price}>{money(product.price_kobo)}</Text></View>
    {!!product.description && <Text style={ui.muted}>{product.description}</Text>}
    {options.map((option) => <Pressable key={option.id} accessibilityRole="checkbox"
      accessibilityState={{ checked: selected.includes(option.id) }} style={ui.row}
      onPress={() => setSelected((values) => values.includes(option.id) ? values.filter((id) => id !== option.id) : [...values, option.id])}>
      <Text style={ui.body}>{selected.includes(option.id) ? "☑" : "☐"} {option.name}</Text><Text>{money(option.price_kobo)}</Text>
    </Pressable>)}
    <Quantity value={quantity} onChange={(delta) => setQuantity(Math.max(1, Math.min(99, product.stock, quantity + delta)))} />
    <Button disabled={!store.cartReady || product.stock < quantity} label={product.stock < 1 ? "Sold out" : `Add to basket · ${money(amount * quantity)}`}
      onPress={() => store.add({ product_id: product.id, quantity, modifier_ids: selected })} />
  </View>;
}
export function Catalog({ store }: { store: CustomerStore }) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [category, setCategory] = useState("");
  const visible = store.products.filter((product) => (!department || product.department === department) &&
    (!category || product.category_id === category) && product.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <View style={{ gap: 20 }}>
    <Text style={ui.title}>What are you craving?</Text>
    <Text style={ui.muted}>Meals and everyday essentials, one delivery.</Text>
    <TextInput accessibilityLabel="Search products" placeholder="Search your favourites" value={search} onChangeText={setSearch} style={ui.input} />
    <View style={ui.row}>{["", "restaurant", "supermarket"].map((value) => <Pressable accessibilityRole="button" key={value}
      onPress={() => { setDepartment(value); setCategory(""); }} style={{ paddingVertical: 12, borderBottomWidth: 2, borderColor: department === value ? colors.green : "transparent" }}>
      <Text style={ui.body}>{value || "Everything"}</Text></Pressable>)}</View>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {[{ id: "", name: "All", department: "" }, ...store.categories.filter((item) => !department || item.department === department)].map((item) =>
        <Pressable accessibilityRole="button" key={item.id} onPress={() => setCategory(item.id)} style={{ backgroundColor: category === item.id ? colors.mint : colors.soft, padding: 12, borderRadius: 20 }}>
          <Text>{item.name}</Text></Pressable>)}
    </View>
    {visible.map((product) => <Item key={product.id} product={product} store={store} />)}
    {!store.loading && !visible.length && <Text style={ui.body}>No products found. Try another search or refresh the store.</Text>}
  </View>;
}
