import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "@/theme";
import { useAuthStore } from "@/store/authStore";

export default function SplashScreen() {
  const initializing = useAuthStore((state) => state.initializing);
  const session = useAuthStore((state) => state.session);
  const demoAuthenticated = useAuthStore((state) => state.demoAuthenticated);
  const profile = useAuthStore((state) => state.profile);

  useEffect(() => {
    if (initializing) {
      return;
    }
    const isAuthenticated = Boolean(session || demoAuthenticated);
    const nextRoute = isAuthenticated && !profile ? "/(auth)/create-profile" : isAuthenticated ? "/(app)/chats" : "/(auth)/welcome";
    const timer = setTimeout(() => router.replace(nextRoute), 1200);
    return () => clearTimeout(timer);
  }, [demoAuthenticated, initializing, profile, session]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.logoMark}>
        <Text style={styles.logoLetter}>G</Text>
      </View>
      <Text style={styles.title}>GARDAŞ</Text>
      <View style={styles.footer}>
        <Text style={styles.copy}>Connecting people.</Text>
        <Text style={styles.copy}>Bringing us closer.</Text>
        <View style={styles.progress}>
          <View style={styles.progressActive} />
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
    justifyContent: "center"
  },
  logoMark: {
    width: 96,
    height: 96,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center"
  },
  logoLetter: {
    color: colors.surface,
    fontSize: 76,
    fontWeight: "900"
  },
  title: {
    color: colors.surface,
    fontSize: 31,
    fontWeight: "900",
    letterSpacing: 0,
    marginTop: 4
  },
  footer: {
    position: "absolute",
    bottom: 68,
    alignItems: "center",
    gap: 3
  },
  copy: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: "700"
  },
  progress: {
    width: 104,
    height: 3,
    borderRadius: 99,
    backgroundColor: "rgba(255,255,255,0.28)",
    marginTop: 24
  },
  progressActive: {
    width: 52,
    height: 3,
    borderRadius: 99,
    backgroundColor: colors.surface
  }
});
