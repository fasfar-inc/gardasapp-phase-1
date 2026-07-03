export type AuthChannel = "phone" | "email";

export type Profile = {
  id: string;
  display_name: string;
  username: string | null;
  avatar_url: string | null;
  phone: string | null;
  email: string | null;
  bio: string | null;
  last_seen_at: string | null;
  is_online?: boolean;
};

export type Conversation = {
  id: string;
  participant: Profile;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  delivery_state?: "sent" | "delivered" | "seen";
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  media_url: string | null;
  media_type: "text" | "image" | "voice" | null;
  delivery_state: "sent" | "delivered" | "seen";
  created_at: string;
};

export type Contact = Profile & {
  contact_id?: string;
};

export type CallLog = {
  id: string;
  contact: Profile;
  type: "voice" | "video";
  direction: "incoming" | "outgoing" | "missed";
  started_at: string;
};

export type Country = {
  name: string;
  code: string;
  dialCode: string;
  flag: string;
};

