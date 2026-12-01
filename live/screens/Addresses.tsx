import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import * as Location from "expo-location";
import { client } from "../client";
import type { CustomerStore } from "../useCustomer";
import type { Address } from "../contracts";
import { Button } from "../../components/ui";
import { ui } from "../../lib/theme";
import { PinMap } from "../PinMap";

const blank = { name: "", phone: "", address: "", lat: "6.4474", lng: "3.4723" };
export function Addresses({ store }: { store: CustomerStore }) {
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const lat = Number(form.lat), lng = Number(form.lng);
  const validPin = form.lat.trim() && form.lng.trim() && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  async function locate() {
    setBusy(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) throw new Error("Location access was declined. Set the delivery pin manually.");
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setForm((previous) => ({ ...previous, lat: String(coords.latitude), lng: String(coords.longitude) }));
    } catch (error) { store.setError(error instanceof Error ? error.message : "Could not get your location."); }
    finally { setBusy(false); }
  }
  async function save() {
    setBusy(true);
    try {
      if (!client || !validPin) throw new Error("Confirm a valid delivery pin.");
      const payload = { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), lat, lng };
      const result = editing ? await client.from("addresses").update(payload).eq("id", editing) : await client.from("addresses").insert(payload);
      if (result.error) throw new Error(result.error.message);
      setForm(blank); setEditing(null);
      await store.refresh();
    } catch (error) { store.setError(error instanceof Error ? error.message : "Address could not be saved."); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true);
    try {
      const result = await client!.from("addresses").delete().eq("id", id);
      if (result.error) throw new Error(result.error.message);
      setConfirmDelete(null);
      await store.refresh();
    } catch (error) { store.setError(error instanceof Error ? error.message : "Address could not be removed."); }
    finally { setBusy(false); }
  }
  function edit(address: Address) {
    setEditing(address.id);
    setForm({ name: address.name, phone: address.phone, address: address.address, lat: String(address.lat), lng: String(address.lng) });
  }
  return <View style={{ gap: 18 }}>
    <Text style={ui.title}>Your delivery addresses</Text>
    {store.addresses.map((address) => <View key={address.id} style={ui.card}>
      <Text style={ui.heading}>{address.name}</Text><Text style={ui.body}>{address.address}</Text><Text style={ui.muted}>{address.phone}</Text>
      <Button label="Edit address" disabled={busy} onPress={() => edit(address)} />
      <Button label={confirmDelete === address.id ? "Confirm removal" : "Remove address"} disabled={busy}
        onPress={() => confirmDelete === address.id ? void remove(address.id) : setConfirmDelete(address.id)} />
    </View>)}
    <Text style={ui.heading}>{editing ? "Edit address" : "Add an address"}</Text>
    {(["name", "phone", "address", "lat", "lng"] as const).map((field) => <View key={field} style={{ gap: 5 }}>
      <Text style={ui.body}>{({ name: "Recipient name", phone: "Phone", address: "Street and landmark", lat: "Pin latitude", lng: "Pin longitude" })[field]}</Text>
      <TextInput accessibilityLabel={field} value={form[field]} onChangeText={(value) => setForm((previous) => ({ ...previous, [field]: value }))}
        keyboardType={field === "phone" ? "phone-pad" : field === "lat" || field === "lng" ? "numbers-and-punctuation" : "default"} style={ui.input} />
    </View>)}
    <Button label="Use my current location" onPress={locate} disabled={busy} />
    {Boolean(validPin) && <PinMap lat={lat} lng={lng} onChange={(lat, lng) => setForm((previous) => ({ ...previous, lat: String(lat), lng: String(lng) }))} />}
    <Text style={ui.muted}>Confirm the map pin and address before saving. Delivery coverage is checked at checkout.</Text>
    <Button label={busy ? "Please wait…" : "Save confirmed address"} onPress={save}
      disabled={busy || !validPin || !form.name.trim() || form.phone.replace(/\D/g, "").length < 10 || form.address.trim().length < 8} />
    {!!editing && <Button label="Cancel editing" onPress={() => { setEditing(null); setForm(blank); }} />}
  </View>;
}
