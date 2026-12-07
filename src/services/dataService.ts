import {
  DEMO_ARTICLES,
  DEMO_AWARENESS_PROGRAMS,
  DEMO_CATEGORIES,
  DEMO_FEEDBACK,
  DEMO_HEALTH_FACILITIES,
  DEMO_PREVENTION_TIPS,
  DEMO_RISKS,
  DEMO_SUPPORT_SERVICES,
} from '../data/demoData';
import { isSupabaseConfigured, STORAGE_BUCKETS, supabase } from '../lib/supabase';
import type {
  Article,
  AwarenessProgram,
  Bookmark,
  Category,
  DrugRisk,
  FeedbackCategory,
  FeedbackItem,
  FeedbackStatus,
  HealthFacility,
  PreventionTip,
  Profile,
  SupportService,
} from '../types/database';
import { sanitizeSearchQuery, slugify, validateImageFile } from '../utils/validation';

/**
 * In-memory demonstration store used strictly when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
 * are not yet configured. Keeps all CRUD interactions working cleanly in preview without
 * persisting fake tokens or fabricating backend credentials.
 */
const demoStore = {
  categories: [...DEMO_CATEGORIES],
  articles: [...DEMO_ARTICLES],
  risks: [...DEMO_RISKS],
  tips: [...DEMO_PREVENTION_TIPS],
  supportServices: [...DEMO_SUPPORT_SERVICES],
  facilities: [...DEMO_HEALTH_FACILITIES],
  programs: [...DEMO_AWARENESS_PROGRAMS],
  feedback: [...DEMO_FEEDBACK],
  bookmarks: new Map<string, Bookmark[]>(),
};

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function enrichArticle(article: Article, categories: Category[]): Article {
  if (article.category) return article;
  const matched = categories.find((c) => c.id === article.category_id) ?? null;
  return { ...article, category: matched };
}

export const dataService = {
  isLive(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  // ── Categories ──────────────────────────────────────────────
  async getCategories(): Promise<Category[]> {
    if (!supabase) {
      return [...demoStore.categories].sort((a, b) => a.name.localeCompare(b.name));
    }
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as Category[];
  },

  // ── Articles ────────────────────────────────────────────────
  async getArticles(options?: {
    includeUnpublished?: boolean;
    categorySlug?: string;
    search?: string;
    featuredOnly?: boolean;
  }): Promise<Article[]> {
    const cleanSearch = options?.search ? sanitizeSearchQuery(options.search) : '';

    if (!supabase) {
      let list = demoStore.articles.map((a) => enrichArticle(a, demoStore.categories));
      if (!options?.includeUnpublished) {
        list = list.filter((a) => a.status === 'published');
      }
      if (options?.featuredOnly) {
        list = list.filter((a) => a.is_featured);
      }
      if (options?.categorySlug && options.categorySlug !== 'all') {
        list = list.filter((a) => a.category?.slug === options.categorySlug);
      }
      if (cleanSearch) {
        const q = cleanSearch.toLowerCase();
        list = list.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.summary.toLowerCase().includes(q) ||
            a.content.toLowerCase().includes(q)
        );
      }
      return list.sort((a, b) => (b.published_at ?? b.created_at).localeCompare(a.published_at ?? a.created_at));
    }

    let query = supabase
      .from('articles')
      .select('*, category:categories(*)')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (!options?.includeUnpublished) {
      query = query.eq('status', 'published');
    }
    if (options?.featuredOnly) {
      query = query.eq('is_featured', true);
    }
    if (cleanSearch) {
      query = query.or(`title.ilike.%${cleanSearch}%,summary.ilike.%${cleanSearch}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    let results = (data ?? []) as Article[];
    if (options?.categorySlug && options.categorySlug !== 'all') {
      results = results.filter((a) => a.category?.slug === options.categorySlug);
    }
    return results;
  },

  async getArticleBySlug(slug: string): Promise<Article | null> {
    if (!supabase) {
      const found = demoStore.articles.find((a) => a.slug === slug);
      return found ? enrichArticle(found, demoStore.categories) : null;
    }
    const { data, error } = await supabase
      .from('articles')
      .select('*, category:categories(*)')
      .eq('slug', slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Article | null) ?? null;
  },

  async saveArticle(
    payload: Omit<Article, 'id' | 'created_at' | 'updated_at' | 'category'> & { id?: string }
  ): Promise<Article> {
    const now = new Date().toISOString();
    const finalSlug = payload.slug.trim() ? slugify(payload.slug) : slugify(payload.title);
    const publishedAt =
      payload.status === 'published' ? payload.published_at ?? now : payload.published_at;

    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.articles.findIndex((a) => a.id === payload.id);
        if (idx === -1) throw new Error('Article not found.');
        const updated: Article = {
          ...demoStore.articles[idx],
          ...payload,
          id: payload.id,
          slug: finalSlug,
          published_at: publishedAt,
          updated_at: now,
        };
        demoStore.articles[idx] = updated;
        return enrichArticle(updated, demoStore.categories);
      }
      const created: Article = {
        ...payload,
        id: makeId('art'),
        slug: finalSlug,
        published_at: publishedAt,
        created_at: now,
        updated_at: now,
      };
      demoStore.articles = [created, ...demoStore.articles];
      return enrichArticle(created, demoStore.categories);
    }

    const row = {
      category_id: payload.category_id || null,
      title: payload.title.trim(),
      slug: finalSlug,
      summary: payload.summary.trim(),
      content: payload.content.trim(),
      cover_image_url: payload.cover_image_url || null,
      author_name: payload.author_name.trim() || 'SafeZam Editorial Team',
      reading_time_minutes: Math.max(1, Number(payload.reading_time_minutes) || 4),
      language: payload.language,
      is_featured: payload.is_featured,
      is_demo: payload.is_demo,
      status: payload.status,
      published_at: publishedAt,
      created_by: payload.created_by,
    };

    if (payload.id) {
      const { data, error } = await supabase
        .from('articles')
        .update(row)
        .eq('id', payload.id)
        .select('*, category:categories(*)')
        .single();
      if (error) throw new Error(error.message);
      return data as Article;
    }

    const { data, error } = await supabase
      .from('articles')
      .insert(row)
      .select('*, category:categories(*)')
      .single();
    if (error) throw new Error(error.message);
    return data as Article;
  },

  async deleteArticle(id: string): Promise<void> {
    if (!supabase) {
      demoStore.articles = demoStore.articles.filter((a) => a.id !== id);
      return;
    }
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Drug Risks ──────────────────────────────────────────────
  async getDrugRisks(includeUnpublished = false): Promise<DrugRisk[]> {
    if (!supabase) {
      return demoStore.risks
        .filter((r) => includeUnpublished || r.is_published)
        .sort((a, b) => a.display_order - b.display_order);
    }
    let query = supabase
      .from('drug_risks')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as DrugRisk[];
  },

  async saveDrugRisk(
    payload: Omit<DrugRisk, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<DrugRisk> {
    const now = new Date().toISOString();
    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.risks.findIndex((r) => r.id === payload.id);
        if (idx === -1) throw new Error('Risk record not found.');
        demoStore.risks[idx] = { ...demoStore.risks[idx], ...payload, id: payload.id, updated_at: now };
        return demoStore.risks[idx];
      }
      const created: DrugRisk = { ...payload, id: makeId('risk'), created_at: now, updated_at: now };
      demoStore.risks = [...demoStore.risks, created];
      return created;
    }
    const { id, ...fields } = payload;
    if (id) {
      const { data, error } = await supabase.from('drug_risks').update(fields).eq('id', id).select('*').single();
      if (error) throw new Error(error.message);
      return data as DrugRisk;
    }
    const { data, error } = await supabase.from('drug_risks').insert(fields).select('*').single();
    if (error) throw new Error(error.message);
    return data as DrugRisk;
  },

  async deleteDrugRisk(id: string): Promise<void> {
    if (!supabase) {
      demoStore.risks = demoStore.risks.filter((r) => r.id !== id);
      return;
    }
    const { error } = await supabase.from('drug_risks').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Prevention Tips ─────────────────────────────────────────
  async getPreventionTips(includeUnpublished = false): Promise<PreventionTip[]> {
    if (!supabase) {
      return demoStore.tips
        .filter((t) => includeUnpublished || t.is_published)
        .sort((a, b) => a.display_order - b.display_order);
    }
    let query = supabase
      .from('prevention_tips')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as PreventionTip[];
  },

  async savePreventionTip(
    payload: Omit<PreventionTip, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<PreventionTip> {
    const now = new Date().toISOString();
    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.tips.findIndex((t) => t.id === payload.id);
        if (idx === -1) throw new Error('Tip not found.');
        demoStore.tips[idx] = { ...demoStore.tips[idx], ...payload, id: payload.id, updated_at: now };
        return demoStore.tips[idx];
      }
      const created: PreventionTip = { ...payload, id: makeId('tip'), created_at: now, updated_at: now };
      demoStore.tips = [...demoStore.tips, created];
      return created;
    }
    const { id, ...fields } = payload;
    if (id) {
      const { data, error } = await supabase
        .from('prevention_tips')
        .update(fields)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return data as PreventionTip;
    }
    const { data, error } = await supabase.from('prevention_tips').insert(fields).select('*').single();
    if (error) throw new Error(error.message);
    return data as PreventionTip;
  },

  async deletePreventionTip(id: string): Promise<void> {
    if (!supabase) {
      demoStore.tips = demoStore.tips.filter((t) => t.id !== id);
      return;
    }
    const { error } = await supabase.from('prevention_tips').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Support Services ────────────────────────────────────────
  async getSupportServices(includeUnpublished = false): Promise<SupportService[]> {
    if (!supabase) {
      return demoStore.supportServices.filter((s) => includeUnpublished || s.is_published);
    }
    let query = supabase
      .from('support_services')
      .select('*')
      .order('is_verified', { ascending: false })
      .order('name', { ascending: true });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as SupportService[];
  },

  async saveSupportService(
    payload: Omit<SupportService, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<SupportService> {
    const now = new Date().toISOString();
    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.supportServices.findIndex((s) => s.id === payload.id);
        if (idx === -1) throw new Error('Support service not found.');
        demoStore.supportServices[idx] = {
          ...demoStore.supportServices[idx],
          ...payload,
          id: payload.id,
          updated_at: now,
        };
        return demoStore.supportServices[idx];
      }
      const created: SupportService = { ...payload, id: makeId('sup'), created_at: now, updated_at: now };
      demoStore.supportServices = [created, ...demoStore.supportServices];
      return created;
    }
    const { id, ...fields } = payload;
    if (id) {
      const { data, error } = await supabase
        .from('support_services')
        .update(fields)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return data as SupportService;
    }
    const { data, error } = await supabase.from('support_services').insert(fields).select('*').single();
    if (error) throw new Error(error.message);
    return data as SupportService;
  },

  async deleteSupportService(id: string): Promise<void> {
    if (!supabase) {
      demoStore.supportServices = demoStore.supportServices.filter((s) => s.id !== id);
      return;
    }
    const { error } = await supabase.from('support_services').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Health Facilities ───────────────────────────────────────
  async getHealthFacilities(includeUnpublished = false): Promise<HealthFacility[]> {
    if (!supabase) {
      return demoStore.facilities.filter((f) => includeUnpublished || f.is_published);
    }
    let query = supabase
      .from('health_facilities')
      .select('*')
      .order('is_verified', { ascending: false })
      .order('lga', { ascending: true })
      .order('name', { ascending: true });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as HealthFacility[];
  },

  async saveHealthFacility(
    payload: Omit<HealthFacility, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<HealthFacility> {
    const now = new Date().toISOString();
    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.facilities.findIndex((f) => f.id === payload.id);
        if (idx === -1) throw new Error('Facility not found.');
        demoStore.facilities[idx] = {
          ...demoStore.facilities[idx],
          ...payload,
          id: payload.id,
          updated_at: now,
        };
        return demoStore.facilities[idx];
      }
      const created: HealthFacility = { ...payload, id: makeId('fac'), created_at: now, updated_at: now };
      demoStore.facilities = [created, ...demoStore.facilities];
      return created;
    }
    const { id, ...fields } = payload;
    if (id) {
      const { data, error } = await supabase
        .from('health_facilities')
        .update(fields)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return data as HealthFacility;
    }
    const { data, error } = await supabase.from('health_facilities').insert(fields).select('*').single();
    if (error) throw new Error(error.message);
    return data as HealthFacility;
  },

  async deleteHealthFacility(id: string): Promise<void> {
    if (!supabase) {
      demoStore.facilities = demoStore.facilities.filter((f) => f.id !== id);
      return;
    }
    const { error } = await supabase.from('health_facilities').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Awareness Programs ──────────────────────────────────────
  async getAwarenessPrograms(includeUnpublished = false): Promise<AwarenessProgram[]> {
    if (!supabase) {
      return demoStore.programs.filter((p) => includeUnpublished || p.is_published);
    }
    let query = supabase
      .from('awareness_programs')
      .select('*')
      .order('created_at', { ascending: false });
    if (!includeUnpublished) query = query.eq('is_published', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as AwarenessProgram[];
  },

  async saveAwarenessProgram(
    payload: Omit<AwarenessProgram, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<AwarenessProgram> {
    const now = new Date().toISOString();
    if (!supabase) {
      if (payload.id) {
        const idx = demoStore.programs.findIndex((p) => p.id === payload.id);
        if (idx === -1) throw new Error('Programme not found.');
        demoStore.programs[idx] = {
          ...demoStore.programs[idx],
          ...payload,
          id: payload.id,
          updated_at: now,
        };
        return demoStore.programs[idx];
      }
      const created: AwarenessProgram = { ...payload, id: makeId('prog'), created_at: now, updated_at: now };
      demoStore.programs = [created, ...demoStore.programs];
      return created;
    }
    const { id, ...fields } = payload;
    if (id) {
      const { data, error } = await supabase
        .from('awareness_programs')
        .update(fields)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return data as AwarenessProgram;
    }
    const { data, error } = await supabase.from('awareness_programs').insert(fields).select('*').single();
    if (error) throw new Error(error.message);
    return data as AwarenessProgram;
  },

  async deleteAwarenessProgram(id: string): Promise<void> {
    if (!supabase) {
      demoStore.programs = demoStore.programs.filter((p) => p.id !== id);
      return;
    }
    const { error } = await supabase.from('awareness_programs').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Bookmarks ───────────────────────────────────────────────
  async getBookmarks(userId: string): Promise<Bookmark[]> {
    if (!supabase) {
      const list = demoStore.bookmarks.get(userId) ?? [];
      const enriched: Bookmark[] = [];
      for (const b of list) {
        const found = demoStore.articles.find((a) => a.id === b.article_id);
        if (found) {
          enriched.push({ ...b, article: enrichArticle(found, demoStore.categories) });
        }
      }
      return enriched;
    }
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*, article:articles(*, category:categories(*))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Bookmark[];
  },

  async toggleBookmark(userId: string, articleId: string): Promise<boolean> {
    if (!supabase) {
      const existing = demoStore.bookmarks.get(userId) ?? [];
      const idx = existing.findIndex((b) => b.article_id === articleId);
      if (idx >= 0) {
        demoStore.bookmarks.set(
          userId,
          existing.filter((b) => b.article_id !== articleId)
        );
        return false;
      }
      const next: Bookmark = {
        id: makeId('bm'),
        user_id: userId,
        article_id: articleId,
        created_at: new Date().toISOString(),
      };
      demoStore.bookmarks.set(userId, [next, ...existing]);
      return true;
    }

    const { data: existing, error: fetchError } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('user_id', userId)
      .eq('article_id', articleId)
      .maybeSingle();
    if (fetchError) throw new Error(fetchError.message);

    if (existing?.id) {
      const { error } = await supabase.from('bookmarks').delete().eq('id', existing.id);
      if (error) throw new Error(error.message);
      return false;
    }

    const { error } = await supabase
      .from('bookmarks')
      .insert({ user_id: userId, article_id: articleId });
    if (error) throw new Error(error.message);
    return true;
  },

  // ── Feedback ────────────────────────────────────────────────
  async submitFeedback(payload: {
    user_id: string | null;
    sender_name: string | null;
    sender_email: string | null;
    category: FeedbackCategory;
    subject: string;
    message: string;
  }): Promise<void> {
    const now = new Date().toISOString();
    if (!supabase) {
      demoStore.feedback = [
        {
          id: makeId('fb'),
          ...payload,
          status: 'new',
          admin_notes: null,
          created_at: now,
          updated_at: now,
        },
        ...demoStore.feedback,
      ];
      return;
    }
    const { error } = await supabase.from('feedback').insert({
      user_id: payload.user_id,
      sender_name: payload.sender_name?.trim() || null,
      sender_email: payload.sender_email?.trim() || null,
      category: payload.category,
      subject: payload.subject.trim(),
      message: payload.message.trim(),
    });
    if (error) throw new Error(error.message);
  },

  async getFeedback(): Promise<FeedbackItem[]> {
    if (!supabase) {
      return [...demoStore.feedback];
    }
    const { data, error } = await supabase
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as FeedbackItem[];
  },

  async updateFeedbackStatus(id: string, status: FeedbackStatus, adminNotes: string): Promise<void> {
    const now = new Date().toISOString();
    if (!supabase) {
      const idx = demoStore.feedback.findIndex((f) => f.id === id);
      if (idx >= 0) {
        demoStore.feedback[idx] = {
          ...demoStore.feedback[idx],
          status,
          admin_notes: adminNotes.trim() || null,
          updated_at: now,
        };
      }
      return;
    }
    const { error } = await supabase
      .from('feedback')
      .update({ status, admin_notes: adminNotes.trim() || null })
      .eq('id', id);
    if (error) throw new Error(error.message);
  },

  async deleteFeedback(id: string): Promise<void> {
    if (!supabase) {
      demoStore.feedback = demoStore.feedback.filter((f) => f.id !== id);
      return;
    }
    const { error } = await supabase.from('feedback').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ── Profile Updates (never sends `role` field from client) ──
  async updateProfile(
    userId: string,
    updates: Pick<Profile, 'full_name' | 'lga' | 'community_role' | 'preferred_language' | 'avatar_url'>
  ): Promise<Profile | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: updates.full_name?.trim() || null,
        lga: updates.lga || null,
        community_role: updates.community_role?.trim() || null,
        preferred_language: updates.preferred_language,
        avatar_url: updates.avatar_url || null,
      })
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as Profile;
  },

  // ── Storage Uploads ─────────────────────────────────────────
  async uploadImage(
    bucket: (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS],
    folder: string,
    file: File
  ): Promise<string> {
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }
    if (!supabase) {
      throw new Error(
        'File upload to Supabase Storage requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to be configured.'
      );
    }
    const safeExt =
      file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = `${safeFolder}/${makeId('img')}.${safeExt}`;

    const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });
    if (uploadError) throw new Error(uploadError.message);

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  },
};
