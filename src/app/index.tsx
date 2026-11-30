import { AppShell } from "../../components/AppShell";
import { useLocalSearchParams } from "expo-router";
import { LiveApp } from "../../live/App";
import { demoMode } from "../../live/client";
export default function HomeRoute() {
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  return demoMode || preview === "demo" ? <AppShell /> : <LiveApp />;
}
