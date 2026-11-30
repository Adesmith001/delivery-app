import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Product,
  Line,
  Order,
  Store,
  initialStore,
  areas,
  subtotal,
  deliveryFee,
  products,
} from "./catalog";
const key = "store-demo-v1";
function useStoreState() {
  const [store, setStore] = useState<Store>(initialStore);
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [placing, setPlacing] = useState(false);
  const current = useRef(store),
    queue = useRef(Promise.resolve()),
    locked = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!raw) return;
        const data = JSON.parse(raw) as Store;
        if (
          !Array.isArray(data.lines) ||
          !Array.isArray(data.orders) ||
          typeof data.area !== "string"
        )
          throw new Error("Invalid data");
        // Rebind local image handles after an app build changes asset identifiers.
        data.lines = data.lines.map((line) => ({
          ...line,
          product:
            products.find((p) => p.id === line.product.id) ?? line.product,
        }));
        data.orders = data.orders.map((order) => ({
          ...order,
          lines: order.lines.map((line) => ({
            ...line,
            product: {
              ...line.product,
              image:
                products.find((p) => p.id === line.product.id)?.image ??
                line.product.image,
            },
          })),
        }));
        current.current = data;
        setStore(data);
      })
      .catch(() =>
        setError("Saved data could not be opened. Reset the demo from Orders.")
      )
      .finally(() => setReady(true));
  }, []);
  function update(next: Store) {
    if (locked.current) return Promise.resolve();
    current.current = next;
    setStore(next);
    queue.current = queue.current
      .catch(() => {})
      .then(() => AsyncStorage.setItem(key, JSON.stringify(next)));
    queue.current.catch(() =>
      setError("Saving failed. Please try again before closing the app.")
    );
    return queue.current;
  }
  function add(
    product: Product,
    quantity = 1,
    extra = false,
    editKey?: string
  ) {
    if (!product.available || locked.current) return;
    const lines = current.current.lines.filter((line) => line.key !== editKey);
    const lineKey = product.id + (extra ? "-extra" : "");
    const existing = lines.find((line) => line.key === lineKey);
    update({
      ...current.current,
      lines: existing
        ? lines.map((line) =>
            line.key === lineKey
              ? { ...line, quantity: line.quantity + quantity }
              : line
          )
        : [...lines, { key: lineKey, product, quantity, extra }],
    });
  }
  function change(line: Line, delta: number) {
    update({
      ...current.current,
      lines: current.current.lines
        .map((item) =>
          item.key === line.key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0),
    });
  }
  function remove(line: Line) {
    update({
      ...current.current,
      lines: current.current.lines.filter((item) => item.key !== line.key),
    });
  }
  async function place(details: {
    name: string;
    phone: string;
    address: string;
  }) {
    if (locked.current || !current.current.lines.length) return null;
    if (!areas.includes(current.current.area)) {
      setError("Choose a supported delivery area.");
      return null;
    }
    if (
      !details.name.trim() ||
      details.phone.replace(/\D/g, "").length < 10 ||
      details.address.trim().length < 8
    ) {
      setError(
        "Enter your name, a valid phone number, and a full delivery address."
      );
      return null;
    }
    const previous = current.current,
      amount = subtotal(previous.lines);
    const order: Order = {
      id: `SD-${Date.now().toString().slice(-8)}`,
      created: Date.now(),
      lines: previous.lines.map((line) => ({
        ...line,
        product: { ...line.product },
      })),
      subtotal: amount,
      total: amount + deliveryFee,
      ...details,
      area: previous.area,
    };
    locked.current = true;
    setPlacing(true);
    setError("");
    const next = {
      ...previous,
      lines: [],
      orders: [order, ...previous.orders],
    };
    try {
      await queue.current.catch(() => {});
      await AsyncStorage.setItem(key, JSON.stringify(next));
      current.current = next;
      setStore(next);
      return order;
    } catch {
      setError("The order could not be saved. Your basket is ready to retry.");
      return null;
    } finally {
      locked.current = false;
      setPlacing(false);
    }
  }
  return {
    store,
    ready,
    error,
    setError,
    placing,
    update,
    add,
    change,
    remove,
    place,
  };
}
const StoreContext = createContext<ReturnType<typeof useStoreState> | null>(
  null
);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const value = useStoreState();
  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}
export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("StoreProvider missing");
  return value;
}
