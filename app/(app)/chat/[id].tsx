import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Mic, MoreVertical, Paperclip, Phone, Send, Video } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Avatar } from "@/components/Avatar";
import { Header } from "@/components/Header";
import { MessageBubble } from "@/components/MessageBubble";
import { Screen } from "@/components/Screen";
import { conversations, people } from "@/data/mock";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { hasSupabaseConfig } from "@/lib/supabase";
import { sendMessage, uploadChatImage } from "@/services/messages";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import { colors, radius, spacing } from "@/theme";
import { Message } from "@/types";

export default function ChatScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ?? "mert";
  const addMessage = useChatStore((state) => state.addMessage);
  const loadMessages = useChatStore((state) => state.loadMessages);
  const storeConversations = useChatStore((state) => state.conversations);
  const messages = useChatStore((state) => state.messagesByConversation[id] ?? []);
  const profile = useAuthStore((state) => state.profile);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [sendingImage, setSendingImage] = useState(false);
  useRealtimeMessages(id);
  const participant = useMemo(
    () =>
      storeConversations.find((conversation) => conversation.id === id)?.participant ??
      conversations.find((conversation) => conversation.id === id)?.participant ??
      people.find((person) => person.id === id) ??
      people[0],
    [id, storeConversations]
  );

  useEffect(() => {
    if (hasSupabaseConfig) {
      void loadMessages(id);
    }
  }, [id, loadMessages]);

  async function handleSend() {
    if (!text.trim()) {
      return;
    }

    const now = new Date();
    const body = text.trim();
    setText("");

    if (hasSupabaseConfig && profile) {
      try {
        const savedMessage = await sendMessage({
          conversation_id: id,
          sender_id: profile.id,
          body,
          media_url: null,
          media_type: "text"
        });
        if (savedMessage) {
          addMessage(id, savedMessage);
        }
      } catch (error) {
        setText(body);
        Alert.alert("Could not send message", error instanceof Error ? error.message : "Please try again.");
      }
      setTyping(true);
      setTimeout(() => setTyping(false), 1400);
      return;
    }

    const message: Message = {
      id: `${Date.now()}`,
      conversation_id: id,
      sender_id: "me",
      body,
      media_url: null,
      media_type: "text",
      delivery_state: "sent",
      created_at: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    addMessage(id, message);
    setTyping(true);
    setTimeout(() => setTyping(false), 1400);
  }

  async function handleAttachImage() {
    if (!profile && hasSupabaseConfig) {
      Alert.alert("Profile needed", "Create your profile before sending media.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.82
    });

    if (result.canceled) {
      return;
    }

    const uri = result.assets[0].uri;
    setSendingImage(true);
    try {
      if (hasSupabaseConfig && profile) {
        const mediaUrl = await uploadChatImage(id, profile.id, uri);
        const savedMessage = await sendMessage({
          conversation_id: id,
          sender_id: profile.id,
          body: null,
          media_url: mediaUrl,
          media_type: "image"
        });
        if (savedMessage) {
          addMessage(id, savedMessage);
        }
        return;
      }

      addMessage(id, {
        id: `${Date.now()}`,
        conversation_id: id,
        sender_id: "me",
        body: null,
        media_url: uri,
        media_type: "image",
        delivery_state: "sent",
        created_at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });
    } catch (error) {
      Alert.alert("Could not send image", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSendingImage(false);
    }
  }

  return (
    <Screen padded={false} style={styles.screen}>
      <View style={styles.headerWrap}>
        <Header
          title={participant.display_name}
          subtitle={participant.is_online ? "Online" : participant.last_seen_at ?? undefined}
          right={
            <View style={styles.headerActions}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/(app)/call/voice",
                    params: { id: participant.id, name: participant.display_name, avatar: participant.avatar_url ?? "" }
                  })
                }
              >
                <Phone color={colors.blue} size={21} />
              </Pressable>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/(app)/call/video",
                    params: { id: participant.id, name: participant.display_name, avatar: participant.avatar_url ?? "" }
                  })
                }
              >
                <Video color={colors.blue} size={21} />
              </Pressable>
              <MoreVertical color={colors.blue} size={21} />
            </View>
          }
        />
        <View style={styles.headerAvatar}>
          <Avatar name={participant.display_name} uri={participant.avatar_url} size={34} online={participant.is_online} />
        </View>
      </View>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messages}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptyCopy}>Send the first message.</Text>
          </View>
        }
        renderItem={({ item }) => <MessageBubble message={item} mine={item.sender_id === (profile?.id ?? "me")} />}
        ListFooterComponent={typing ? <Text style={styles.typing}>{participant.display_name} is typing...</Text> : null}
      />
      <View style={styles.composer}>
        <Pressable style={[styles.composerIcon, sendingImage && styles.disabled]} onPress={handleAttachImage} disabled={sendingImage}>
          <Paperclip color={colors.blue} size={22} />
        </Pressable>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message"
          placeholderTextColor={colors.muted}
          style={styles.input}
          multiline
        />
        <Pressable style={styles.composerIcon} onPress={() => Alert.alert("Voice messages coming soon", "Voice recording UI is ready for the next media step.")}>
          <Mic color={colors.blue} size={22} />
        </Pressable>
        <Pressable onPress={handleSend} style={styles.send}>
          <Send color={colors.surface} size={19} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.page
  },
  headerWrap: {
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  headerAvatar: {
    position: "absolute",
    left: 52,
    top: 11
  },
  messages: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg
  },
  empty: {
    alignItems: "center",
    paddingTop: 72,
    gap: spacing.sm
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700"
  },
  typing: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.sm
  },
  composer: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line
  },
  composerIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center"
  },
  disabled: {
    opacity: 0.45
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 92,
    borderRadius: radius.round,
    backgroundColor: colors.page,
    color: colors.ink,
    fontSize: 14,
    fontWeight: "600",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: radius.round,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  }
});
