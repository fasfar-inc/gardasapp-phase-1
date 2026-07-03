import { conversations as mockConversations } from "@/data/mock";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";
import { Conversation, Profile } from "@/types";

type ConversationSummaryRow = {
  id: string;
  participant_id: string;
  display_name: string;
  username: string | null;
  avatar_url: string | null;
  phone: string | null;
  email: string | null;
  bio: string | null;
  last_seen_at: string | null;
  is_online: boolean | null;
  last_message: string | null;
  last_message_at: string | null;
  unread_count: number | null;
  delivery_state: "sent" | "delivered" | "seen" | null;
};

function formatTime(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function rowToConversation(row: ConversationSummaryRow): Conversation {
  const participant: Profile = {
    id: row.participant_id,
    display_name: row.display_name,
    username: row.username,
    avatar_url: row.avatar_url,
    phone: row.phone,
    email: row.email,
    bio: row.bio,
    last_seen_at: row.last_seen_at,
    is_online: Boolean(row.is_online)
  };

  return {
    id: row.id,
    participant,
    last_message: row.last_message ?? "Say hello",
    last_message_at: formatTime(row.last_message_at),
    unread_count: row.unread_count ?? 0,
    delivery_state: row.delivery_state ?? "sent"
  };
}

export async function fetchConversations() {
  if (!hasSupabaseConfig) {
    return mockConversations;
  }

  const { data, error } = await supabase.rpc("get_my_conversations");
  if (error) {
    throw error;
  }

  return (data as ConversationSummaryRow[]).map(rowToConversation);
}

export async function createDirectConversation(contactProfileId: string) {
  if (!hasSupabaseConfig) {
    return contactProfileId;
  }

  const { data, error } = await supabase.rpc("create_direct_conversation", {
    contact_profile_id: contactProfileId
  });

  if (error) {
    throw error;
  }

  return data as string;
}

export async function markConversationRead(conversationId: string) {
  if (!hasSupabaseConfig) {
    return;
  }

  const { error } = await supabase.rpc("mark_conversation_read", {
    target_conversation_id: conversationId
  });

  if (error) {
    throw error;
  }
}
