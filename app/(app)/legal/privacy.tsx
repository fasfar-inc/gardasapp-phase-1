import { ScrollView, StyleSheet, Text } from "react-native";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme";

export default function PrivacyScreen() {
  return (
    <Screen>
      <Header title="Privacy" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>GARDAŞ Privacy Summary</Text>
        <Text style={styles.copy}>
          GARDAŞ collects account information needed to sign in, create a profile, search contacts, send messages, and show recent calls. This includes email or phone authentication data, display name, username, optional avatar, messages, conversation membership, and call log metadata.
        </Text>
        <Text style={styles.copy}>
          Message and profile data is stored in Supabase with row-level security. We do not sell personal data. Production launch requires publishing a full Privacy Policy URL that matches the App Store and Google Play data disclosures.
        </Text>
        <Text style={styles.copy}>
          For launch, replace this in-app summary with the final legal policy hosted at your public domain.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xxl
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900"
  },
  copy: {
    color: colors.slate,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 22
  }
});
