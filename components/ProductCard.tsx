import { Image, Pressable, Text, View } from "react-native";
import { Product, money } from "../lib/catalog";
import { colors, ui } from "../lib/theme";

export function ProductCard({
  product: p,
  onSelect,
  onAdd,
  list = false,
}: {
  product: Product;
  onSelect: () => void;
  onAdd: () => void;
  list?: boolean;
}) {
  const picture = (
    <Image
      source={p.image}
      resizeMode="cover"
      style={{
        width: "100%",
        height: list ? 112 : 142,
        borderRadius: 16,
        opacity: p.available ? 1 : 0.45,
      }}
    />
  );
  const add = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Add ${p.name}`}
      disabled={!p.available}
      onPress={onAdd}
      style={{
        position: "absolute",
        bottom: 6,
        right: 6,
        backgroundColor: colors.mint,
        borderRadius: 18,
        minHeight: 38,
        minWidth: 50,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: colors.green, fontWeight: "700" }}>
        {p.available ? "Add +" : "Sold out"}
      </Text>
    </Pressable>
  );
  if (list)
    return (
      <View
        style={[
          ui.row,
          {
            paddingVertical: 20,
            borderBottomWidth: 1,
            borderColor: colors.line,
            alignItems: "stretch",
          },
        ]}
      >
        <Pressable
          onPress={onSelect}
          style={{ flex: 1, gap: 7, paddingRight: 14 }}
        >
          <Text style={ui.price}>{p.name}</Text>
          <Text style={ui.muted}>
            {p.size} · {p.category}
          </Text>
          <Text style={[ui.price, { marginTop: "auto" }]}>
            {money(p.price)}
          </Text>
        </Pressable>
        <View style={{ width: 112 }}>
          {picture}
          {add}
        </View>
      </View>
    );
  return (
    <View style={{ width: 166, gap: 8 }}>
      <Pressable accessibilityLabel={`View ${p.name}`} onPress={onSelect}>
        {picture}
      </Pressable>
      <View style={{ position: "absolute", top: 98, right: 0 }}>{add}</View>
      <Text style={ui.price} numberOfLines={2}>
        {p.name}
      </Text>
      <Text style={ui.muted}>{p.size}</Text>
      <Text style={ui.price}>{money(p.price)}</Text>
    </View>
  );
}
