import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";
import * as Crypto from "expo-crypto";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { client } from "./client";
import type { Address, BasketLine, Order, Product } from "./contracts";

export type Category = { id: string; name: string; department: string };
export type Modifier = { id: string; product_id: string; name: string; price_kobo: number };
export function useCustomer(userId: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [modifiers, setModifiers] = useState<Modifier[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [basket, setBasket] = useState({ lines: [] as BasketLine[], revision: Crypto.randomUUID() });
  const cart = basket.lines;
  const [cartReady, setCartReady] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);
  const writes = useRef(Promise.resolve());
  const key = `customer-cart-v1-${userId}`;
  const refresh = useCallback(async () => {
    if (!client) return;
    try {
      const results = await Promise.all([
        client.from("products").select("*").eq("active", true).order("name"),
        client.from("categories").select("*").eq("active", true),
        client.from("modifiers").select("*").eq("active", true),
        client.from("addresses").select("*").order("name"),
        client.from("orders").select("*").eq("customer_id", userId).order("created_at", { ascending: false }),
      ]);
      const failed = results.find((result) => result.error);
      if (failed?.error) throw new Error(failed.error.message);
      if (!mounted.current) return;
      setProducts(results[0].data as Product[]);
      setCategories(results[1].data as Category[]);
      setModifiers(results[2].data as Modifier[]);
      setAddresses(results[3].data as Address[]);
      setOrders(results[4].data as unknown as Order[]);
    } catch (error) {
      if (mounted.current) setError(error instanceof Error ? error.message : "Could not refresh the store. Please retry.");
    } finally { if (mounted.current) setLoading(false); }
  }, [userId]);
  useEffect(() => {
    mounted.current = true;
    void refresh();
    AsyncStorage.getItem(key).then((raw) => {
      if (!mounted.current) return;
      const saved = raw ? JSON.parse(raw) : [];
      const lines = Array.isArray(saved) ? saved : saved?.lines;
      if (!Array.isArray(lines) || lines.some((line) => typeof line.product_id !== "string" || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99)) {
        throw new Error("Saved basket could not be opened.");
      }
      setBasket({ lines, revision: typeof saved.revision === "string" ? saved.revision : Crypto.randomUUID() });
    }).catch(() => { if (mounted.current) setError("Saved basket could not be opened. Start a fresh basket."); })
      .finally(() => { if (mounted.current) setCartReady(true); });
    const timer = setInterval(() => { void refresh(); }, 15000);
    const listener = AppState.addEventListener("change", (state) => { if (state === "active") void refresh(); });
    const channel = client?.channel(`customer-${userId}`).on("postgres_changes", {
      event: "*", schema: "public", table: "orders", filter: `customer_id=eq.${userId}`,
    }, () => { void refresh(); }).subscribe();
    return () => {
      mounted.current = false;
      clearInterval(timer);
      listener.remove();
      if (channel) void client?.removeChannel(channel);
    };
  }, [key, refresh, userId]);
  useEffect(() => {
    if (!cartReady) return;
    writes.current = writes.current.catch(() => {}).then(() => AsyncStorage.setItem(key, JSON.stringify(basket)));
    writes.current.catch(() => { if (mounted.current) setError("Basket could not be saved on this device. Please retry."); });
  }, [basket, cartReady, key]);
  function setCart(next: SetStateAction<BasketLine[]>) {
    setBasket((previous) => ({ lines: typeof next === "function" ? next(previous.lines) : next, revision: Crypto.randomUUID() }));
  }
  async function completeCheckout() {
    const empty = { lines: [] as BasketLine[], revision: Crypto.randomUUID() };
    writes.current = writes.current.catch(() => {}).then(() => AsyncStorage.setItem(key, JSON.stringify(empty)));
    await writes.current;
    setBasket(empty);
  }
  function add(line: BasketLine) {
    setCart((previous) => {
      const match = previous.findIndex((item) => item.product_id === line.product_id &&
        [...(item.modifier_ids ?? [])].sort().join() === [...(line.modifier_ids ?? [])].sort().join());
      return match < 0 ? [...previous, line] : previous.map((item, index) =>
        index === match ? { ...item, quantity: Math.min(99, item.quantity + line.quantity) } : item);
    });
  }
  return { products, categories, modifiers, addresses, orders, cart, cartRevision: basket.revision, cartReady, setCart, add, error, setError, loading, refresh,
    completeCheckout, flushCart: () => writes.current };
}
export type CustomerStore = ReturnType<typeof useCustomer>;
