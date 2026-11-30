import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { Line, Product, money } from "../lib/catalog";
import { useStore } from "../lib/store";
import { colors, ui } from "../lib/theme";
import { Button, Icon, IconButton, Quantity } from "./ui";
export type Selection = { product: Product; line?: Line };
export function ProductSheet({
  selection,
  onClose,
}: {
  selection: Selection | null;
  onClose: () => void;
}) {
  const { add } = useStore();
  const [quantity, setQuantity] = useState(selection?.line?.quantity ?? 1),
    [extra, setExtra] = useState(selection?.line?.extra ?? false);
  if (!selection) return null;
  const { product: p, line } = selection;
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: "#102b2366",
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            maxHeight: "92%",
            backgroundColor: "#fff",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            overflow: "hidden",
          }}
        >
          <ScrollView>
            <Image source={p.image} style={{ height: 260, width: "100%" }} />
            <View style={{ position: "absolute", right: 18, top: 18 }}>
              <IconButton name="x" label="Close product" onPress={onClose} />
            </View>
            <View style={{ padding: 24, gap: 12 }}>
              <Text style={ui.heading}>{p.name}</Text>
              <Text style={ui.muted}>
                {p.size} · Prepared and selected with care
              </Text>
              <Text style={ui.price}>{money(p.price)}</Text>
            </View>
            {p.department === "Restaurant" && (
              <>
                <View style={{ padding: 20, backgroundColor: colors.soft }}>
                  <Text style={ui.price}>Make it yours</Text>
                  <Text style={ui.muted}>Optional extra</Text>
                </View>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: extra }}
                  onPress={() => setExtra(!extra)}
                  style={[ui.row, { padding: 24 }]}
                >
                  <View>
                    <Text style={ui.body}>Extra plantain</Text>
                    <Text style={ui.muted}>+ ₦500</Text>
                  </View>
                  <Icon
                    name={extra ? "check-square" : "square"}
                    color={colors.green}
                  />
                </Pressable>
              </>
            )}
          </ScrollView>
          <View style={[ui.footer, ui.row, { paddingBottom: 30 }]}>
            <Quantity
              value={quantity}
              onChange={(delta) => setQuantity(Math.max(1, quantity + delta))}
            />
            <View style={{ flex: 1 }}>
              <Button
                label={`${line ? "Save changes" : "Add to basket"} · ${money(
                  (p.price + (extra ? 50000 : 0)) * quantity
                )}`}
                disabled={!p.available}
                onPress={() => {
                  add(p, quantity, extra, line?.key);
                  onClose();
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
