import { useState } from "react";
import { ScrollView, Text, TextInput, View, Pressable } from "react-native";
import { useStore } from "../lib/store";
import { areas, deliveryFee, money, subtotal } from "../lib/catalog";
import { go } from "../lib/navigation";
import { colors, ui } from "../lib/theme";
import { Button, Icon } from "../components/ui";
import { Summary } from "../components/Summary";
export function Checkout() {
  const { store, place, placing } = useStore();
  const [name, setName] = useState(""),
    [phone, setPhone] = useState(""),
    [address, setAddress] = useState("");
  const amount = subtotal(store.lines);
  async function submit() {
    const order = await place({ name, phone, address });
    if (order) go("Tracking", { id: order.id });
  }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={ui.content}
    >
      <Text style={ui.title}>Delivery & payment</Text>
      <View style={[ui.row, ui.badge]}>
        <Icon name="map-pin" color={colors.green} />
        <Text style={ui.body}>{store.area}</Text>
        <Text style={ui.muted}>25–40 min</Text>
      </View>
      <View style={ui.row}>
        <Text style={ui.heading}>Delivery details</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setName("Tomi Ade");
            setPhone("08012345678");
            setAddress(
              store.area === "Victoria Island"
                ? "10 Adeola Odeku Street, Victoria Island"
                : "12 Admiralty Way, Lekki Phase 1"
            );
          }}
        >
          <Text style={ui.link}>Use sample details</Text>
        </Pressable>
      </View>
      <View style={{ gap: 18 }}>
        <View style={{ gap: 8 }}>
          <Text style={ui.body}>Full name</Text>
          <TextInput
            accessibilityLabel="Full name"
            value={name}
            onChangeText={setName}
            placeholder="Your full name"
            style={ui.input}
          />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={ui.body}>Phone number</Text>
          <TextInput
            accessibilityLabel="Phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="080 0000 0000"
            style={ui.input}
          />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={ui.body}>Delivery address</Text>
          <TextInput
            accessibilityLabel="Delivery address"
            multiline
            value={address}
            onChangeText={setAddress}
            placeholder="Street, building and landmark"
            style={[ui.input, { minHeight: 90, textAlignVertical: "top" }]}
          />
        </View>
      </View>
      <View style={ui.rule} />
      <Text style={ui.heading}>Payment method</Text>
      <View style={[ui.card, ui.row]}>
        <Icon name="credit-card" color={colors.green} />
        <View style={{ flex: 1 }}>
          <Text style={ui.price}>Demo payment</Text>
          <Text style={ui.muted}>Simulated payment · No money is charged</Text>
        </View>
        <Icon name="check-circle" color={colors.green} />
      </View>
      <Summary amount={amount} />
      <Button
        label={
          placing
            ? "Saving your order…"
            : `Place demo order · ${money(amount + deliveryFee)}`
        }
        disabled={placing || !store.lines.length || !areas.includes(store.area)}
        onPress={submit}
      />
    </ScrollView>
  );
}
