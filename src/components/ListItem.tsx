import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { colors, spacing } from "@/theme";

type ListItemProps = {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  danger?: boolean;
  onPress?: () => void;
};

export function ListItem({ title, subtitle, left, right, danger, onPress }: ListItemProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {left ? <View style={styles.left}>{left}</View> : null}
      <View style={styles.body}>
        <Text style={[styles.title, danger && styles.danger]}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ?? <ChevronRight color={colors.muted} size={18} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line
  },
  pressed: {
    opacity: 0.65
  },
  left: {
    width: 34,
    alignItems: "center"
  },
  body: {
    flex: 1,
    gap: 3
  },
  title: {
    color: colors.ink,
    fontSize: 15.5,
    lineHeight: 21,
    fontWeight: "800"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600"
  },
  danger: {
    color: colors.danger
  }
});
