import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { StoreProvider } from "../../lib/store";
export default function Layout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <StoreProvider>
        <Stack
          screenOptions={{ headerShown: false, animation: "slide_from_right" }}
        />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
