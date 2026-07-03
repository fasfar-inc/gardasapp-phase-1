import { Image, StyleSheet, Text, View } from "react-native";
import { CheckCheck, Play } from "lucide-react-native";
import { colors, radius, spacing } from "@/theme";
import { Message } from "@/types";

type MessageBubbleProps = {
  message: Message;
  mine: boolean;
};

export function MessageBubble({ message, mine }: MessageBubbleProps) {
  if (message.media_type === "voice") {
    return (
      <View style={[styles.wrap, mine ? styles.mineWrap : styles.theirWrap]}>
        <View style={[styles.bubble, styles.voice, mine && styles.mineBubble]}>
          <View style={styles.play}>
            <Play size={18} color={colors.surface} fill={colors.surface} />
          </View>
          <View style={styles.wave}>
            {Array.from({ length: 22 }, (_, index) => (
              <View key={index} style={[styles.bar, { height: 8 + ((index * 7) % 22), opacity: index > 12 ? 0.25 : 1 }]} />
            ))}
          </View>
          <Text style={[styles.time, mine && styles.mineTime]}>0:18</Text>
        </View>
      </View>
    );
  }

  if (message.media_type === "image") {
    return (
      <View style={[styles.wrap, mine ? styles.mineWrap : styles.theirWrap]}>
        <View style={[styles.imageMessage, mine && styles.mineBubble]}>
          {message.media_url ? (
            <Image source={{ uri: message.media_url }} style={styles.image} />
          ) : (
            <Text style={[styles.imageText, mine && styles.mineText]}>Image attachment</Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, mine ? styles.mineWrap : styles.theirWrap]}>
      <View style={[styles.bubble, mine && styles.mineBubble]}>
        <Text style={[styles.text, mine && styles.mineText]}>{message.body}</Text>
        <View style={styles.meta}>
          <Text style={[styles.time, mine && styles.mineTime]}>{message.created_at}</Text>
          {mine ? <CheckCheck size={14} color={message.delivery_state === "seen" ? colors.surface : "rgba(255,255,255,0.75)"} /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginVertical: 6,
    flexDirection: "row"
  },
  mineWrap: {
    justifyContent: "flex-end"
  },
  theirWrap: {
    justifyContent: "flex-start"
  },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 5
  },
  mineBubble: {
    backgroundColor: colors.blue,
    borderColor: colors.blue
  },
  text: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600"
  },
  mineText: {
    color: colors.surface
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 3
  },
  time: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700"
  },
  mineTime: {
    color: "rgba(255,255,255,0.76)"
  },
  voice: {
    minWidth: 230,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  play: {
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  wave: {
    flex: 1,
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 2
  },
  bar: {
    width: 3,
    borderRadius: radius.round,
    backgroundColor: colors.blue
  },
  imageMessage: {
    width: 210,
    height: 150,
    borderRadius: radius.md,
    backgroundColor: colors.blueSoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line
  },
  imageText: {
    color: colors.blue,
    fontWeight: "800"
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: radius.md
  }
});
