import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Header } from "@/components/Header";
import { OTPInput } from "@/components/OTPInput";
import { Screen } from "@/components/Screen";
import { useCountdown } from "@/hooks/useCountdown";
import { sendOtp, verifyOtp } from "@/services/auth";
import { colors, spacing } from "@/theme";
import { AuthChannel } from "@/types";

export default function VerifyScreen() {
  const params = useLocalSearchParams<{ channel?: AuthChannel; destination?: string }>();
  const channel = params.channel ?? "phone";
  const destination = params.destination ?? "+90 532 123 45 67";
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { seconds, reset } = useCountdown(28);

  async function handleVerify(nextCode: string) {
    setCode(nextCode);
    if (nextCode.length !== 6 || loading) {
      return;
    }
    setLoading(true);
    const { error } = await verifyOtp(channel, destination, nextCode);
    setLoading(false);
    if (error) {
      Alert.alert("Invalid code", error.message);
      return;
    }
    router.replace({ pathname: "/(auth)/create-profile", params: { channel, destination } });
  }

  async function handleResend() {
    if (seconds > 0) {
      return;
    }
    const { error } = await sendOtp(channel, destination);
    if (error) {
      Alert.alert("Could not resend code", error.message);
      return;
    }
    reset();
  }

  return (
    <Screen>
      <Header title="" />
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>Verify your code</Text>
          <Text style={styles.subtitle}>We sent a 6-digit code to</Text>
          <Text style={styles.destination}>{destination}</Text>
        </View>
        <OTPInput value={code} onChange={handleVerify} />
        <Pressable onPress={handleResend} style={styles.resend}>
          <Text style={styles.resendText}>
            {seconds > 0 ? `Resend code in 00:${seconds.toString().padStart(2, "0")}` : "Resend code"}
          </Text>
        </Pressable>
        <View style={styles.bottom}>
          <Pressable onPress={() => router.replace(channel === "phone" ? "/(auth)/phone" : "/(auth)/email")}>
            <Text style={styles.change}>Change {channel === "phone" ? "phone number" : "email address"}</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: 72
  },
  copy: {
    alignItems: "center",
    gap: 4,
    marginBottom: spacing.xl
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
    marginTop: spacing.sm
  },
  destination: {
    color: colors.blue,
    fontSize: 14,
    fontWeight: "900"
  },
  resend: {
    marginTop: spacing.xl,
    padding: spacing.md
  },
  resendText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  bottom: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 46
  },
  change: {
    color: colors.blue,
    fontSize: 13,
    fontWeight: "900"
  }
});

