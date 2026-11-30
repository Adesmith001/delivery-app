import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import type { Session } from "@supabase/supabase-js";
import { client, configured } from "./client";
import { Auth } from "./Auth";
import { Button } from "../components/ui";
import { ui } from "../lib/theme";

export function LiveApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!configured);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!client) return;
    let mounted = true;
    client.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      setSession(data.session);
      if (error) setError(error.message);
      setReady(true);
    }).catch((error) => { if (mounted) { setError(String(error)); setReady(true); } });
    const { data } = client.auth.onAuthStateChange((_event, next) => { setSession(next); setReady(true); });
    return () => { mounted = false; data.subscription.unsubscribe(); };
  }, []);
  return <SafeAreaView style={ui.page}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
      {!ready ? <ActivityIndicator accessibilityLabel="Loading your account" /> : !configured ?
        <View style={ui.content}>
          <Text style={ui.title}>Your neighbourhood, delivered.</Text>
          <Text style={ui.body}>The store connection is being set up. You can explore the sample shop while it is prepared.</Text>
          <Button label="Explore demo shop" onPress={() => router.push("/?preview=demo")} />
        </View> : !session ? <Auth /> : <View style={ui.content}>
          <Text style={ui.title}>Welcome to Store</Text>
          <Text style={ui.body}>{session.user.email}</Text>
          <Button label="Sign out" onPress={() => { void client?.auth.signOut(); }} />
        </View>}
      {!!error && <Text accessibilityRole="alert" style={ui.body}>{error}</Text>}
    </ScrollView>
  </SafeAreaView>;
}
