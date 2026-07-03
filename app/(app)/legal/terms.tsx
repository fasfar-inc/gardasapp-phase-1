import { ScrollView, StyleSheet, Text } from "react-native";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme";

export default function TermsScreen() {
  return (
    <Screen>
      <Header title="Terms" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>GARDAŞ Terms Summary</Text>
        <Text style={styles.copy}>
          GARDAŞ is a private communication app for creating a profile, finding contacts, exchanging messages, and viewing call activity. Users are responsible for the content they send and must not use the service for harassment, illegal content, spam, or abuse.
        </Text>
        <Text style={styles.copy}>
          The current call experience is a product simulation until real-time voice/video infrastructure is connected. Production launch requires a full Terms of Service page hosted publicly and linked in the store listings.
        </Text>
        <Text style={styles.copy}>
          Replace this summary with final legal terms before public release.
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
