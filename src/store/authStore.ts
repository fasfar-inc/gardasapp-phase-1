import { Session } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { me } from "@/data/mock";
import { storageKeys } from "@/lib/storage";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";
import { getProfile } from "@/services/profiles";
import { Profile } from "@/types";

type AuthState = {
  initializing: boolean;
  session: Session | null;
  demoAuthenticated: boolean;
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
  initialize: () => Promise<void>;
  completeAuth: (profile: Profile) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  initializing: true,
  session: null,
  demoAuthenticated: false,
  profile: me,
  setProfile: (profile) => {
    set({ profile });
    if (profile) {
      void AsyncStorage.setItem(storageKeys.profile, JSON.stringify(profile));
    }
  },
  initialize: async () => {
    const [storedProfile, demoAuthenticated] = await Promise.all([
      AsyncStorage.getItem(storageKeys.profile),
      AsyncStorage.getItem(storageKeys.demoAuthenticated)
    ]);
    const localProfile = storedProfile ? (JSON.parse(storedProfile) as Profile) : me;

    if (!hasSupabaseConfig) {
      set({
        initializing: false,
        session: null,
        demoAuthenticated: demoAuthenticated === "true",
        profile: localProfile
      });
      return;
    }

    const { data } = await supabase.auth.getSession();
    const remoteProfile = data.session ? await getProfile(data.session.user.id) : null;
    set({
      initializing: false,
      session: data.session,
      demoAuthenticated: false,
      profile: remoteProfile
    });
  },
  completeAuth: async (profile) => {
    const writes = [AsyncStorage.setItem(storageKeys.profile, JSON.stringify(profile))];
    let session: Session | null = null;
    if (hasSupabaseConfig) {
      const { data } = await supabase.auth.getSession();
      session = data.session;
      writes.push(AsyncStorage.removeItem(storageKeys.demoAuthenticated));
    } else {
      writes.push(AsyncStorage.setItem(storageKeys.demoAuthenticated, "true"));
    }
    await Promise.all(writes);
    set({ session, demoAuthenticated: !hasSupabaseConfig, profile });
  },
  signOut: async () => {
    if (hasSupabaseConfig) {
      await supabase.auth.signOut();
    }
    await Promise.all([
      AsyncStorage.removeItem(storageKeys.demoAuthenticated),
      AsyncStorage.removeItem(storageKeys.profile)
    ]);
    set({ session: null, demoAuthenticated: false, profile: hasSupabaseConfig ? null : me });
  }
}));
