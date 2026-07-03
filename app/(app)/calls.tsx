import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Phone, Search, Video, X } from "lucide-react-native";
import { router } from "expo-router";
import { Avatar } from "@/components/Avatar";
import { BottomNav } from "@/components/BottomNav";
import { RadialMenu } from "@/components/RadialMenu";
import { Screen } from "@/components/Screen";
import { fetchCallLogs } from "@/services/calls";
import { colors, radius, spacing } from "@/theme";
import { CallLog } from "@/types";

export default function CallsScreen() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [calls, setCalls] = useState<CallLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void fetchCallLogs()
      .then((logs) => {
        if (alive) {
          setCalls(logs);
        }
      })
      .catch((error) => Alert.alert("Could not load calls", error instanceof Error ? error.message : "Please try again."))
      .finally(() => {
        if (alive) {
          setLoading(false);
        }
      });

    return () => {
      alive = false;
    };
  }, []);

  const visibleCalls = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return calls;
    }

    return calls.filter((call) => call.contact.display_name.toLowerCase().includes(normalized));
  }, [calls, query]);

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
                placeholder="Search calls"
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
              <Text style={styles.title}>Calls</Text>
              <Pressable hitSlop={10} onPress={() => setSearching(true)}>
                <Search color={colors.blue} size={24} />
              </Pressable>
            </>
          )}
        </View>
        <FlatList
          data={visibleCalls}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, !visibleCalls.length && styles.emptyList]}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{loading ? "Loading calls..." : query.trim() ? "No calls found" : "No calls yet"}</Text>
              <Text style={styles.emptyCopy}>
                {loading ? "Checking your recent activity." : query.trim() ? "Try another contact name." : "Start a voice or video call from any chat."}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Avatar name={item.contact.display_name} uri={item.contact.avatar_url} online={item.contact.is_online} />
              <View style={styles.body}>
                <Text style={styles.name}>{item.contact.display_name}</Text>
                <Text style={[styles.meta, item.direction === "missed" && styles.missed]}>
                  {item.direction} {item.type} call · {item.started_at}
                </Text>
              </View>
              <Pressable
                style={styles.iconButton}
                onPress={() =>
                  router.push({
                    pathname: item.type === "voice" ? "/(app)/call/voice" : "/(app)/call/video",
                    params: {
                      id: item.contact.id,
                      name: item.contact.display_name,
                      avatar: item.contact.avatar_url ?? ""
                    }
                  })
                }
              >
                {item.type === "voice" ? <Phone color={colors.blue} size={21} /> : <Video color={colors.blue} size={21} />}
              </Pressable>
            </View>
          )}
        />
      </View>
      <RadialMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
      <BottomNav
        active="calls"
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((value) => !value)}
        onChats={() => router.push("/(app)/chats")}
        onCalls={() => setMenuOpen(false)}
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
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  title: {
    color: colors.blue,
    fontSize: 28,
    fontWeight: "900"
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
    fontWeight: "700"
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
  emptyTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900"
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line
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
  meta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize"
  },
  missed: {
    color: colors.danger
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blueSoft
  }
});
