import { Modal, Pressable, Text, View } from "react-native";
import { areas } from "../lib/catalog";
import { useStore } from "../lib/store";
import { ui, colors } from "../lib/theme";
import { Button, Icon } from "./ui";
export function AreaSheet({
  open,
  close,
}: {
  open: boolean;
  close: () => void;
}) {
  const { store, update } = useStore();
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={close}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#102b2366",
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            padding: 24,
            paddingBottom: 40,
            gap: 22,
            backgroundColor: "#fff",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          }}
        >
          <Text style={ui.title}>Where are we delivering?</Text>
          <Text style={ui.muted}>
            Choose your neighbourhood to see delivery availability.
          </Text>
          {[...areas, "Outside delivery area"].map((area) => (
            <Pressable
              key={area}
              accessibilityRole="button"
              onPress={() => {
                update({ ...store, area });
                close();
              }}
              style={[ui.row, ui.card]}
            >
              <Icon name="map-pin" color={colors.green} />
              <Text style={[ui.body, { flex: 1 }]}>{area}</Text>
              {area === store.area && (
                <Icon name="check-circle" color={colors.green} />
              )}
            </Pressable>
          ))}
          <Button label="Close" onPress={close} />
        </View>
      </View>
    </Modal>
  );
}
