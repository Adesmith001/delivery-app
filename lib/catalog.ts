export type Product = {
  id: string;
  name: string;
  department: "Restaurant" | "Supermarket";
  category: string;
  size: string;
  price: number;
  available: boolean;
  image: number;
};
const mealImages = [
  require("../assets/catalog/m0.jpg"),
  require("../assets/catalog/m1.jpg"),
  require("../assets/catalog/m2.jpg"),
  require("../assets/catalog/m3.jpg"),
  require("../assets/catalog/m4.jpg"),
  require("../assets/catalog/m5.jpg"),
  require("../assets/catalog/m6.jpg"),
  require("../assets/catalog/m7.jpg"),
  require("../assets/catalog/m8.jpg"),
  require("../assets/catalog/m9.jpg"),
];
const groceryImages = [
  require("../assets/catalog/g0.jpg"),
  require("../assets/catalog/g1.jpg"),
  require("../assets/catalog/g2.jpg"),
  require("../assets/catalog/g3.jpg"),
  require("../assets/catalog/g4.jpg"),
  require("../assets/catalog/g5.jpg"),
  require("../assets/catalog/g6.jpg"),
  require("../assets/catalog/g7.jpg"),
  require("../assets/catalog/g8.jpg"),
  require("../assets/catalog/g9.jpg"),
  require("../assets/catalog/g10.jpg"),
  require("../assets/catalog/g11.jpg"),
  require("../assets/catalog/g12.jpg"),
  require("../assets/catalog/g13.jpg"),
];
const meals = [
  ["Jollof Rice & Grilled Chicken", "Rice", "A generous plate", 5500],
  ["Smoky Party Jollof", "Rice", "One portion", 3000],
  ["Fried Rice & Chicken", "Rice", "One plate", 5000],
  ["Egusi & Pounded Yam", "Soups", "One serving", 4500],
  ["Efo Riro & Amala", "Soups", "One serving", 4000],
  ["Grilled Chicken", "Grills", "Quarter chicken", 3500],
  ["Peppered Beef", "Grills", "One portion", 2500],
  ["Spaghetti Stir Fry", "Pasta", "One plate", 3500],
  ["Chicken Shawarma", "Snacks", "One wrap", 3000],
  ["Beef Meat Pie", "Snacks", "One piece", 1200],
] as const;
const groceries = [
  ["Plantain Chips", "Snacks", "150 g", 1000],
  ["Chin Chin", "Snacks", "250 g", 1500],
  ["Cream Crackers", "Snacks", "200 g", 800],
  ["Long Grain Rice", "Pantry", "2 kg", 2500],
  ["Spaghetti", "Pantry", "500 g", 1200],
  ["Instant Noodles", "Pantry", "5 × 70 g", 1800],
  ["Vegetable Oil", "Pantry", "1 litre", 3500],
  ["Powdered Milk", "Dairy", "400 g", 4200],
  ["Fresh Eggs", "Dairy", "6 eggs", 1800],
  ["Sliced Bread", "Bakery", "One loaf", 1500],
  ["Bottled Water", "Drinks", "750 ml", 500],
  ["Orange Juice", "Drinks", "1 litre", 2200],
  ["Malt Drink", "Drinks", "330 ml", 800],
  ["Laundry Detergent", "Household", "1 kg", 1600],
] as const;
export const products: Product[] = [
  ...meals.map((p, i) => ({
    id: `m${i}`,
    name: p[0],
    category: p[1],
    size: p[2],
    price: p[3] * 100,
    department: "Restaurant" as const,
    available: i !== 9,
    image: mealImages[i],
  })),
  ...groceries.map((p, i) => ({
    id: `g${i}`,
    name: p[0],
    category: p[1],
    size: p[2],
    price: p[3] * 100,
    department: "Supermarket" as const,
    available: i !== 13,
    image: groceryImages[i],
  })),
];
export const money = (value: number) =>
  `₦${(value / 100).toLocaleString("en-NG")}`;
export const deliveryFee = 120000;
export const areas = ["Lekki Phase 1", "Victoria Island"];
export const stages = [
  "Order received",
  "Preparing and packing",
  "Out for delivery",
  "Delivered",
];
export function stageAt(created: number, now = Date.now()) {
  return Math.min(3, Math.floor(Math.max(0, now - created) / (40000 / 3)));
}
export type Line = {
  key: string;
  product: Product;
  quantity: number;
  extra: boolean;
};
export const lineTotal = (line: Line) =>
  (line.product.price + (line.extra ? 50000 : 0)) * line.quantity;
export const subtotal = (lines: Line[]) =>
  lines.reduce((sum, line) => sum + lineTotal(line), 0);
export type Order = {
  id: string;
  created: number;
  lines: Line[];
  subtotal: number;
  total: number;
  name: string;
  phone: string;
  address: string;
  area: string;
};
export type Store = { lines: Line[]; orders: Order[]; area: string };
export const initialStore: Store = { lines: [], orders: [], area: areas[0] };
