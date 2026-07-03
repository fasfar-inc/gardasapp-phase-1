import { Image, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "@/theme";

type AvatarProps = {
  name: string;
  uri?: string | null;
  size?: number;
  online?: boolean;
};

export function Avatar({ name, uri, size = 48, online }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
      {uri ? (
        <Image source={{ uri }} style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]} />
      ) : (
        <View style={[styles.initials, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={[styles.initialsText, { fontSize: Math.max(14, size * 0.34) }]}>{initials}</Text>
        </View>
      )}
      {online ? <View style={[styles.online, { right: Math.max(1, size * 0.04), bottom: Math.max(1, size * 0.04) }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "relative"
  },
  image: {
    backgroundColor: colors.blueSoft
  },
  initials: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blueSoft
  },
  initialsText: {
    color: colors.blue,
    fontWeight: "800"
  },
  online: {
    position: "absolute",
    width: 11,
    height: 11,
    borderRadius: radius.round,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surface
  }
});

