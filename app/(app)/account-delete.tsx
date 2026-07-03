import { Alert, Linking, StyleSheet, Text, View } from "react-native";
import { AlertTriangle, Mail } from "lucide-react-native";
import { AppButton } from "@/components/AppButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { useAuthStore } from "@/store/authStore";
import { colors, spacing } from "@/theme";

const supportEmail = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? "support@gardas.app";

export default function AccountDeleteScreen() {
  const profile = useAuthStore((state) => state.profile);

  async function requestDeletion() {
    const subject = "GARDAŞ Account Deletion Request";
    const body = `Please delete my GARDAŞ account.\n\nProfile ID: ${profile?.id ?? "unknown"}\nEmail: ${profile?.email ?? "unknown"}`;
    const url = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert("Email unavailable", `Send your account deletion request to ${supportEmail}.`);
      return;
    }
    await Linking.openURL(url);
  }

  return (
    <Screen>
      <Header title="Delete Account" />
      <View style={styles.content}>
        <View style={styles.icon}>
          <AlertTriangle color={colors.danger} size={30} />
        </View>
        <Text style={styles.title}>Request account deletion</Text>
        <Text style={styles.copy}>
          Until the automated deletion endpoint is connected, GARDAŞ can prepare a deletion request email with your profile ID. This gives testers and reviewers a visible deletion path before launch.
        </Text>
        <Text style={styles.copy}>
          Deletion should remove your profile, contacts, conversation membership, messages you sent, call logs, and stored media according to the final production policy.
        </Text>
        <AppButton title="Email Deletion Request" icon={<Mail color={colors.danger} size={18} />} variant="danger" onPress={requestDeletion} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.lg
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: "#FEE4E2",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center"
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center"
  },
  copy: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 21,
    textAlign: "center"
  }
});
