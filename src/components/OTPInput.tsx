import { useRef } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius, spacing } from "@/theme";

type OTPInputProps = {
  value: string;
  onChange: (value: string) => void;
};

export function OTPInput({ value, onChange }: OTPInputProps) {
  const inputRef = useRef<TextInput>(null);
  const digits = Array.from({ length: 6 }, (_, index) => value[index] ?? "");

  return (
    <View style={styles.wrap} onTouchStart={() => inputRef.current?.focus()}>
      <TextInput
        ref={inputRef}
        value={value}
        keyboardType="number-pad"
        maxLength={6}
        caretHidden
        onChangeText={(next) => onChange(next.replace(/\D/g, "").slice(0, 6))}
        style={styles.hiddenInput}
      />
      {digits.map((digit, index) => (
        <View key={index} style={[styles.box, digit ? styles.active : null]}>
          <Text style={styles.digit}>{digit}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  box: {
    width: 44,
    height: 54,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface
  },
  active: {
    borderColor: colors.blue
  },
  digit: {
    textAlign: "center",
    color: colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0
  }
});
