import { Text, View } from "react-native";
import { money, deliveryFee } from "../lib/catalog";
import { ui, colors } from "../lib/theme";
export function Summary({
  amount,
  fee = deliveryFee,
}: {
  amount: number;
  fee?: number;
}) {
  return (
    <View style={{ gap: 16 }}>
      <View style={ui.row}>
        <Text style={ui.muted}>Subtotal</Text>
        <Text style={ui.body}>{money(amount)}</Text>
      </View>
      <View style={ui.row}>
        <Text style={ui.muted}>Delivery fee</Text>
        <Text style={ui.body}>{money(fee)}</Text>
      </View>
      <View
        style={[
          ui.row,
          { borderTopWidth: 1, borderColor: colors.line, paddingTop: 16 },
        ]}
      >
        <Text style={ui.heading}>Total</Text>
        <Text style={ui.heading}>{money(amount + fee)}</Text>
      </View>
    </View>
  );
}
