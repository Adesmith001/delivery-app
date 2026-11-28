export type Product = { id: string; name: string; department: 'Restaurant' | 'Supermarket'; category: string; size: string; price: number; available: boolean; image: number };
const meal = require('../assets/catalog/meal.jpg');
const grocery = require('../assets/catalog/grocery.jpg');
const meals = [
 ['Jollof Rice & Grilled Chicken','Rice','A generous plate',5500],['Smoky Party Jollof','Rice','One portion',3000],['Fried Rice & Chicken','Rice','One plate',5000],['Egusi & Pounded Yam','Soups','One serving',4500],['Efo Riro & Amala','Soups','One serving',4000],['Grilled Chicken','Grills','Quarter chicken',3500],['Peppered Beef','Grills','One portion',2500],['Spaghetti Stir Fry','Pasta','One plate',3500],['Chicken Shawarma','Snacks','One wrap',3000],['Beef Meat Pie','Snacks','One piece',1200]
] as const;
const groceries = [
 ['Plantain Chips','Snacks','150 g',1000],['Chin Chin','Snacks','250 g',1500],['Cream Crackers','Snacks','200 g',800],['Long Grain Rice','Pantry','1 kg',2500],['Golden Penny Spaghetti','Pantry','500 g',1200],['Indomie Noodles','Pantry','5 × 70 g',1800],['Vegetable Oil','Pantry','1 litre',3500],['Peak Milk','Dairy','400 g',4200],['Fresh Eggs','Dairy','6 eggs',1800],['Sliced Bread','Bakery','One loaf',1500],['Bottled Water','Drinks','1.5 litres',500],['Orange Juice','Drinks','1 litre',2200],['Malt Drink','Drinks','330 ml',800],['Laundry Detergent','Household','500 g',1600]
] as const;
export const products: Product[] = [...meals.map((p,i)=>({id:`m${i}`,name:p[0],category:p[1],size:p[2],price:p[3]*100,department:'Restaurant' as const,available:i!==9,image:meal})),...groceries.map((p,i)=>({id:`g${i}`,name:p[0],category:p[1],size:p[2],price:p[3]*100,department:'Supermarket' as const,available:i!==13,image:grocery}))];
export const money = (value: number) => `₦${(value/100).toLocaleString('en-NG')}`;
export const deliveryFee = 120000;
export const areas = ['Lekki Phase 1','Victoria Island'];
export const stages = ['Order received','Preparing and packing','Out for delivery','Delivered'];
export function stageAt(created: number, now = Date.now()) { return Math.min(3, Math.floor(Math.max(0, now-created)/ (40000/3))); }
export type Line = { key: string; product: Product; quantity: number; extra: boolean };
export const lineTotal = (line: Line) => (line.product.price + (line.extra ? 50000 : 0))*line.quantity;
export const subtotal = (lines: Line[]) => lines.reduce((sum,line)=>sum+lineTotal(line),0);
export type Order = { id: string; created: number; lines: Line[]; subtotal: number; total: number; name: string; phone: string; address: string; area: string };
export type Store = { lines: Line[]; orders: Order[]; area: string };
export const initialStore: Store = {lines:[],orders:[],area:areas[0]};
