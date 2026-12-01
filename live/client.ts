import "react-native-url-polyfill/auto";
import { AppState, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createClient, processLock } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);
export const demoMode = process.env.EXPO_PUBLIC_DEMO_MODE === "true";
const storage = {
  getItem: (name: string) => Platform.OS === "web"
    ? Promise.resolve(typeof localStorage === "undefined" ? null : localStorage.getItem(name))
    : SecureStore.getItemAsync(name),
  setItem: (name: string, value: string) => Platform.OS === "web"
    ? Promise.resolve(localStorage.setItem(name, value))
    : SecureStore.setItemAsync(name, value),
  removeItem: (name: string) => Platform.OS === "web"
    ? Promise.resolve(localStorage.removeItem(name))
    : SecureStore.deleteItemAsync(name),
};
export const client = configured ? createClient<Database>(url!, key!, {
  auth: { storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, lock: processLock },
}) : null;
if (Platform.OS !== "web" && client) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") client.auth.startAutoRefresh();
    else client.auth.stopAutoRefresh();
  });
}
export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!client) throw new Error("Store connection is unavailable.");
  const { data, error } = await client.rpc(name as keyof Database["public"]["Functions"], args as never);
  if (error) throw new Error(error.message);
  return data as T;
}
export async function invoke<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!client) throw new Error("Store connection is unavailable.");
  const { data, error } = await client.functions.invoke(name, { body });
  if (error) throw new Error(data?.error ?? error.message);
  return data as T;
}
