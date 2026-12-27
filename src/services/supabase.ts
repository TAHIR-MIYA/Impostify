import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = url && key
  ? createClient(url, key, { auth: { storage: AsyncStorage, persistSession: true, detectSessionInUrl: false } })
  : null;

export async function callRoom(body: object): Promise<{ roomId?: string }> {
  if (!supabase) throw new Error("Online play isn’t configured. See README.");
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
  }
  const { data, error } = await supabase.functions.invoke("room", {
    body,
    // Running the function next to the database makes its queries much faster.
    region: process.env.EXPO_PUBLIC_SUPABASE_REGION as any
  });
  if (error) throw new Error((await error.context?.json?.().catch(() => null))?.error ?? error.message);
  return data;
}
