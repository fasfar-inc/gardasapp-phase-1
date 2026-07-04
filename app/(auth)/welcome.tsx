import { StyleSheet, Text, View } from "react-native";
import { Mail, Phone } from "lucide-react-native";
import { router } from "expo-router";
import { AppButton } from "@/components/AppButton";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme";

export default function WelcomeScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.logo}>GARDAŞ</Text>
          <Text style={styles.subtitle}>Private conversations with the people who matter.</Text>
          <View style={styles.illustration}>
            <View style={styles.backCard} />
            <View style={styles.chatCard}>
              <Text style={styles.chatIcon}>G</Text>
            </View>
            <View style={styles.smallCard} />
          </View>
        </View>
        <View style={styles.actions}>
          <AppButton title="Continue with phone" icon={<Phone color={colors.surface} size={20} />} onPress={() => router.push("/(auth)/phone")} />
          <AppButton title="Continue with email" variant="secondary" icon={<Mail color={colors.blue} size={20} />} onPress={() => router.push("/(auth)/email")} />
          <Text style={styles.terms}>
            By continuing, you agree to the <Text style={styles.link}>Terms</Text> and <Text style={styles.link}>Privacy Policy</Text>.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 48
  },
  hero: {
    alignItems: "center",
    marginTop: 28
  },
  logo: {
    color: colors.blue,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 0
  },
  subtitle: {
    color: colors.slate,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    marginTop: spacing.sm,
    maxWidth: 260,
    textAlign: "center"
  },
  illustration: {
    width: 194,
    height: 136,
    marginTop: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  backCard: {
    position: "absolute",
    width: 116,
    height: 74,
    borderRadius: 18,
    backgroundColor: colors.blueSoft,
    transform: [{ rotate: "-5deg" }]
  },
  chatCard: {
    width: 82,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  chatIcon: {
    color: colors.surface,
    fontSize: 46,
    fontWeight: "900"
  },
  smallCard: {
    position: "absolute",
    left: 16,
    bottom: 20,
    width: 56,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#DDE6FF"
  },
  actions: {
    gap: spacing.md
  },
  terms: {
    color: colors.muted,
    textAlign: "center",
    fontSize: 12.5,
    lineHeight: 19,
    marginTop: spacing.xl
  },
  link: {
    color: colors.blue,
    fontWeight: "900"
  }
});
