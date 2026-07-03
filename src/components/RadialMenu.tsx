import { Pressable, StyleSheet, Text, View } from "react-native";
import { ContactRound, Settings, User, UserPlus } from "lucide-react-native";
import { router } from "expo-router";
import { colors, radius, shadow } from "@/theme";

type RadialMenuProps = {
  visible: boolean;
  onClose: () => void;
};

const items = [
  { label: "Profile", icon: User, href: "/(app)/profile", style: { left: "50%", bottom: 188, marginLeft: -40 } },
  { label: "Settings", icon: Settings, href: "/(app)/settings", style: { left: 54, bottom: 118 } },
  { label: "Contacts", icon: ContactRound, href: "/(app)/contacts", style: { right: 54, bottom: 118 } },
  { label: "Add / Invite\nFriends", icon: UserPlus, href: "/(app)/invite", style: { left: "50%", bottom: 48, marginLeft: -40 } }
] as const;

export function RadialMenu({ visible, onClose }: RadialMenuProps) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Pressable
            key={item.label}
            onPress={() => {
              onClose();
              router.push(item.href);
            }}
            style={[styles.item, shadow.soft, item.style]}
          >
            <View style={styles.circle}>
              <Icon color={colors.blue} size={26} />
            </View>
            <Text style={styles.label}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 12, 31, 0.62)"
  },
  item: {
    position: "absolute",
    alignItems: "center",
    width: 90,
    gap: 8
  },
  circle: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center"
  },
  label: {
    color: colors.surface,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    textAlign: "center"
  }
});

