export type OrderStatus = "pending" | "success" | "cancelled";

export interface Order {
  id: string;
  amount: number;
  reward: number;
  status: OrderStatus;
  date: string;
  utrNumber?: string;
  cancelReason?: string;
}

export interface User {
  phone: string;
  uid: string;
  balance: number;
  language: "en" | "hi";
}

function generateUID(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let uid = "PM";
  for (let i = 0; i < 8; i++) {
    uid += chars[Math.floor(Math.random() * chars.length)];
  }
  return uid;
}

export function getUser(): User | null {
  const raw = localStorage.getItem("paymint_user");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function saveUser(user: User) {
  localStorage.setItem("paymint_user", JSON.stringify(user));
}

export function createUser(phone: string): User {
  const existing = getUser();
  if (existing && existing.phone === phone) return existing;
  const user: User = { phone, uid: generateUID(), balance: 0, language: "en" };
  saveUser(user);
  return user;
}

export function updateUserLanguage(lang: "en" | "hi") {
  const user = getUser();
  if (user) { user.language = lang; saveUser(user); }
}

export function clearUser() {
  localStorage.removeItem("paymint_user");
  localStorage.removeItem("paymint_orders");
}

export function getOrders(): Order[] {
  const raw = localStorage.getItem("paymint_orders");
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export function saveOrder(order: Order) {
  const orders = getOrders();
  orders.unshift(order);
  localStorage.setItem("paymint_orders", JSON.stringify(orders));
}

export function updateOrder(id: string, updates: Partial<Order>) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx >= 0) {
    orders[idx] = { ...orders[idx], ...updates };
    localStorage.setItem("paymint_orders", JSON.stringify(orders));
  }
}

export function generateOrderId(): string {
  return "ORD" + Date.now().toString().slice(-8) + Math.floor(Math.random() * 100);
}
