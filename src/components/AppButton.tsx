import { createElement, ReactNode, useRef, type CSSProperties } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme";

type AppButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
};

export function AppButton({ title, onPress, variant = "primary", icon, loading, disabled }: AppButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const lastWebPressAt = useRef(0);
  const content = loading ? (
    <ActivityIndicator color={variant === "primary" ? colors.surface : colors.blue} />
  ) : (
    <View style={styles.content}>
      {icon}
      <Text style={[styles.label, variant !== "primary" && styles.secondaryLabel, variant === "danger" && styles.dangerLabel]}>
        {title}
      </Text>
    </View>
  );

  if (Platform.OS === "web") {
    const handleWebPress = () => {
      const now = Date.now();
      if (isDisabled || now - lastWebPressAt.current < 350) {
        return;
      }
      lastWebPressAt.current = now;
      onPress?.();
    };

    return createElement(
      "button",
      {
        "aria-label": title,
        disabled: isDisabled,
        onClick: handleWebPress,
        onMouseUp: handleWebPress,
        onPointerUp: handleWebPress,
        onTouchEnd: handleWebPress,
        style: getWebButtonStyle(variant, isDisabled),
        type: "button"
      },
      content
    );
  }

  return (
    <Pressable
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        (pressed || isDisabled) && styles.pressed
      ]}
    >
      {content}
    </Pressable>
  );
}

function getWebButtonStyle(variant: NonNullable<AppButtonProps["variant"]>, disabled: boolean): CSSProperties {
  return {
    width: "100%",
    height: 54,
    borderRadius: radius.md,
    border: variant === "secondary" ? `1px solid ${colors.line}` : "0",
    backgroundColor: variant === "primary" ? colors.blue : variant === "secondary" ? colors.surface : "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    opacity: disabled ? 0.72 : 1,
    cursor: disabled ? "default" : "pointer",
    font: "inherit"
  };
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center"
  },
  primary: {
    backgroundColor: colors.blue
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1
  },
  ghost: {
    backgroundColor: "transparent"
  },
  danger: {
    backgroundColor: "transparent"
  },
  pressed: {
    opacity: 0.72
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  label: {
    color: colors.surface,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "800",
    textAlign: "center"
  },
  secondaryLabel: {
    color: colors.ink
  },
  dangerLabel: {
    color: colors.danger
  }
});
