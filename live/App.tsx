import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import type { Session } from "@supabase/supabase-js";
import { client, configured } from "./client";
import { Auth } from "./Auth";
import { Button } from "../components/ui";
import { ui } from "../lib/theme";
import { Storefront } from "./Storefront";

export function LiveApp() {
  const linkingUrl = Linking.useURL();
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
  useEffect(() => {
    if (!client || !linkingUrl?.startsWith("delivery-customer:")) return;
    const params = new URLSearchParams(linkingUrl.split("#")[1] || linkingUrl.split("?")[1] || "");
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const callbackError = params.get("error_description");
    if (callbackError) { queueMicrotask(() => setError(callbackError)); return; }
    if (!accessToken || !refreshToken) return;
    let active = true;
    client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error: problem }) => { if (active && problem) setError(problem.message); })
      .catch(problem => { if (active) setError(String(problem)); });
    return () => { active = false; };
  }, [linkingUrl]);
  if (ready && session) return <SafeAreaView style={ui.page}><Storefront key={session.user.id} userId={session.user.id} /></SafeAreaView>;
  return <SafeAreaView style={ui.page}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
      {!ready ? <ActivityIndicator accessibilityLabel="Loading your account" /> : !configured ?
        <View style={ui.content}>
          <Text style={ui.title}>Your neighbourhood, delivered.</Text>
          <Text style={ui.body}>The store connection is being set up. You can explore the sample shop while it is prepared.</Text>
          <Button label="Explore demo shop" onPress={() => router.push("/?preview=demo")} />
        </View> : <Auth />}
      {!!error && <Text accessibilityRole="alert" style={ui.body}>{error}</Text>}
    </ScrollView>
  </SafeAreaView>;
}
