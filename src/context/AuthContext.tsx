import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { dataService } from '../services/dataService';
import type { LanguageCode, Profile, UserRole } from '../types/database';

interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  isLiveBackend: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (input: {
    email: string;
    password: string;
    fullName: string;
    lga: string;
  }) => Promise<{ error: string | null; requiresVerification?: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  updateProfile: (
    updates: Pick<Profile, 'full_name' | 'lga' | 'community_role' | 'preferred_language' | 'avatar_url'>
  ) => Promise<{ error: string | null }>;
  enterDemoSession: (role: UserRole, fullName?: string, email?: string) => void;
  bookmarkedIds: Set<string>;
  toggleBookmark: (articleId: string) => Promise<{ saved: boolean; error: string | null }>;
  refreshBookmarks: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  const loadSupabaseProfile = useCallback(async (userId: string, email: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      return null;
    }
    if (data) {
      return data as Profile;
    }
    // Fallback profile if trigger hasn't fired yet; role is always enforced by PostgreSQL default/RLS
    const { data: inserted } = await supabase
      .from('profiles')
      .insert({ id: userId, email })
      .select('*')
      .maybeSingle();
    return (inserted as Profile | null) ?? null;
  }, []);

  const refreshBookmarks = useCallback(async () => {
    if (!profile) {
      setBookmarkedIds(new Set());
      return;
    }
    try {
      const items = await dataService.getBookmarks(profile.id);
      setBookmarkedIds(new Set(items.map((b) => b.article_id)));
    } catch {
      // Keep previous state on transient network error
    }
  }, [profile]);

  useEffect(() => {
    void refreshBookmarks();
  }, [refreshBookmarks]);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await client.auth.getSession();
        if (!active) return;
        if (session?.user) {
          const loaded = await loadSupabaseProfile(session.user.id, session.user.email ?? '');
          if (active) setProfile(loaded);
        } else {
          setProfile(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        void loadSupabaseProfile(session.user.id, session.user.email ?? '').then((loaded) => {
          if (active) setProfile(loaded);
        });
      } else {
        setProfile(null);
        setBookmarkedIds(new Set());
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadSupabaseProfile]);

  const enterDemoSession = useCallback(
    (role: UserRole, fullName?: string, email?: string) => {
      // Only permitted when Supabase backend is NOT configured (in-memory sandbox preview only)
      if (isSupabaseConfigured) return;
      const now = new Date().toISOString();
      setProfile({
        id: role === 'admin' ? 'demo-admin-local' : 'demo-user-local',
        email: email?.trim() || (role === 'admin' ? 'admin.preview@safezam.local' : 'reader.preview@safezam.local'),
        full_name: fullName?.trim() || (role === 'admin' ? 'Demo Administrator' : 'Amina Bello (Demo)'),
        lga: 'Gusau',
        community_role: role === 'admin' ? 'Public Health Editor' : 'Community Member',
        preferred_language: 'en',
        avatar_url: null,
        role,
        created_at: now,
        updated_at: now,
      });
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      const now = new Date().toISOString();
      setProfile({
        id: 'demo-user-local',
        email: email.trim(),
        full_name: email.split('@')[0]?.replace(/[._-]/g, ' ') || 'Community Member',
        lga: 'Gusau',
        community_role: 'Student / Reader',
        preferred_language: 'en',
        avatar_url: null,
        role: 'user',
        created_at: now,
        updated_at: now,
      });
      return { error: null };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { error: error.message };
    }
    return { error: null };
  }, []);

  const signUp = useCallback(
    async (input: { email: string; password: string; fullName: string; lga: string }) => {
      if (!supabase) {
        const now = new Date().toISOString();
        setProfile({
          id: 'demo-user-local',
          email: input.email.trim(),
          full_name: input.fullName.trim(),
          lga: input.lga || 'Gusau',
          community_role: 'Community Member',
          preferred_language: 'en',
          avatar_url: null,
          role: 'user',
          created_at: now,
          updated_at: now,
        });
        return { error: null, requiresVerification: false };
      }

      const redirectBase =
        (import.meta.env.VITE_APP_URL as string | undefined)?.trim() || window.location.origin;

      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
          emailRedirectTo: `${redirectBase}/profile`,
          data: {
            full_name: input.fullName.trim(),
            lga: input.lga || null,
          },
        },
      });
      if (error) return { error: error.message };
      const requiresVerification = !data.session;
      return { error: null, requiresVerification };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setProfile(null);
    setBookmarkedIds(new Set());
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      return { error: null };
    }
    const redirectBase =
      (import.meta.env.VITE_APP_URL as string | undefined)?.trim() || window.location.origin;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${redirectBase}/auth/reset-password`,
    });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!supabase) {
      return { error: null };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    return { error: null };
  }, []);

  const updateProfile = useCallback(
    async (
      updates: Pick<
        Profile,
        'full_name' | 'lga' | 'community_role' | 'preferred_language' | 'avatar_url'
      >
    ) => {
      if (!profile) return { error: 'You must be signed in to update your profile.' };
      if (!supabase) {
        setProfile({
          ...profile,
          full_name: updates.full_name?.trim() || null,
          lga: updates.lga || null,
          community_role: updates.community_role?.trim() || null,
          preferred_language: updates.preferred_language as LanguageCode,
          avatar_url: updates.avatar_url || null,
          updated_at: new Date().toISOString(),
        });
        return { error: null };
      }
      try {
        const updated = await dataService.updateProfile(profile.id, updates);
        if (updated) setProfile(updated);
        return { error: null };
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'Unable to update profile.' };
      }
    },
    [profile]
  );

  const toggleBookmark = useCallback(
    async (articleId: string) => {
      if (!profile) {
        return { saved: false, error: 'Please sign in to save articles to your profile.' };
      }
      try {
        const saved = await dataService.toggleBookmark(profile.id, articleId);
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          if (saved) next.add(articleId);
          else next.delete(articleId);
          return next;
        });
        return { saved, error: null };
      } catch (err) {
        return {
          saved: bookmarkedIds.has(articleId),
          error: err instanceof Error ? err.message : 'Could not update bookmark.',
        };
      }
    },
    [profile, bookmarkedIds]
  );

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        isLiveBackend: isSupabaseConfigured,
        isAdmin: profile?.role === 'admin',
        signIn,
        signUp,
        signOut,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        enterDemoSession,
        bookmarkedIds,
        toggleBookmark,
        refreshBookmarks,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
