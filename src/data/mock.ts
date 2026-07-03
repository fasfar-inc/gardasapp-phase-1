import { CallLog, Conversation, Message, Profile } from "@/types";

export const me: Profile = {
  id: "me",
  display_name: "Ali Gardas",
  username: "@aligardas",
  avatar_url: null,
  phone: "+90 532 123 45 67",
  email: "ali@gardas.app",
  bio: "At the gym",
  last_seen_at: "Today at 11:30",
  is_online: true
};

export const people: Profile[] = [
  {
    id: "mert",
    display_name: "Mert Demir",
    username: "@mert",
    avatar_url: null,
    phone: "+90 532 222 18 30",
    email: "mert@gardas.app",
    bio: "Always moving.",
    last_seen_at: "Online",
    is_online: true
  },
  {
    id: "seda",
    display_name: "Seda Nur",
    username: "@seda",
    avatar_url: null,
    phone: "+90 532 234 20 40",
    email: "seda@gardas.app",
    bio: "Coffee first.",
    last_seen_at: "Last seen recently",
    is_online: true
  },
  {
    id: "can",
    display_name: "Can Demir",
    username: "@can",
    avatar_url: null,
    phone: "+90 533 010 22 14",
    email: "can@gardas.app",
    bio: "Great! Thanks",
    last_seen_at: "Online",
    is_online: true
  },
  {
    id: "zeynep",
    display_name: "Zeynep Kaya",
    username: "@zeynep",
    avatar_url: null,
    phone: "+90 534 444 18 18",
    email: "zeynep@gardas.app",
    bio: "Voice messages only today.",
    last_seen_at: "Yesterday",
    is_online: false
  },
  {
    id: "ahmet",
    display_name: "Ahmet Yildiz",
    username: "@ahmet",
    avatar_url: null,
    phone: "+90 535 200 30 40",
    email: "ahmet@gardas.app",
    bio: "Photo",
    last_seen_at: "Mon",
    is_online: true
  },
  {
    id: "emre",
    display_name: "Emre Sahin",
    username: "@emre",
    avatar_url: null,
    phone: "+90 536 122 14 10",
    email: "emre@gardas.app",
    bio: "See you soon?",
    last_seen_at: "Last seen recently",
    is_online: true
  }
];

export const conversations: Conversation[] = [
  {
    id: "mert",
    participant: people[0],
    last_message: "Hey! How are you?",
    last_message_at: "11:30",
    unread_count: 2,
    delivery_state: "seen"
  },
  {
    id: "seda",
    participant: people[1],
    last_message: "See you tomorrow!",
    last_message_at: "10:45",
    unread_count: 1,
    delivery_state: "delivered"
  },
  {
    id: "can",
    participant: people[2],
    last_message: "Great! Thanks",
    last_message_at: "09:15",
    unread_count: 0,
    delivery_state: "seen"
  },
  {
    id: "zeynep",
    participant: people[3],
    last_message: "Voice message",
    last_message_at: "Yesterday",
    unread_count: 0,
    delivery_state: "sent"
  },
  {
    id: "best-friends",
    participant: {
      ...people[4],
      id: "best-friends",
      display_name: "Best Friends",
      bio: "Group chat"
    },
    last_message: "Ayse: Where are we?",
    last_message_at: "Yesterday",
    unread_count: 0,
    delivery_state: "delivered"
  },
  {
    id: "ahmet",
    participant: people[4],
    last_message: "Photo",
    last_message_at: "Mon",
    unread_count: 0,
    delivery_state: "seen"
  }
];

export const starterMessages: Message[] = [
  {
    id: "1",
    conversation_id: "mert",
    sender_id: "mert",
    body: "Hey Ali!",
    media_url: null,
    media_type: "text",
    delivery_state: "seen",
    created_at: "11:28"
  },
  {
    id: "2",
    conversation_id: "mert",
    sender_id: "me",
    body: "Hey Mert! How are you?",
    media_url: null,
    media_type: "text",
    delivery_state: "seen",
    created_at: "11:29"
  },
  {
    id: "3",
    conversation_id: "mert",
    sender_id: "mert",
    body: "I'm good, thanks! How about you?",
    media_url: null,
    media_type: "text",
    delivery_state: "delivered",
    created_at: "11:29"
  },
  {
    id: "4",
    conversation_id: "mert",
    sender_id: "me",
    body: "I'm great! Let's catch up tomorrow.",
    media_url: null,
    media_type: "text",
    delivery_state: "seen",
    created_at: "11:30"
  },
  {
    id: "5",
    conversation_id: "mert",
    sender_id: "mert",
    body: "Sounds good! See you soon.",
    media_url: null,
    media_type: "text",
    delivery_state: "delivered",
    created_at: "11:31"
  },
  {
    id: "6",
    conversation_id: "mert",
    sender_id: "mert",
    body: null,
    media_url: null,
    media_type: "voice",
    delivery_state: "delivered",
    created_at: "11:32"
  }
];

export const callLogs: CallLog[] = [
  { id: "call-1", contact: people[0], type: "voice", direction: "outgoing", started_at: "Today, 11:42" },
  { id: "call-2", contact: people[1], type: "video", direction: "missed", started_at: "Today, 09:14" },
  { id: "call-3", contact: people[2], type: "voice", direction: "incoming", started_at: "Yesterday, 18:02" },
  { id: "call-4", contact: people[4], type: "video", direction: "outgoing", started_at: "Mon, 21:20" }
];
