import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Avatar } from "@/components/Avatar";
import { people } from "@/data/mock";
import { createCallLog } from "@/services/calls";
import { colors, radius, spacing } from "@/theme";

export default function VoiceCallScreen() {
  const params = useLocalSearchParams<{ id?: string; name?: string; avatar?: string }>();
  const [speaker, setSpeaker] = useState(false);
  const [muted, setMuted] = useState(false);
  const contact = useMemo(() => {
    const fallback = people.find((person) => person.id === params.id) ?? people[0];
    return {
      id: params.id ?? fallback.id,
      display_name: params.name ?? fallback.display_name,
      avatar_url: params.avatar || fallback.avatar_url
    };
  }, [params.avatar, params.id, params.name]);

  useEffect(() => {
    void createCallLog(contact.id, "voice").catch(() => undefined);
  }, [contact.id]);

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Avatar name={contact.display_name} uri={contact.avatar_url} size={148} />
        <Text style={styles.name}>{contact.display_name}</Text>
        <Text style={styles.status}>Calling...</Text>
      </View>
      <View style={styles.controls}>
        <View style={styles.controlGroup}>
          <Pressable style={[styles.control, speaker && styles.active]} onPress={() => setSpeaker((value) => !value)}>
            {speaker ? <VolumeX color={colors.surface} size={24} /> : <Volume2 color={colors.surface} size={24} />}
          </Pressable>
          <Text style={styles.label}>{speaker ? "Speaker On" : "Speaker"}</Text>
        </View>
        <View style={styles.controlGroup}>
          <Pressable style={[styles.control, styles.end]} onPress={() => router.back()}>
            <PhoneOff color={colors.surface} size={28} />
          </Pressable>
        </View>
        <View style={styles.controlGroup}>
          <Pressable style={[styles.control, muted && styles.active]} onPress={() => setMuted((value) => !value)}>
            {muted ? <MicOff color={colors.surface} size={24} /> : <Mic color={colors.surface} size={24} />}
          </Pressable>
          <Text style={styles.label}>{muted ? "Muted" : "Mute"}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.blueDark,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 128,
    paddingBottom: 72
  },
  top: {
    alignItems: "center"
  },
  name: {
    color: colors.surface,
    fontSize: 26,
    fontWeight: "900",
    marginTop: spacing.xl
  },
  status: {
    color: "#86E2A7",
    fontSize: 15,
    fontWeight: "800",
    marginTop: spacing.sm
  },
  controls: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: spacing.xl
  },
  controlGroup: {
    alignItems: "center",
    gap: spacing.sm,
    width: 96
  },
  control: {
    width: 62,
    height: 62,
    borderRadius: radius.round,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center"
  },
  active: {
    backgroundColor: "rgba(255,255,255,0.28)"
  },
  end: {
    backgroundColor: colors.danger
  },
  label: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center"
  }
});
