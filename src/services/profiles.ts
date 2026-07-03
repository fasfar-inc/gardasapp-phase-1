import { uriToArrayBuffer } from "@/lib/files";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";
import { Profile } from "@/types";

export async function getProfile(userId: string) {
  if (!hasSupabaseConfig) {
    return null;
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) {
    throw error;
  }
  return data as Profile | null;
}

export async function searchProfiles(query: string) {
  if (!hasSupabaseConfig) {
    return [];
  }

  const normalized = query.trim();
  const request = supabase
    .from("profiles")
    .select("*")
    .order("display_name", { ascending: true })
    .limit(30);

  const { data, error } = normalized
    ? await request.or(`display_name.ilike.%${normalized}%,username.ilike.%${normalized}%`)
    : await request;

  if (error) {
    throw error;
  }

  return data as Profile[];
}

export async function upsertProfile(profile: Partial<Profile> & { id: string }) {
  if (!hasSupabaseConfig) {
    return profile as Profile;
  }

  const { data, error } = await supabase.from("profiles").upsert(profile).select("*").single();
  if (error) {
    throw error;
  }
  return data as Profile;
}

export async function uploadAvatar(userId: string, uri: string) {
  if (!hasSupabaseConfig) {
    return uri;
  }

  const filePath = `${userId}/avatar-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from("avatars")
    .upload(filePath, await uriToArrayBuffer(uri), { contentType: "image/jpeg", upsert: true });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return data.publicUrl;
}
