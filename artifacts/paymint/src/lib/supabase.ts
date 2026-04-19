import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://irkxuvvavvyahuziwppa.supabase.co";
const SUPABASE_KEY = "sb_publishable_E3cnxZpkL4BzVJaBxIDYRQ_uoTqE4ns";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export interface DbUser {
  id?: number;
  phone: string;
  password: string;
  uid: string;
  balance: number;
  created_at?: string;
}

export interface DbOrder {
  id?: number;
  order_id: string;
  phone: string;
  amount: number;
  reward: number;
  status: string;
  date: string;
  time: string;
  utr_number?: string;
  cancel_reason?: string;
  created_at?: string;
}

export interface PaymentSettings {
  upi_id: string;
  holder_name: string;
  qr_url: string;
}

function generateUID(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let uid = "PM";
  for (let i = 0; i < 8; i++) uid += chars[Math.floor(Math.random() * chars.length)];
  return uid;
}

export async function dbRegister(phone: string, password: string): Promise<{ user: DbUser | null; error: string | null }> {
  const { data: existing, error: checkErr } = await supabase
    .from("users")
    .select("phone")
    .eq("phone", phone)
    .maybeSingle();

  if (checkErr) return { user: null, error: checkErr.message };
  if (existing) return { user: null, error: "Phone number already registered. Please login." };

  const newUser: DbUser = { phone, password, uid: generateUID(), balance: 0 };
  const { data, error: insertErr } = await supabase
    .from("users")
    .insert(newUser)
    .select()
    .single();

  if (insertErr) return { user: null, error: insertErr.message };
  return { user: data as DbUser, error: null };
}

export async function dbLogin(phone: string, password: string): Promise<{ user: DbUser | null; error: string | null }> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("phone", phone)
    .eq("password", password)
    .maybeSingle();

  if (error) return { user: null, error: error.message };
  if (!data) return { user: null, error: "Incorrect phone number or password." };
  return { user: data as DbUser, error: null };
}

export async function dbChangePassword(phone: string, oldPassword: string, newPassword: string): Promise<{ success: boolean; error: string | null }> {
  const { data, error: findErr } = await supabase
    .from("users")
    .select("id, password")
    .eq("phone", phone)
    .maybeSingle();

  if (findErr) return { success: false, error: findErr.message };
  if (!data) return { success: false, error: "Phone number not found." };
  if (data.password !== oldPassword) return { success: false, error: "Old password is incorrect." };

  const { error: updateErr } = await supabase
    .from("users")
    .update({ password: newPassword })
    .eq("phone", phone);

  if (updateErr) return { success: false, error: updateErr.message };
  return { success: true, error: null };
}

export async function dbGetAllUsers(): Promise<{ users: DbUser[]; error: string | null }> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return { users: [], error: error.message };
  return { users: (data || []) as DbUser[], error: null };
}

export async function dbUpdateBalance(phone: string, newBalance: number): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("users")
    .update({ balance: newBalance })
    .eq("phone", phone);

  return { error: error?.message ?? null };
}

export async function dbSaveOrder(order: DbOrder): Promise<{ error: string | null }> {
  const { error } = await supabase.from("orders").insert(order);
  return { error: error?.message ?? null };
}

export async function dbGetAllOrders(): Promise<{ orders: DbOrder[]; error: string | null }> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return { orders: [], error: error.message };
  return { orders: (data || []) as DbOrder[], error: null };
}

export async function dbApproveOrder(orderId: string, phone: string, reward: number): Promise<{ error: string | null }> {
  const { error: orderErr } = await supabase
    .from("orders")
    .update({ status: "success" })
    .eq("order_id", orderId);

  if (orderErr) return { error: orderErr.message };

  const { data: user } = await supabase.from("users").select("balance").eq("phone", phone).maybeSingle();
  if (user) {
    const newBalance = (user.balance || 0) + reward;
    await supabase.from("users").update({ balance: newBalance }).eq("phone", phone);
  }
  return { error: null };
}

export async function dbRejectOrder(orderId: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("order_id", orderId);
  return { error: error?.message ?? null };
}

export async function dbGetUserOrders(phone: string): Promise<{ orders: DbOrder[]; error: string | null }> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("phone", phone)
    .order("created_at", { ascending: false });

  if (error) return { orders: [], error: error.message };
  return { orders: (data || []) as DbOrder[], error: null };
}

export interface DbPaymentMethod {
  phone: string;
  name: string;
  upi_id: string;
  holder_name: string;
  method: string;
}

export async function dbSavePaymentMethod(data: DbPaymentMethod): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("user_payment_methods")
    .upsert(data, { onConflict: "phone" });
  return { error: error?.message ?? null };
}

export async function dbGetPaymentMethod(phone: string): Promise<{ data: DbPaymentMethod | null; error: string | null }> {
  const { data, error } = await supabase
    .from("user_payment_methods")
    .select("*")
    .eq("phone", phone)
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  return { data: data as DbPaymentMethod | null, error: null };
}

export function getPaymentSettings(): PaymentSettings {
  const raw = localStorage.getItem("paymint_payment_settings");
  if (!raw) return { upi_id: "paymint@ybl", holder_name: "Paymint Pvt Ltd", qr_url: "" };
  try { return JSON.parse(raw); } catch { return { upi_id: "paymint@ybl", holder_name: "Paymint Pvt Ltd", qr_url: "" }; }
}

export function savePaymentSettings(s: PaymentSettings) {
  localStorage.setItem("paymint_payment_settings", JSON.stringify(s));
}
