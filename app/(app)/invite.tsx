import { Share, StyleSheet, Text, View } from "react-native";
import { Link, MessageCircle, MoreHorizontal, Send } from "lucide-react-native";
import { AppButton } from "@/components/AppButton";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { colors, spacing } from "@/theme";

export default function InviteScreen() {
  const inviteText = "Join me on GARDAŞ: https://gardas.app/invite/ali";

  async function share() {
    await Share.share({ message: inviteText });
  }

  return (
    <Screen>
      <Header title="Invite Friends" />
      <View style={styles.content}>
        <View style={styles.illustration}>
          <Text style={styles.big}>+</Text>
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Invite your friends</Text>
          <Text style={styles.subtitle}>Invite your friends to GARDAŞ and start chatting.</Text>
        </View>
        <View style={styles.actions}>
          <AppButton title="Invite via Link" icon={<Link color={colors.surface} size={20} />} onPress={share} />
          <AppButton title="Share via WhatsApp" variant="secondary" icon={<MessageCircle color={colors.success} size={20} />} onPress={share} />
          <AppButton title="Share via SMS" variant="secondary" icon={<Send color={colors.success} size={20} />} onPress={share} />
          <AppButton title="More Options" variant="secondary" icon={<MoreHorizontal color={colors.blue} size={20} />} onPress={share} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.xl
  },
  illustration: {
    alignSelf: "center",
    width: 164,
    height: 128,
    borderRadius: 32,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  big: {
    color: colors.blue,
    fontSize: 64,
    fontWeight: "900"
  },
  copy: {
    alignItems: "center",
    gap: spacing.sm
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center"
  },
  actions: {
    gap: spacing.md
  }
});

