import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Camera, CameraOff, ChevronLeft, Mic, MicOff, PhoneOff, SwitchCamera } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Avatar } from "@/components/Avatar";
import { people } from "@/data/mock";
import { createCallLog } from "@/services/calls";
import { useAuthStore } from "@/store/authStore";
import { colors, radius, spacing } from "@/theme";

export default function VideoCallScreen() {
  const params = useLocalSearchParams<{ id?: string; name?: string; avatar?: string }>();
  const profile = useAuthStore((state) => state.profile);
  const [cameraOn, setCameraOn] = useState(true);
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
    void createCallLog(contact.id, "video").catch(() => undefined);
  }, [contact.id]);

  return (
    <View style={styles.screen}>
      <View style={styles.remote}>
        <Avatar name={contact.display_name} uri={contact.avatar_url} size={170} />
        <Text style={styles.name}>{contact.display_name}</Text>
        <Text style={styles.timer}>00:24</Text>
      </View>
      <View style={styles.local}>
        {cameraOn ? <Avatar name={profile?.display_name ?? "You"} uri={profile?.avatar_url} size={72} /> : <CameraOff color={colors.surface} size={32} />}
      </View>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft color={colors.surface} size={28} />
        </Pressable>
        <Text style={styles.topName}>{contact.display_name}</Text>
        <SwitchCamera color={colors.surface} size={22} />
      </View>
      <View style={styles.controls}>
        <Pressable style={[styles.control, !cameraOn && styles.active]} onPress={() => setCameraOn((value) => !value)}>
          {cameraOn ? <Camera color={colors.ink} size={24} /> : <CameraOff color={colors.ink} size={24} />}
        </Pressable>
        <Pressable style={[styles.control, styles.end]} onPress={() => router.back()}>
          <PhoneOff color={colors.surface} size={28} />
        </Pressable>
        <Pressable style={[styles.control, muted && styles.active]} onPress={() => setMuted((value) => !value)}>
          {muted ? <MicOff color={colors.ink} size={24} /> : <Mic color={colors.ink} size={24} />}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#1E2A33"
  },
  remote: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  name: {
    color: colors.surface,
    fontSize: 25,
    fontWeight: "900",
    marginTop: spacing.xl
  },
  timer: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 6
  },
  local: {
    position: "absolute",
    right: spacing.xl,
    bottom: 132,
    width: 104,
    height: 138,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)"
  },
  topBar: {
    position: "absolute",
    top: 50,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  topName: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: "900"
  },
  controls: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 46,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: spacing.xl
  },
  control: {
    width: 62,
    height: 62,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center"
  },
  active: {
    opacity: 0.72
  },
  end: {
    backgroundColor: colors.danger
  }
});
