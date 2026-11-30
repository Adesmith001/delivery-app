import { View, Text, Pressable } from "react-native";
import { colors } from "../lib/theme";
import { go } from "../lib/navigation";
import { Icon } from "./ui";
export function BottomNav({
  screen,
  count,
  placing,
}: {
  screen: string;
  count: number;
  placing: boolean;
}) {
  const tabs = [
    { name: "Home", icon: "home" as const },
    { name: "Shop", label: "Search", icon: "search" as const },
    { name: "Basket", icon: "shopping-bag" as const },
    { name: "Orders", icon: "file-text" as const },
  ];
  return (
    <View
      style={{
        paddingHorizontal: 18,
        paddingTop: 8,
        paddingBottom: 8,
        backgroundColor: "#fff",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          borderRadius: 30,
          borderWidth: 1,
          borderColor: colors.line,
          paddingVertical: 10,
          backgroundColor: "#fff",
          boxShadow: "0px 4px 18px #14362a0d",
        }}
      >
        {tabs.map((tab) => (
          <Pressable
            disabled={placing}
            key={tab.name}
            accessibilityRole="button"
            accessibilityLabel={
              tab.name === "Basket"
                ? `Basket (${count})`
                : tab.label ?? tab.name
            }
            onPress={() => go(tab.name)}
            style={{ flex: 1, alignItems: "center", gap: 5, minHeight: 44 }}
          >
            <Icon
              name={tab.icon}
              color={screen === tab.name ? colors.green : colors.muted}
            />
            <Text
              style={{
                fontSize: 11,
                fontWeight: screen === tab.name ? "700" : "400",
                color: screen === tab.name ? colors.green : colors.muted,
              }}
            >
              {tab.label ?? tab.name}
              {tab.name === "Basket" && count ? ` (${count})` : ""}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
