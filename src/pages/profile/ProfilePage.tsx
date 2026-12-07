import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, LogOut, Shield, Upload, User } from 'lucide-react';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { Button } from '../../components/common/Button';
import { DemoNotice } from '../../components/common/DemoNotice';
import { EmptyState, LoadingState } from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { ZAMFARA_LGA_NAMES } from '../../data/zamfaraLgas';
import { STORAGE_BUCKETS } from '../../lib/supabase';
import { dataService } from '../../services/dataService';
import type { Bookmark as BookmarkRecord, LanguageCode } from '../../types/database';
import { formatDate } from '../../utils/format';
import { safeHttpUrl } from '../../utils/validation';

type ProfileTab = 'saved' | 'edit' | 'settings';

export function ProfilePage() {
  const { profile, loading, isAdmin, isLiveBackend, updateProfile, signOut, bookmarkedIds } =
    useAuth();
  const { setLanguage } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ProfileTab>('saved');
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);

  // Edit profile form
  const [fullName, setFullName] = useState('');
  const [lga, setLga] = useState('');
  const [communityRole, setCommunityRole] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>('en');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? '');
      setLga(profile.lga ?? '');
      setCommunityRole(profile.community_role ?? '');
      setPreferredLanguage(profile.preferred_language);
      setAvatarUrl(profile.avatar_url);
    }
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    const loadBookmarks = async () => {
      setLoadingBookmarks(true);
      try {
        const list = await dataService.getBookmarks(profile.id);
        setBookmarks(list);
      } catch {
        setBookmarks([]);
      } finally {
        setLoadingBookmarks(false);
      }
    };
    void loadBookmarks();
  }, [profile, bookmarkedIds]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await updateProfile({
        full_name: fullName,
        lga: lga || null,
        community_role: communityRole || null,
        preferred_language: preferredLanguage,
        avatar_url: avatarUrl,
      });
      if (res.error) {
        showToast('error', 'Update failed', res.error);
        return;
      }
      setLanguage(preferredLanguage);
      showToast('success', 'Profile saved', 'Your account details were updated.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setUploadingAvatar(true);
    try {
      const publicUrl = await dataService.uploadImage(STORAGE_BUCKETS.avatars, profile.id, file);
      setAvatarUrl(publicUrl);
      await updateProfile({
        full_name: fullName,
        lga: lga || null,
        community_role: communityRole || null,
        preferred_language: preferredLanguage,
        avatar_url: publicUrl,
      });
      showToast('success', 'Photo uploaded', 'Your profile photo was saved to Supabase Storage.');
    } catch (err) {
      showToast('error', 'Upload unavailable', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleLogout = async () => {
    await signOut();
    showToast('info', 'Signed out', 'You have been signed out of SafeZam.');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <LoadingState message="Checking your session..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#F0FDF4] text-[#166534] flex items-center justify-center mx-auto mb-5">
          <User className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold text-slate-900">Sign in to view your profile</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Save articles to read offline-ready later, personalize your Zamfara Local Government Area,
          and manage language preferences.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/auth/login"
            state={{ from: '/profile' }}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D]"
          >
            Sign in
          </Link>
          <Link
            to="/auth/signup"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  const validAvatar = safeHttpUrl(avatarUrl);
  const initials = (profile.full_name || profile.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {!isLiveBackend && (
        <DemoNotice
          className="mb-8"
          title="Temporary preview profile"
          body="Profile changes and saved articles are stored in memory for this session until Supabase environment variables are configured."
        />
      )}

      {/* Profile Summary Header */}
      <div className="pb-8 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {validAvatar ? (
            <img
              src={validAvatar}
              alt={profile.full_name || 'User avatar'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] flex items-center justify-center text-lg font-semibold shrink-0">
              {initials || 'SZ'}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold text-slate-900 truncate">
              {profile.full_name || 'Community Member'}
            </h1>
            <p className="text-sm text-slate-600 truncate">{profile.email}</p>
            <p className="mt-1 text-xs text-slate-500">
              {profile.lga ? `${profile.lga} LGA` : 'Zamfara State'} ·{' '}
              {profile.community_role || 'Reader'} · Role:{' '}
              <span className="font-medium text-slate-700 capitalize">{profile.role}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] text-xs font-semibold hover:bg-[#DCFCE7] whitespace-nowrap"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              Admin Console
            </Link>
          )}
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="mt-6 inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
        role="tablist"
        aria-label="Profile sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'saved'}
          onClick={() => setTab('saved')}
          className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
            tab === 'saved' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Saved articles ({bookmarks.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'edit'}
          onClick={() => setTab('edit')}
          className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
            tab === 'edit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Edit profile
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'settings'}
          onClick={() => setTab('settings')}
          className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
            tab === 'settings'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Account settings
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === 'saved' && (
          <div>
            {loadingBookmarks ? (
              <LoadingState message="Loading saved articles..." />
            ) : bookmarks.length === 0 ? (
              <EmptyState
                title="No saved articles yet"
                description="Use the Save button on any educational guide in Learn & Education to keep it here for quick reading."
                actionLabel="Explore articles"
                onAction={() => navigate('/learn')}
              />
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-6">
                {bookmarks.map(
                  (bm) => bm.article && <ArticleCard key={bm.id} article={bm.article} variant="compact" />
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'edit' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
          >
            <div>
              <p className="text-sm font-medium text-slate-800 mb-2">Profile photo</p>
              <label className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{uploadingAvatar ? 'Uploading...' : 'Upload JPEG, PNG, or WebP'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-slate-500 mt-1.5">
                Max 5 MB · Stored in the Supabase <code>avatars</code> bucket when connected.
              </p>
            </div>

            <div>
              <label htmlFor="prof-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-lga" className="block text-sm font-medium text-slate-800 mb-1.5">
                Local Government Area
              </label>
              <select
                id="prof-lga"
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#166534] focus:outline-none"
              >
                <option value="">Not specified</option>
                {ZAMFARA_LGA_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-role" className="block text-sm font-medium text-slate-800 mb-1.5">
                Community role
              </label>
              <select
                id="prof-role"
                value={communityRole}
                onChange={(e) => setCommunityRole(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#166534] focus:outline-none"
              >
                <option value="">Select role (optional)</option>
                <option value="Student">Student</option>
                <option value="Young Adult">Young Adult</option>
                <option value="Parent / Guardian">Parent / Guardian</option>
                <option value="Educator / Counselor">Educator / Counselor</option>
                <option value="Healthcare Worker">Healthcare Worker</option>
                <option value="Community Leader">Community Leader</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-lang" className="block text-sm font-medium text-slate-800 mb-1.5">
                Preferred interface language
              </label>
              <select
                id="prof-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-[#166534] focus:outline-none"
              >
                <option value="en">English</option>
                <option value="ha">Hausa</option>
              </select>
            </div>

            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </form>
        )}

        {tab === 'settings' && (
          <div className="max-w-xl rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
            <div className="p-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Password &amp; security</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Update your password using Supabase Auth recovery or password update.
                </p>
              </div>
              <Link
                to="/auth/reset-password"
                className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50 inline-flex items-center whitespace-nowrap shrink-0"
              >
                Change password
              </Link>
            </div>

            <div className="p-6">
              <h2 className="text-sm font-semibold text-slate-900">Account permissions</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Current access level: <strong className="capitalize text-slate-800">{profile.role}</strong>.
                Joined {formatDate(profile.created_at)}. For security, accounts cannot
                self-assign administrator privileges; roles are protected by PostgreSQL Row Level
                Security and database triggers.
              </p>
            </div>

            <div className="p-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Saved reading list</h2>
                <p className="text-xs text-slate-600 mt-1 inline-flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
                  <span className="tabular-nums">{bookmarks.length} bookmarked articles</span>
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Sign out
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
