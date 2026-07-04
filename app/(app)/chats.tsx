import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ContactRound, MoreVertical, Search, UserPlus, X } from "lucide-react-native";
import { router } from "expo-router";
import { AppButton } from "@/components/AppButton";
import { BottomNav } from "@/components/BottomNav";
import { ConversationRow } from "@/components/ConversationRow";
import { RadialMenu } from "@/components/RadialMenu";
import { Screen } from "@/components/Screen";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { colors, radius, spacing } from "@/theme";

type ChatFilter = "all" | "unread" | "groups";

export default function ChatsScreen() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChatFilter>("all");
  const conversations = useChatStore((state) => state.conversations);
  const loadConversations = useChatStore((state) => state.loadConversations);
  const markSeen = useChatStore((state) => state.markSeen);
  const session = useAuthStore((state) => state.session);

  const visibleConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const normalizedQuery = query.trim().toLowerCase();
      const matchesQuery =
        !normalizedQuery ||
        conversation.participant.display_name.toLowerCase().includes(normalizedQuery) ||
        conversation.last_message.toLowerCase().includes(normalizedQuery);
      const matchesFilter =
        filter === "all" ||
        (filter === "unread" && conversation.unread_count > 0) ||
        (filter === "groups" && conversation.id === "best-friends");

      return matchesQuery && matchesFilter;
    });
  }, [conversations, filter, query]);

  useEffect(() => {
    if (session) {
      void loadConversations();
    }
  }, [loadConversations, session]);

  const emptyIsFiltered = Boolean(query.trim()) || filter !== "all";

  return (
    <Screen padded={false}>
      <View style={styles.content}>
        <View style={styles.header}>
          {searching ? (
            <View style={styles.searchBox}>
              <Search color={colors.muted} size={18} />
              <TextInput
                autoFocus
                value={query}
                onChangeText={setQuery}
                placeholder="Search conversations"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
              />
              <Pressable
                hitSlop={10}
                onPress={() => {
                  setQuery("");
                  setSearching(false);
                }}
              >
                <X color={colors.muted} size={19} />
              </Pressable>
            </View>
          ) : (
            <>
              <View>
                <Text style={styles.title}>GARDAŞ</Text>
                <Text style={styles.caption}>Messages, calls, and close contacts.</Text>
              </View>
              <View style={styles.actions}>
                <Pressable hitSlop={10} onPress={() => setSearching(true)}>
                  <Search color={colors.blue} size={24} />
                </Pressable>
                <Pressable hitSlop={10} onPress={() => setMenuOpen(true)}>
                  <MoreVertical color={colors.blue} size={24} />
                </Pressable>
              </View>
            </>
          )}
        </View>
        <View style={styles.tabs}>
          <Pressable onPress={() => setFilter("all")}>
            <Text style={[styles.tab, filter === "all" && styles.activeTab]}>All</Text>
          </Pressable>
          <Pressable onPress={() => setFilter("unread")}>
            <Text style={[styles.tab, filter === "unread" && styles.activeTab]}>Unread</Text>
          </Pressable>
          <Pressable onPress={() => setFilter("groups")}>
            <Text style={[styles.tab, filter === "groups" && styles.activeTab]}>Groups</Text>
          </Pressable>
        </View>
        <FlatList
          data={visibleConversations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, !visibleConversations.length && styles.emptyList]}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                {emptyIsFiltered ? <Search color={colors.blue} size={24} /> : <UserPlus color={colors.blue} size={24} />}
              </View>
              <Text style={styles.emptyTitle}>{emptyIsFiltered ? "No matching conversations" : "Start a private chat"}</Text>
              <Text style={styles.emptyCopy}>
                {emptyIsFiltered
                  ? "Try a different name, message, or filter."
                  : "Find a GARDAŞ contact and open a direct conversation."}
              </Text>
              {!emptyIsFiltered ? (
                <View style={styles.emptyAction}>
                  <AppButton
                    title="Find contacts"
                    icon={<ContactRound color={colors.surface} size={18} />}
                    onPress={() => router.push("/(app)/contacts")}
                  />
                </View>
              ) : null}
            </View>
          }
          renderItem={({ item }) => (
            <ConversationRow
              conversation={item}
              onPress={() => {
                markSeen(item.id);
                router.push({ pathname: "/(app)/chat/[id]", params: { id: item.id } });
              }}
            />
          )}
        />
      </View>
      <RadialMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
      <BottomNav
        active="chats"
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((value) => !value)}
        onChats={() => setMenuOpen(false)}
        onCalls={() => router.push("/(app)/calls")}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: 92
  },
  header: {
    minHeight: 78,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  title: {
    color: colors.blue,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 0
  },
  caption: {
    color: colors.muted,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: "700",
    marginTop: 2
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg
  },
  searchBox: {
    flex: 1,
    minHeight: 46,
    borderRadius: radius.md,
    backgroundColor: colors.page,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  searchInput: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "700"
  },
  tabs: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xxl,
    borderBottomWidth: 1,
    borderBottomColor: colors.line
  },
  tab: {
    height: 44,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "800"
  },
  activeTab: {
    color: colors.blue,
    borderBottomWidth: 2,
    borderBottomColor: colors.blue
  },
  list: {
    paddingTop: spacing.sm
  },
  emptyList: {
    flexGrow: 1
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingBottom: 52
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: radius.round,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: "900",
    textAlign: "center"
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    maxWidth: 270,
    textAlign: "center"
  },
  emptyAction: {
    width: "100%",
    marginTop: spacing.lg
  }
});
