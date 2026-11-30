import { Pressable, ScrollView, Text, View, Image } from "react-native";
import { useStore } from "../lib/store";
import { areas, money, subtotal, lineTotal } from "../lib/catalog";
import { go } from "../lib/navigation";
import { colors, ui } from "../lib/theme";
import { Button, Icon, IconButton, Quantity } from "../components/ui";
import { Summary } from "../components/Summary";
import { Selection } from "../components/ProductSheet";
export function Basket({ select }: { select: (s: Selection) => void }) {
  const { store, change, remove } = useStore();
  if (!store.lines.length)
    return (
      <View style={ui.content}>
        <Text style={ui.title}>Review your order</Text>
        <View style={ui.empty}>
          <Icon name="shopping-bag" size={50} color={colors.green} />
          <Text style={ui.heading}>Your basket is waiting</Text>
          <Text style={ui.muted}>
            Something delicious is just a few taps away.
          </Text>
          <Button label="Explore the store" onPress={() => go("Home")} />
        </View>
      </View>
    );
  return (
    <ScrollView contentContainerStyle={ui.content}>
      <Text style={ui.title}>Review your order</Text>
      <View style={ui.row}>
        {["Your order", "Delivery & payment"].map((title, i) => (
          <View key={title} style={{ flex: 1, gap: 12 }}>
            <Text
              style={{
                color: i ? colors.muted : colors.green,
                fontWeight: "600",
              }}
            >
              {title}
            </Text>
            <View
              style={{
                height: 5,
                borderRadius: 5,
                backgroundColor: i ? colors.line : colors.green,
              }}
            />
          </View>
        ))}
      </View>
      {["Restaurant", "Supermarket"].map((department) => (
        <View key={department} style={{ gap: 16 }}>
          {store.lines.some((l) => l.product.department === department) && (
            <Text style={ui.heading}>{department}</Text>
          )}
          {store.lines
            .filter((l) => l.product.department === department)
            .map((line) => (
              <View key={line.key} style={ui.card}>
                <View style={ui.row}>
                  <Image
                    source={line.product.image}
                    style={{ height: 68, width: 68, borderRadius: 14 }}
                  />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={ui.price}>{line.product.name}</Text>
                    <Text style={ui.muted}>{money(lineTotal(line))}</Text>
                  </View>
                  <IconButton
                    label={`Remove ${line.product.name}`}
                    name="trash-2"
                    onPress={() => remove(line)}
                  />
                </View>
                <View style={ui.row}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => select({ product: line.product, line })}
                  >
                    <Text style={ui.link}>Edit selections →</Text>
                  </Pressable>
                  <Quantity
                    value={line.quantity}
                    onChange={(delta) => change(line, delta)}
                  />
                </View>
                {line.extra && (
                  <View style={[ui.badge, ui.row]}>
                    <Text style={ui.body}>Extra plantain</Text>
                    <Text style={ui.muted}>₦500 / item</Text>
                  </View>
                )}
              </View>
            ))}
        </View>
      ))}
      <Summary amount={subtotal(store.lines)} />
      {!areas.includes(store.area) && (
        <Text style={{ color: "#aa4937" }}>
          Delivery is unavailable in this area. Choose Lekki Phase 1 or Victoria
          Island.
        </Text>
      )}
      <Button
        label="Continue to checkout →"
        disabled={!areas.includes(store.area)}
        onPress={() => go("Checkout")}
      />
    </ScrollView>
  );
}
