import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, Check, Clock, Edit3, Info, Mail, Phone, User, X } from "lucide-react-native";
import { Header } from "@/components/Header";
import { Avatar } from "@/components/Avatar";
import { AppButton } from "@/components/AppButton";
import { ListItem } from "@/components/ListItem";
import { Screen } from "@/components/Screen";
import { TextField } from "@/components/TextField";
import { uploadAvatar, upsertProfile } from "@/services/profiles";
import { useAuthStore } from "@/store/authStore";
import { colors, radius, spacing } from "@/theme";

export default function ProfileScreen() {
  const profile = useAuthStore((state) => state.profile);
  const setProfile = useAuthStore((state) => state.setProfile);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [username, setUsername] = useState(profile?.username?.replace(/^@/, "") ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");

  useEffect(() => {
    if (!editing) {
      setDisplayName(profile?.display_name ?? "");
      setUsername(profile?.username?.replace(/^@/, "") ?? "");
      setBio(profile?.bio ?? "");
    }
  }, [editing, profile]);

  const name = profile?.display_name ?? "GARDAŞ Member";
  const about = profile?.bio ?? "Available for private chats.";

  async function handleAvatarPick() {
    if (!profile) {
      Alert.alert("Profile unavailable", "Sign in again before editing your avatar.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85
    });

    if (result.canceled) {
      return;
    }

    setUploadingAvatar(true);
    try {
      const avatarUrl = await uploadAvatar(profile.id, result.assets[0].uri);
      const nextProfile = await upsertProfile({
        ...profile,
        avatar_url: avatarUrl,
        last_seen_at: new Date().toISOString()
      });
      setProfile(nextProfile);
    } catch (error) {
      Alert.alert("Could not update avatar", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSave() {
    if (!profile) {
      Alert.alert("Profile unavailable", "Sign in again before editing your profile.");
      return;
    }

    if (!displayName.trim()) {
      Alert.alert("Display name needed", "Add your name before saving.");
      return;
    }

    setSaving(true);
    try {
      const cleanUsername = username.trim().replace(/^@/, "");
      const nextProfile = await upsertProfile({
        ...profile,
        display_name: displayName.trim(),
        username: cleanUsername ? `@${cleanUsername.toLowerCase()}` : null,
        bio: bio.trim() || null,
        last_seen_at: new Date().toISOString()
      });
      setProfile(nextProfile);
      setEditing(false);
    } catch (error) {
      Alert.alert("Could not save profile", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <Header
        title="Profile"
        right={
          editing ? (
            <Pressable onPress={() => setEditing(false)} hitSlop={12}>
              <X color={colors.blue} size={22} />
            </Pressable>
          ) : (
            <Pressable onPress={() => setEditing(true)} hitSlop={12}>
              <Edit3 color={colors.blue} size={21} />
            </Pressable>
          )
        }
      />
      <View style={styles.top}>
        <View>
          <Avatar name={name} uri={profile?.avatar_url} size={118} online />
          <Pressable style={[styles.camera, uploadingAvatar && styles.disabled]} onPress={handleAvatarPick} disabled={uploadingAvatar}>
            <Camera color={colors.surface} size={17} />
          </Pressable>
        </View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.bio}>{uploadingAvatar ? "Uploading avatar..." : about}</Text>
      </View>
      {editing ? (
        <View style={styles.form}>
          <TextField label="Display name" value={displayName} onChangeText={setDisplayName} placeholder="Your name" />
          <TextField label="Username" value={username} onChangeText={setUsername} placeholder="username" />
          <TextField label="Bio" value={bio} onChangeText={setBio} placeholder="A short line about you" />
          <AppButton title="Save profile" icon={<Check color={colors.surface} size={18} />} loading={saving} onPress={handleSave} />
        </View>
      ) : (
        <View style={styles.list}>
          <ListItem title="Username" subtitle={profile?.username ?? "Not set"} left={<User color={colors.blue} size={20} />} />
          <ListItem title="Phone" subtitle={profile?.phone ?? "Not set"} left={<Phone color={colors.blue} size={20} />} />
          <ListItem title="Email" subtitle={profile?.email ?? "Not set"} left={<Mail color={colors.blue} size={20} />} />
          <ListItem title="Bio" subtitle={about} left={<Info color={colors.blue} size={20} />} />
          <ListItem title="Last seen" subtitle={profile?.last_seen_at ?? "Now"} left={<Clock color={colors.blue} size={20} />} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: "center",
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl
  },
  camera: {
    position: "absolute",
    right: 2,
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
  disabled: {
    opacity: 0.55
  },
  name: {
    color: colors.ink,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: "900",
    marginTop: spacing.lg
  },
  bio: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    marginTop: 6,
    textAlign: "center"
  },
  form: {
    gap: spacing.lg
  },
  list: {
    flex: 1
  }
});
