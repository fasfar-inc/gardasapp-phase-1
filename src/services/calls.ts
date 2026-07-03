import { callLogs as mockCallLogs } from "@/data/mock";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";
import { CallLog, Profile } from "@/types";

type CallLogRow = {
  id: string;
  caller_id: string;
  receiver_id: string;
  type: "voice" | "video";
  direction: "incoming" | "outgoing" | "missed";
  started_at: string;
};

function formatCallTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export async function fetchCallLogs() {
  if (!hasSupabaseConfig) {
    return mockCallLogs;
  }

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    return [];
  }

  const { data: rows, error } = await supabase
    .from("call_logs")
    .select("id, caller_id, receiver_id, type, direction, started_at")
    .or(`caller_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order("started_at", { ascending: false })
    .limit(50);

  if (error) {
    throw error;
  }

  const contactIds = Array.from(new Set((rows as CallLogRow[]).map((row) => (row.caller_id === user.id ? row.receiver_id : row.caller_id))));
  if (!contactIds.length) {
    return [];
  }

  const { data: profiles, error: profilesError } = await supabase.from("profiles").select("*").in("id", contactIds);
  if (profilesError) {
    throw profilesError;
  }

  const profilesById = new Map((profiles as Profile[]).map((profile) => [profile.id, profile]));

  return (rows as CallLogRow[])
    .map((row): CallLog | null => {
      const contactId = row.caller_id === user.id ? row.receiver_id : row.caller_id;
      const contact = profilesById.get(contactId);
      if (!contact) {
        return null;
      }

      return {
        id: row.id,
        contact,
        type: row.type,
        direction: row.caller_id === user.id ? "outgoing" : row.direction === "missed" ? "missed" : "incoming",
        started_at: formatCallTime(row.started_at)
      };
    })
    .filter((log): log is CallLog => Boolean(log));
}

export async function createCallLog(receiverId: string, type: "voice" | "video") {
  if (!hasSupabaseConfig) {
    return null;
  }

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user || receiverId === user.id) {
    return null;
  }

  const { data, error } = await supabase
    .from("call_logs")
    .insert({
      caller_id: user.id,
      receiver_id: receiverId,
      type,
      direction: "outgoing"
    })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data?.id as string | null;
}
