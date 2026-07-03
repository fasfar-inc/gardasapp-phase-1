import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { conversations as mockConversations, starterMessages } from "@/data/mock";
import { hasSupabaseConfig } from "@/lib/supabase";
import { storageKeys } from "@/lib/storage";
import { fetchConversations, markConversationRead } from "@/services/conversations";
import { fetchMessages } from "@/services/messages";
import { Conversation, Message } from "@/types";

const initialMessages: Record<string, Message[]> = hasSupabaseConfig ? {} : { mert: starterMessages };

type ChatState = {
  conversations: Conversation[];
  messagesByConversation: Record<string, Message[]>;
  addMessage: (conversationId: string, message: Message) => void;
  loadConversations: () => Promise<void>;
  loadMessages: (conversationId: string) => Promise<void>;
  markSeen: (conversationId: string) => void;
};

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      conversations: hasSupabaseConfig ? [] : mockConversations,
      messagesByConversation: initialMessages,
      loadConversations: async () => {
        const conversations = await fetchConversations();
        set({ conversations });
      },
      loadMessages: async (conversationId) => {
        const messages = await fetchMessages(conversationId);
        set((state) => ({
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: messages
          }
        }));
      },
      addMessage: (conversationId, message) =>
        set((state) => {
          const currentMessages = state.messagesByConversation[conversationId] ?? [];
          if (currentMessages.some((current) => current.id === message.id)) {
            return state;
          }

          return {
            messagesByConversation: {
              ...state.messagesByConversation,
              [conversationId]: [...currentMessages, message]
            },
            conversations: state.conversations.map((conversation) =>
              conversation.id === conversationId
                ? {
                    ...conversation,
                    last_message: message.body ?? (message.media_type === "voice" ? "Voice message" : "Attachment"),
                    last_message_at: message.created_at,
                    delivery_state: message.delivery_state
                  }
                : conversation
            )
          };
        }),
      markSeen: (conversationId) => {
        void markConversationRead(conversationId);
        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId ? { ...conversation, unread_count: 0 } : conversation
          )
        }));
      }
    }),
    {
      name: storageKeys.chatState,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        messagesByConversation: state.messagesByConversation
      })
    }
  )
);
