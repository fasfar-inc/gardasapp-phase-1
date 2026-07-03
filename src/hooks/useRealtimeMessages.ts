import { useEffect } from "react";
import { subscribeToMessages } from "@/services/messages";
import { useChatStore } from "@/store/chatStore";

export function useRealtimeMessages(conversationId: string) {
  const addMessage = useChatStore((state) => state.addMessage);

  useEffect(() => {
    const channel = subscribeToMessages(conversationId, (message) => addMessage(conversationId, message));
    return () => {
      channel?.unsubscribe();
    };
  }, [addMessage, conversationId]);
}

