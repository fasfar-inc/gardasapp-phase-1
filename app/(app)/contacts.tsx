import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { UserPlus, Users } from "lucide-react-native";
import { router } from "expo-router";
import { Avatar } from "@/components/Avatar";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { TextField } from "@/components/TextField";
import { people } from "@/data/mock";
import { hasSupabaseConfig } from "@/lib/supabase";
import { createDirectConversation } from "@/services/conversations";
import { searchProfiles } from "@/services/profiles";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { colors, radius, spacing } from "@/theme";
import { Profile } from "@/types";

export default function ContactsScreen() {
  const [query, setQuery] = useState("");
  const [remoteContacts, setRemoteContacts] = useState<Profile[]>([]);
  const [startingChatId, setStartingChatId] = useState<string | null>(null);
  const profile = useAuthStore((state) => state.profile);
  const loadConversations = useChatStore((state) => state.loadConversations);
  const mockContacts = useMemo(
    () => people.filter((person) => person.display_name.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );
  const contacts = hasSupabaseConfig ? remoteContacts : mockContacts;

  useEffect(() => {
    if (!hasSupabaseConfig) {
      return;
    }

    const timer = setTimeout(() => {
      void searchProfiles(query)
        .then((profiles) => setRemoteContacts(profiles.filter((contact) => contact.id !== profile?.id)))
        .catch((error) => Alert.alert("Could not load contacts", error instanceof Error ? error.message : "Please try again."));
    }, 250);

    return () => clearTimeout(timer);
  }, [profile?.id, query]);

  async function handleStartChat(contact: Profile) {
    if (startingChatId) {
      return;
    }

    setStartingChatId(contact.id);
    try {
      const conversationId = await createDirectConversation(contact.id);
      await loadConversations();
      router.push({ pathname: "/(app)/chat/[id]", params: { id: conversationId } });
    } catch (error) {
      Alert.alert("Could not start chat", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setStartingChatId(null);
    }
  }

  return (
    <Screen>
      <Header title="Contacts" />
      <TextField placeholder="Search contacts" value={query} onChangeText={setQuery} />
      <View style={styles.quick}>
        <Pressable style={styles.quickRow} onPress={() => Alert.alert("Groups coming soon", "Direct chats are ready now. Group chats are next.")}>
          <View style={styles.quickIcon}>
            <Users color={colors.blue} size={20} />
          </View>
          <Text style={styles.quickText}>New Group</Text>
        </Pressable>
        <Pressable style={styles.quickRow} onPress={() => router.push("/(app)/invite")}>
          <View style={styles.quickIcon}>
            <UserPlus color={colors.blue} size={20} />
          </View>
          <Text style={styles.quickText}>New Contact</Text>
        </Pressable>
      </View>
      <Text style={styles.section}>All Contacts</Text>
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{query.trim() ? "No people found" : "No contacts yet"}</Text>
            <Text style={styles.emptyCopy}>{query.trim() ? "Try another name or username." : "Invite a friend, then search for their profile here."}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => handleStartChat(item)}>
            <Avatar name={item.display_name} uri={item.avatar_url} online={item.is_online} />
            <View style={styles.body}>
              <Text style={styles.name}>{item.display_name}</Text>
              <Text style={styles.status}>
                {startingChatId === item.id ? "Starting chat..." : item.is_online ? "Online" : item.last_seen_at ?? "Recently active"}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quick: {
    paddingVertical: spacing.lg,
    gap: spacing.md
  },
  quickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.round,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  quickText: {
    color: colors.blue,
    fontSize: 15,
    fontWeight: "900"
  },
  section: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: "900",
    marginBottom: spacing.sm
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  body: {
    flex: 1,
    gap: 4
  },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  status: {
    color: colors.success,
    fontSize: 12,
    fontWeight: "700"
  },
  empty: {
    alignItems: "center",
    paddingTop: 56,
    gap: spacing.sm
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center"
  }
});
