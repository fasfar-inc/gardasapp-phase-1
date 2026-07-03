import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { supabase } from "@/lib/supabase";
import { getProfile } from "@/services/profiles";
import { useAuthStore } from "@/store/authStore";
import { colors, spacing } from "@/theme";

function getHashParams() {
  const hash = globalThis.location?.hash?.replace(/^#/, "") ?? "";
  return new URLSearchParams(hash);
}

function getSearchParams() {
  const search = globalThis.location?.search ?? "";
  return new URLSearchParams(search);
}

export default function AuthCallbackScreen() {
  const completeAuth = useAuthStore((state) => state.completeAuth);
  const [message, setMessage] = useState("Signing you in...");

  useEffect(() => {
    async function finishSignIn() {
      try {
        const hashParams = getHashParams();
        const searchParams = getSearchParams();
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const code = searchParams.get("code");
        const tokenHash = searchParams.get("token_hash");
        const type = searchParams.get("type");
        const errorDescription =
          searchParams.get("error_description") ??
          hashParams.get("error_description") ??
          searchParams.get("error") ??
          hashParams.get("error");

        if (errorDescription) {
          throw new Error(errorDescription.replace(/\+/g, " "));
        }

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          if (error) {
            throw error;
          }
        } else if (tokenHash) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: type === "signup" ? "signup" : "email"
          });
          if (error) {
            throw error;
          }
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            throw error;
          }
        } else {
          throw new Error("This sign-in link is missing the authentication token. Please resend the email from GARDAŞ.");
        }

        const { data, error } = await supabase.auth.getUser();
        if (error) {
          throw error;
        }

        const user = data.user;
        if (!user) {
          throw new Error("No authenticated user returned by Supabase.");
        }

        const profile = await getProfile(user.id);
        if (profile) {
          await completeAuth(profile);
          router.replace("/(app)/chats");
          return;
        }

        router.replace({
          pathname: "/(auth)/create-profile",
          params: {
            channel: "email",
            destination: user.email ?? ""
          }
        });
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not finish sign-in.");
      }
    }

    void finishSignIn();
  }, [completeAuth]);

  return (
    <Screen>
      <View style={styles.content}>
        <ActivityIndicator color={colors.blue} size="large" />
        <Text style={styles.text}>{message}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg
  },
  text: {
    color: colors.slate,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center"
  }
});
