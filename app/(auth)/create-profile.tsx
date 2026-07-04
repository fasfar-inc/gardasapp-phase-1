import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AppButton } from "@/components/AppButton";
import { Screen } from "@/components/Screen";
import { TextField } from "@/components/TextField";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";
import { uploadAvatar, upsertProfile } from "@/services/profiles";
import { useAuthStore } from "@/store/authStore";
import { colors, radius, spacing } from "@/theme";
import { AuthChannel } from "@/types";

export default function CreateProfileScreen() {
  const params = useLocalSearchParams<{ channel?: AuthChannel; destination?: string }>();
  const completeAuth = useAuthStore((state) => state.completeAuth);
  const [name, setName] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleContinue() {
    if (!name.trim()) {
      Alert.alert("Display name needed", "Add your name before continuing.");
      return;
    }

    setLoading(true);
    try {
      const { data } = hasSupabaseConfig ? await supabase.auth.getUser() : { data: { user: null } };
      const id = data.user?.id ?? "me";
      const avatarUrl = photoUri ? await uploadAvatar(id, photoUri) : null;
      const displayName = name.trim();
      const profile = await upsertProfile({
        id,
        display_name: displayName,
        username: `@${displayName.toLowerCase().replace(/\s+/g, "")}`,
        avatar_url: avatarUrl,
        phone: params.channel === "phone" ? params.destination ?? null : null,
        email: params.channel === "email" ? params.destination ?? null : null,
        bio: "Available for private chats.",
        last_seen_at: new Date().toISOString()
      });
      await completeAuth(profile);
      router.replace("/(app)/chats");
    } catch (error) {
      Alert.alert("Could not create profile", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>Create your profile</Text>
          <Text style={styles.subtitle}>Add your name and an optional photo.</Text>
        </View>
        <Pressable onPress={pickPhoto} style={styles.photoWrap}>
          {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} /> : <View style={styles.placeholder} />}
          <View style={styles.camera}>
            <Camera color={colors.surface} size={18} />
          </View>
        </Pressable>
        <TextField label="Display name" value={name} onChangeText={setName} placeholder="Your name" />
        <View style={styles.button}>
          <AppButton title="Continue" loading={loading} onPress={handleContinue} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.xl
  },
  copy: {
    alignItems: "center",
    gap: spacing.sm
  },
  title: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700"
  },
  photoWrap: {
    alignSelf: "center",
    width: 132,
    height: 132,
    borderRadius: radius.round,
    backgroundColor: colors.blueSoft
  },
  placeholder: {
    width: 132,
    height: 132,
    borderRadius: radius.round,
    backgroundColor: "#E6EAF3"
  },
  photo: {
    width: 132,
    height: 132,
    borderRadius: radius.round
  },
  camera: {
    position: "absolute",
    right: 4,
    bottom: 12,
    width: 34,
    height: 34,
    borderRadius: radius.round,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.surface
  },
  button: {
    marginTop: spacing.sm
  }
});
