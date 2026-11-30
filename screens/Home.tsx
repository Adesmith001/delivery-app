import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { products } from "../lib/catalog";
import { colors, ui } from "../lib/theme";
import { go } from "../lib/navigation";
import { Section, Icon } from "../components/ui";
import { ProductCard } from "../components/ProductCard";
import { Selection } from "../components/ProductSheet";
import { useStore } from "../lib/store";
export function Home({ select }: { select: (s: Selection) => void }) {
  const { add } = useStore();
  const shortcuts = [
    {
      name: "Restaurant",
      image: products[0].image,
      color: "#fff1d3",
      sub: "Freshly made",
    },
    {
      name: "Supermarket",
      image: products[10].image,
      color: "#e4f5ee",
      sub: "Daily essentials",
    },
  ];
  return (
    <ScrollView contentContainerStyle={ui.content}>
      <View style={{ gap: 6 }}>
        <Text style={ui.title}>What are you craving?</Text>
        <Text style={ui.muted}>Your neighbourhood store, delivered.</Text>
      </View>
      <Pressable
        onPress={() => go("Shop")}
        accessibilityRole="button"
        style={[ui.input, ui.row, { justifyContent: "flex-start" }]}
      >
        <Icon name="search" color={colors.muted} />
        <Text style={ui.muted}>Find your next favourite</Text>
      </Pressable>
      <Pressable
        onPress={() => go("Shop", { department: "Restaurant" })}
        style={{
          height: 156,
          borderRadius: 22,
          backgroundColor: colors.peach,
          overflow: "hidden",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <Image
          source={products[0].image}
          style={{
            position: "absolute",
            right: -26,
            top: 0,
            height: 156,
            width: 190,
          }}
        />
        <View style={{ width: "57%", gap: 8 }}>
          <Text
            style={{
              fontSize: 23,
              lineHeight: 27,
              fontWeight: "700",
              letterSpacing: -0.6,
              color: colors.ink,
            }}
          >
            A little lunch. A lot to love.
          </Text>
          <Text style={ui.body}>Jollof & chicken · ₦5,500</Text>
          <Text style={ui.link}>Order lunch →</Text>
        </View>
      </Pressable>
      <View style={[ui.row, { alignItems: "stretch" }]}>
        {shortcuts.map((item) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.name}
            key={item.name}
            onPress={() => go("Shop", { department: item.name })}
            style={{
              flex: 1,
              borderRadius: 20,
              padding: 14,
              backgroundColor: item.color,
              gap: 5,
            }}
          >
            <Image
              source={item.image}
              resizeMode="contain"
              style={{ height: 85, width: "100%" }}
            />
            <Text style={ui.price}>{item.name}</Text>
            <Text style={ui.muted}>{item.sub} ↗</Text>
          </Pressable>
        ))}
      </View>
      <View
        style={[
          ui.row,
          { backgroundColor: "#eef0fc", borderRadius: 18, padding: 16 },
        ]}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={ui.price}>Two departments. One delivery.</Text>
          <Text style={ui.muted}>Add your essentials to lunch.</Text>
        </View>
        <Icon name="shopping-bag" size={30} color={colors.green} />
      </View>
      <Section
        title="Made for your lunch break"
        action="View all"
        onPress={() => go("Shop", { department: "Restaurant" })}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 16 }}
      >
        {products.slice(0, 4).map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onSelect={() => select({ product: p })}
            onAdd={() => select({ product: p })}
          />
        ))}
      </ScrollView>
      <View style={ui.rule} />
      <Section
        title="Top up the cupboard"
        action="Shop all"
        onPress={() => go("Shop", { department: "Supermarket" })}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 16 }}
      >
        {products.slice(10, 14).map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onSelect={() => select({ product: p })}
            onAdd={() => add(p)}
          />
        ))}
      </ScrollView>
    </ScrollView>
  );
}
