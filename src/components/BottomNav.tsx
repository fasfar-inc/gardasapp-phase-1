import { Pressable, StyleSheet, Text, View } from "react-native";
import { MessageCircle, Phone, Plus, X } from "lucide-react-native";
import { colors, radius, shadow, spacing } from "@/theme";

type BottomNavProps = {
  active: "chats" | "calls";
  menuOpen: boolean;
  onChats: () => void;
  onCalls: () => void;
  onToggleMenu: () => void;
};

export function BottomNav({ active, menuOpen, onChats, onCalls, onToggleMenu }: BottomNavProps) {
  return (
    <View style={[styles.wrap, shadow.soft]}>
      <Pressable onPress={onChats} style={styles.item}>
        <MessageCircle size={23} color={active === "chats" ? colors.blue : colors.slate} />
        <Text style={[styles.label, active === "chats" && styles.active]}>Chats</Text>
      </Pressable>
      <Pressable onPress={onToggleMenu} style={styles.plus}>
        {menuOpen ? <X size={30} color={colors.surface} /> : <Plus size={32} color={colors.surface} />}
      </Pressable>
      <Pressable onPress={onCalls} style={styles.item}>
        <Phone size={23} color={active === "calls" ? colors.blue : colors.slate} />
        <Text style={[styles.label, active === "calls" && styles.active]}>Calls</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 86,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm
  },
  item: {
    width: 92,
    alignItems: "center",
    gap: 4
  },
  label: {
    color: colors.slate,
    fontSize: 12,
    fontWeight: "800"
  },
  active: {
    color: colors.blue
  },
  plus: {
    width: 64,
    height: 64,
    borderRadius: radius.round,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -28
  }
});

