import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { client } from "./client";
import { Button } from "../components/ui";
import { ui } from "../lib/theme";

export function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signup, setSignup] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    setMessage("");
    try {
      if (!client) throw new Error("Store connection is unavailable.");
      const result = signup
        ? await client.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: "delivery-customer:///" } })
        : await client.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (signup && !result.data.session) setMessage("Check your email to confirm your account, then sign in.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Sign in failed. Try again."); }
    finally { setBusy(false); }
  }
  return <View style={ui.content}>
    <Text style={ui.title}>{signup ? "Join your neighbourhood store" : "Welcome back"}</Text>
    <Text style={ui.muted}>Sign in to save addresses and follow your deliveries.</Text>
    <TextInput accessibilityLabel="Email" autoCapitalize="none" autoComplete="email" keyboardType="email-address"
      placeholder="Email" value={email} onChangeText={setEmail} style={ui.input} />
    <TextInput accessibilityLabel="Password" secureTextEntry autoComplete={signup ? "new-password" : "current-password"}
      placeholder="Password" value={password} onChangeText={setPassword} style={ui.input} />
    {!!message && <Text accessibilityRole="alert" style={ui.body}>{message}</Text>}
    <Button disabled={busy || !email.trim() || password.length < 8} label={busy ? "Please wait…" : signup ? "Create account" : "Sign in"} onPress={submit} />
    <Button label={signup ? "I have an account" : "Create an account"} onPress={() => setSignup(!signup)} />
  </View>;
}
