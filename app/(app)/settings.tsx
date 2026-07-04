import { Alert, StyleSheet, View } from "react-native";
import { Bell, CircleHelp, Database, FileText, Globe2, Info, Lock, LogOut, MessageCircle, Palette, Trash2, User, UserPlus } from "lucide-react-native";
import { router } from "expo-router";
import { Header } from "@/components/Header";
import { ListItem } from "@/components/ListItem";
import { Screen } from "@/components/Screen";
import { useAuthStore } from "@/store/authStore";
import { colors, spacing } from "@/theme";

export default function SettingsScreen() {
  const signOut = useAuthStore((state) => state.signOut);

  function showComingSoon(title: string) {
    Alert.alert(title, "This setting is ready for the next production pass.");
  }

  async function handleLogout() {
    await signOut();
    router.replace("/(auth)/welcome");
  }

  return (
    <Screen>
      <Header title="Settings" />
      <View style={styles.group}>
        <ListItem title="Account" subtitle="Profile, identity, and sign-in details" left={<User color={colors.blue} size={20} />} onPress={() => router.push("/(app)/profile")} />
        <ListItem title="Delete account" subtitle="Prepare a deletion request" left={<Trash2 color={colors.danger} size={20} />} onPress={() => router.push("/(app)/account-delete")} />
        <ListItem title="Privacy" subtitle="How GARDAŞ handles your data" left={<Lock color={colors.blue} size={20} />} onPress={() => router.push("/(app)/legal/privacy")} />
        <ListItem title="Notifications" left={<Bell color={colors.blue} size={20} />} onPress={() => showComingSoon("Notifications")} />
        <ListItem title="Chats" left={<MessageCircle color={colors.blue} size={20} />} onPress={() => router.push("/(app)/chats")} />
        <ListItem title="Data and storage" left={<Database color={colors.blue} size={20} />} onPress={() => showComingSoon("Data and storage")} />
        <ListItem title="Appearance" left={<Palette color={colors.blue} size={20} />} onPress={() => showComingSoon("Appearance")} />
        <ListItem title="Language" subtitle="English" left={<Globe2 color={colors.blue} size={20} />} onPress={() => showComingSoon("Language")} />
      </View>
      <View style={styles.group}>
        <ListItem title="Invite friends" left={<UserPlus color={colors.blue} size={20} />} onPress={() => router.push("/(app)/invite")} />
        <ListItem title="Help" left={<CircleHelp color={colors.blue} size={20} />} onPress={() => router.push("/(app)/support")} />
        <ListItem title="Terms of Service" left={<FileText color={colors.blue} size={20} />} onPress={() => router.push("/(app)/legal/terms")} />
        <ListItem title="About GARDAŞ" subtitle="Private chat, calls, and contacts" left={<Info color={colors.blue} size={20} />} onPress={() => showComingSoon("About GARDAŞ")} />
      </View>
      <ListItem title="Log out" danger left={<LogOut color={colors.danger} size={20} />} right={null} onPress={handleLogout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: spacing.xl
  }
});
