import { Pressable, StyleSheet, Text, View } from "react-native";
import { CheckCheck, Mic, Users } from "lucide-react-native";
import { Avatar } from "@/components/Avatar";
import { colors, radius, spacing } from "@/theme";
import { Conversation } from "@/types";

type ConversationRowProps = {
  conversation: Conversation;
  onPress: () => void;
};

export function ConversationRow({ conversation, onPress }: ConversationRowProps) {
  const isGroup = conversation.id === "best-friends";
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {isGroup ? (
        <View style={styles.groupAvatar}>
          <Users color={colors.blue} size={22} />
        </View>
      ) : (
        <Avatar name={conversation.participant.display_name} uri={conversation.participant.avatar_url} online={conversation.participant.is_online} />
      )}
      <View style={styles.body}>
        <Text style={styles.name}>{conversation.participant.display_name}</Text>
        <View style={styles.previewRow}>
          {conversation.last_message === "Voice message" ? <Mic color={colors.muted} size={14} /> : null}
          <Text numberOfLines={1} style={styles.preview}>
            {conversation.last_message}
          </Text>
        </View>
      </View>
      <View style={styles.meta}>
        <Text style={styles.time}>{conversation.last_message_at}</Text>
        {conversation.unread_count > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{conversation.unread_count}</Text>
          </View>
        ) : (
          <CheckCheck size={17} color={conversation.delivery_state === "seen" ? colors.blue : colors.muted} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  pressed: {
    opacity: 0.66
  },
  groupAvatar: {
    width: 48,
    height: 48,
    borderRadius: radius.round,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center"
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
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  preview: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
    flex: 1
  },
  meta: {
    alignItems: "flex-end",
    gap: 7
  },
  time: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700"
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: radius.round,
    paddingHorizontal: 6,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  badgeText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: "900"
  }
});

