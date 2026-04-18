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
