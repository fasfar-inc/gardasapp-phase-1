import { AuthChannel } from "@/types";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

function getEmailRedirectTo() {
  const configuredRedirect = process.env.EXPO_PUBLIC_AUTH_REDIRECT_URL;
  if (configuredRedirect) {
    return configuredRedirect;
  }

  const location = globalThis.location;
  if (Platform.OS === "web" && location?.origin) {
    return `${location.origin}/auth/callback`;
  }

  return Linking.createURL("/auth/callback");
}

export async function sendOtp(channel: AuthChannel, destination: string) {
  if (!hasSupabaseConfig) {
    return { error: null };
  }

  if (channel === "phone") {
    const { error } = await supabase.auth.signInWithOtp({ phone: destination });
    return { error };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: destination,
    options: {
      emailRedirectTo: getEmailRedirectTo(),
      shouldCreateUser: true
    }
  });
  return { error };
}

export async function verifyOtp(channel: AuthChannel, destination: string, token: string) {
  if (!hasSupabaseConfig) {
    return { error: null };
  }

  const { error } =
    channel === "phone"
      ? await supabase.auth.verifyOtp({ phone: destination, token, type: "sms" })
      : await supabase.auth.verifyOtp({ email: destination, token, type: "email" });

  return { error };
}
