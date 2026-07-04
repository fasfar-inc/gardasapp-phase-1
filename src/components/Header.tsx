import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { router } from "expo-router";
import { colors, spacing } from "@/theme";

type HeaderProps = {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  back?: boolean;
};

export function Header({ title, subtitle, right, back = true }: HeaderProps) {
  return (
    <View style={styles.header}>
      {back ? (
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.iconButton}>
          <ChevronLeft color={colors.ink} size={24} />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}
      <View style={styles.text}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "flex-start",
    justifyContent: "center"
  },
  text: {
    flex: 1,
    alignItems: "center",
    gap: 2
  },
  title: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.success,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700"
  },
  right: {
    minWidth: 44,
    alignItems: "flex-end",
    justifyContent: "center",
    marginLeft: spacing.sm
  }
});
