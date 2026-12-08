import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Set these in .env.local (see .env.example). Both are safe to ship to the browser:
// access is controlled by the row-level security rules in supabase/schema.sql.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export type BookingRow = {
  id: number;
  ref: string;
  created_at: string;
  season: string;
  period: string;
  shift: string;
  kids: { name: string; age: string; group: string | null }[];
  parent_name: string;
  parent_phone: string;
  method: "knet" | "card";
  discount_pct: number;
  total: number;
  lang: "en" | "ar";
};

export type NewBooking = Omit<BookingRow, "id" | "created_at">;

/** Saves a booking. Returns true if saved (or if Supabase isn't configured, so local demos still work). */
export async function saveBooking(b: NewBooking): Promise<boolean> {
  if (!supabase) {
    console.warn("Supabase is not configured — booking was not saved. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
    return true;
  }
  const { error } = await supabase.from("bookings").insert(b);
  if (error) console.error("Saving booking failed:", error);
  return !error;
}
