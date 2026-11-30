import React from "react";
import { Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, ui } from "../lib/theme";
export function Icon({
  name,
  size = 21,
  color = colors.ink,
}: {
  name: React.ComponentProps<typeof Feather>["name"];
  size?: number;
  color?: string;
}) {
  return <Feather name={name} size={size} color={color} />;
}
export function Button({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[ui.button, disabled && { opacity: 0.4 }]}
    >
      <Text style={ui.buttonText}>{label}</Text>
    </Pressable>
  );
}
export function IconButton({
  name,
  label,
  onPress,
}: {
  name: React.ComponentProps<typeof Feather>["name"];
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={ui.circle}
    >
      <Icon name={name} />
    </Pressable>
  );
}
export function Section({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={ui.row}>
      <Text style={ui.heading}>{title}</Text>
      {action && (
        <Pressable onPress={onPress} accessibilityRole="button">
          <Text style={ui.link}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}
export function Quantity({
  value,
  onChange,
}: {
  value: number;
  onChange: (delta: number) => void;
}) {
  return (
    <View
      style={[
        ui.row,
        { backgroundColor: colors.soft, borderRadius: 22, gap: 0 },
      ]}
    >
      <IconButton
        name="minus"
        label="Decrease quantity"
        onPress={() => onChange(-1)}
      />
      <Text style={[ui.price, { minWidth: 24, textAlign: "center" }]}>
        {value}
      </Text>
      <IconButton
        name="plus"
        label="Increase quantity"
        onPress={() => onChange(1)}
      />
    </View>
  );
}
