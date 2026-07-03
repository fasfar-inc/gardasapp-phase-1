import { RealtimeChannel } from "@supabase/supabase-js";
import { uriToArrayBuffer } from "@/lib/files";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";
import { Message } from "@/types";

export async function fetchMessages(conversationId: string) {
  if (!hasSupabaseConfig) {
    return [];
  }

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data as Message[];
}

export async function sendMessage(message: Omit<Message, "id" | "created_at" | "delivery_state">) {
  if (!hasSupabaseConfig) {
    return null;
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({ ...message, delivery_state: "sent" })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return data as Message;
}

export async function uploadChatImage(conversationId: string, senderId: string, uri: string) {
  if (!hasSupabaseConfig) {
    return uri;
  }

  const filePath = `${conversationId}/${senderId}/image-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from("chat-media")
    .upload(filePath, await uriToArrayBuffer(uri), { contentType: "image/jpeg", upsert: true });

  if (error) {
    throw error;
  }

  const { data, error: signedUrlError } = await supabase.storage.from("chat-media").createSignedUrl(filePath, 60 * 60 * 24 * 7);
  if (signedUrlError) {
    throw signedUrlError;
  }

  return data.signedUrl;
}

export function subscribeToMessages(conversationId: string, onMessage: (message: Message) => void): RealtimeChannel | null {
  if (!hasSupabaseConfig) {
    return null;
  }

  return supabase
    .channel(`messages:${conversationId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
      (payload) => onMessage(payload.new as Message)
    )
    .subscribe();
}

export function subscribeToTyping(conversationId: string, userId: string, onTyping: (typingUserId: string) => void) {
  if (!hasSupabaseConfig) {
    return null;
  }

  const channel = supabase.channel(`typing:${conversationId}`, {
    config: {
      presence: { key: userId }
    }
  });

  channel.on("broadcast", { event: "typing" }, ({ payload }) => onTyping(payload.userId));
  channel.subscribe();
  return channel;
}
