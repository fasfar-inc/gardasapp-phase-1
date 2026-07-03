import { Alert, Linking, StyleSheet, Text, View } from "react-native";
import { Mail, MessageCircle } from "lucide-react-native";
import { AppButton } from "@/components/AppButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme";

const supportEmail = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? "support@gardas.app";

export default function SupportScreen() {
  async function contactSupport() {
    const url = `mailto:${supportEmail}?subject=GARDAŞ%20Support`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert("Email unavailable", `Contact support at ${supportEmail}.`);
      return;
    }
    await Linking.openURL(url);
  }

  return (
    <Screen>
      <Header title="Support" />
      <View style={styles.content}>
        <View style={styles.icon}>
          <MessageCircle color={colors.blue} size={30} />
        </View>
        <Text style={styles.title}>How can we help?</Text>
        <Text style={styles.copy}>
          For beta testing and launch review, use this support channel for account, sign-in, and messaging issues.
        </Text>
        <AppButton title="Email Support" icon={<Mail color={colors.surface} size={18} />} onPress={contactSupport} />
        <Text style={styles.email}>{supportEmail}</Text>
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
    backgroundColor: colors.blueSoft,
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
  },
  email: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center"
  }
});
