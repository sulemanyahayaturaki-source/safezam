import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DemoNotice } from '../../components/common/DemoNotice';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ZAMFARA_LGAS, ZAMFARA_LGA_NAMES } from '../../data/zamfaraLgas';
import { STORAGE_BUCKETS } from '../../lib/supabase';
import { dataService } from '../../services/dataService';
import type {
  Article,
  AwarenessProgram,
  Category,
  ContentStatus,
  DrugRisk,
  FacilityType,
  FeedbackItem,
  FeedbackStatus,
  HealthFacility,
  LanguageCode,
  PreventionTip,
  RiskCategory,
  SeverityLevel,
  SupportService,
  SupportServiceType,
} from '../../types/database';
import {
  formatDate,
  formatFacilityType,
  formatRiskCategory,
  formatServiceType,
} from '../../utils/format';
import { safeHttpUrl, slugify } from '../../utils/validation';

type AdminTab =
  | 'articles'
  | 'risks'
  | 'tips'
  | 'services'
  | 'facilities'
  | 'programs'
  | 'feedback';

function linesToArray(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function AdminDashboardPage() {
  const { profile, loading: authLoading, isAdmin, isLiveBackend, enterDemoSession } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('articles');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [risks, setRisks] = useState<DrugRisk[]>([]);
  const [tips, setTips] = useState<PreventionTip[]>([]);
  const [services, setServices] = useState<SupportService[]>([]);
  const [facilities, setFacilities] = useState<HealthFacility[]>([]);
  const [programs, setPrograms] = useState<AwarenessProgram[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);

  // Modal editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<{
    tab: AdminTab;
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Individual form drafts
  const [articleForm, setArticleForm] = useState({
    id: '',
    title: '',
    slug: '',
    category_id: '',
    summary: '',
    content: '',
    cover_image_url: '',
    author_name: 'SafeZam Editorial Team',
    reading_time_minutes: 4,
    language: 'en' as LanguageCode,
    status: 'published' as ContentStatus,
    is_featured: false,
    is_demo: false,
  });

  const [riskForm, setRiskForm] = useState({
    id: '',
    title: '',
    category: 'physical' as RiskCategory,
    severity: 'high' as SeverityLevel,
    summary: '',
    details: '',
    examplesText: '',
    display_order: 1,
    is_published: true,
    is_demo: false,
  });

  const [tipForm, setTipForm] = useState({
    id: '',
    title: '',
    audience: 'youth' as PreventionTip['audience'],
    category: 'refusal_skills' as PreventionTip['category'],
    summary: '',
    stepsText: '',
    display_order: 1,
    is_featured: false,
    is_published: true,
    is_demo: false,
  });

  const [serviceForm, setServiceForm] = useState({
    id: '',
    name: '',
    service_type: 'counseling' as SupportServiceType,
    description: '',
    how_to_access: '',
    contact_phone: '',
    contact_email: '',
    website_url: '',
    availability: '',
    lga: '',
    is_verified: false,
    is_demo: false,
    is_published: true,
  });

  const [facilityForm, setFacilityForm] = useState({
    id: '',
    name: '',
    facility_type: 'hospital' as FacilityType,
    lga: 'Gusau',
    address: '',
    servicesText: '',
    contact_phone: '',
    operating_hours: '',
    is_verified: false,
    is_demo: false,
    is_published: true,
  });

  const [programForm, setProgramForm] = useState({
    id: '',
    title: '',
    organizer: '',
    lga: 'Gusau',
    target_audience: '',
    schedule_info: '',
    description: '',
    location_note: '',
    status: 'upcoming' as AwarenessProgram['status'],
    is_verified: false,
    is_demo: false,
    is_published: true,
  });

  const [feedbackDrafts, setFeedbackDrafts] = useState<
    Record<string, { status: FeedbackStatus; notes: string }>
  >({});

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, arts, rsk, tps, srv, fac, prg, fb] = await Promise.all([
        dataService.getCategories(),
        dataService.getArticles({ includeUnpublished: true }),
        dataService.getDrugRisks(true),
        dataService.getPreventionTips(true),
        dataService.getSupportServices(true),
        dataService.getHealthFacilities(true),
        dataService.getAwarenessPrograms(true),
        dataService.getFeedback(),
      ]);
      setCategories(cats);
      setArticles(arts);
      setRisks(rsk);
      setTips(tps);
      setServices(srv);
      setFacilities(fac);
      setPrograms(prg);
      setFeedback(fb);

      const drafts: Record<string, { status: FeedbackStatus; notes: string }> = {};
      for (const item of fb) {
        drafts[item.id] = { status: item.status, notes: item.admin_notes ?? '' };
      }
      setFeedbackDrafts(drafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load administration records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin]);

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <LoadingState message="Verifying administrator authorization..." />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F0FDF4] text-[#166534] flex items-center justify-center mx-auto mb-5">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Administrator access required</h1>
          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
            {profile
              ? `Your account (${profile.email}) has standard "${profile.role}" permissions. Administrative actions are restricted to authorized SafeZam administrators.`
              : 'Sign in with an authorized administrator account to manage educational articles, drug risks, prevention tips, Zamfara resources, and community feedback.'}
          </p>

          <div className="mt-6 rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-left text-xs text-slate-600">
            <p className="font-semibold text-slate-800 mb-1">
              How admins are granted access in Supabase:
            </p>
            <p className="leading-relaxed">
              Users can never self-assign admin privileges. After registering, promote an authorized
              account directly in the Supabase SQL Editor:
            </p>
            <pre className="mt-2 p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
              {`update public.profiles\nset role = 'admin'\nwhere email = 'admin@example.org';`}
            </pre>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!profile && (
              <Link
                to="/auth/login"
                state={{ from: '/admin' }}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D]"
              >
                Sign in
              </Link>
            )}
            <Link
              to="/"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50"
            >
              Return home
            </Link>
            {!isLiveBackend && (
              <Button
                variant="secondary"
                onClick={() => {
                  enterDemoSession('admin');
                  showToast(
                    'info',
                    'Demo Admin Preview active',
                    'Changes stay in memory only until Supabase is configured.'
                  );
                }}
              >
                Preview Admin Console (Demo)
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    if (activeTab === 'articles') {
      setArticleForm({
        id: '',
        title: '',
        slug: '',
        category_id: categories[0]?.id ?? '',
        summary: '',
        content: '',
        cover_image_url: '',
        author_name: profile?.full_name || 'SafeZam Editorial Team',
        reading_time_minutes: 4,
        language: 'en',
        status: 'published',
        is_featured: false,
        is_demo: !isLiveBackend,
      });
    } else if (activeTab === 'risks') {
      setRiskForm({
        id: '',
        title: '',
        category: 'physical',
        severity: 'high',
        summary: '',
        details: '',
        examplesText: '',
        display_order: risks.length + 1,
        is_published: true,
        is_demo: !isLiveBackend,
      });
    } else if (activeTab === 'tips') {
      setTipForm({
        id: '',
        title: '',
        audience: 'youth',
        category: 'refusal_skills',
        summary: '',
        stepsText: '',
        display_order: tips.length + 1,
        is_featured: false,
        is_published: true,
        is_demo: !isLiveBackend,
      });
    } else if (activeTab === 'services') {
      setServiceForm({
        id: '',
        name: '',
        service_type: 'counseling',
        description: '',
        how_to_access: '',
        contact_phone: '',
        contact_email: '',
        website_url: '',
        availability: '',
        lga: '',
        is_verified: false,
        is_demo: !isLiveBackend,
        is_published: true,
      });
    } else if (activeTab === 'facilities') {
      setFacilityForm({
        id: '',
        name: '',
        facility_type: 'hospital',
        lga: 'Gusau',
        address: '',
        servicesText: '',
        contact_phone: '',
        operating_hours: '',
        is_verified: false,
        is_demo: !isLiveBackend,
        is_published: true,
      });
    } else if (activeTab === 'programs') {
      setProgramForm({
        id: '',
        title: '',
        organizer: '',
        lga: 'Gusau',
        target_audience: '',
        schedule_info: '',
        description: '',
        location_note: '',
        status: 'upcoming',
        is_verified: false,
        is_demo: !isLiveBackend,
        is_published: true,
      });
    }
    setEditorOpen(true);
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await dataService.uploadImage(STORAGE_BUCKETS.articleCovers, 'covers', file);
      setArticleForm((prev) => ({ ...prev, cover_image_url: url }));
      showToast('success', 'Cover uploaded', 'Stored in Supabase Storage article-covers bucket.');
    } catch (err) {
      showToast('error', 'Upload unavailable', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleSaveModal = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (activeTab === 'articles') {
        if (articleForm.title.trim().length < 3 || articleForm.summary.trim().length < 10) {
          throw new Error('Title (3+ chars) and summary (10+ chars) are required.');
        }
        if (articleForm.content.trim().length < 20) {
          throw new Error('Article content must be at least 20 characters.');
        }
        const safeCover = articleForm.cover_image_url.trim()
          ? safeHttpUrl(articleForm.cover_image_url)
          : null;
        if (articleForm.cover_image_url.trim() && !safeCover) {
          throw new Error('Cover image URL must use https://, http://, or a valid relative path.');
        }
        await dataService.saveArticle({
          id: articleForm.id || undefined,
          category_id: articleForm.category_id || null,
          title: articleForm.title,
          slug: articleForm.slug || slugify(articleForm.title),
          summary: articleForm.summary,
          content: articleForm.content,
          cover_image_url: safeCover,
          author_name: articleForm.author_name,
          reading_time_minutes: Number(articleForm.reading_time_minutes) || 4,
          language: articleForm.language,
          status: articleForm.status,
          is_featured: articleForm.is_featured,
          is_demo: articleForm.is_demo,
          published_at: articleForm.status === 'published' ? new Date().toISOString() : null,
          created_by: profile?.id ?? null,
        });
      } else if (activeTab === 'risks') {
        if (riskForm.title.trim().length < 3) throw new Error('Risk title is required.');
        await dataService.saveDrugRisk({
          id: riskForm.id || undefined,
          title: riskForm.title.trim(),
          category: riskForm.category,
          severity: riskForm.severity,
          summary: riskForm.summary.trim(),
          details: riskForm.details.trim(),
          examples: linesToArray(riskForm.examplesText),
          display_order: Number(riskForm.display_order) || 1,
          is_published: riskForm.is_published,
          is_demo: riskForm.is_demo,
        });
      } else if (activeTab === 'tips') {
        if (tipForm.title.trim().length < 3) throw new Error('Tip title is required.');
        await dataService.savePreventionTip({
          id: tipForm.id || undefined,
          title: tipForm.title.trim(),
          audience: tipForm.audience,
          category: tipForm.category,
          summary: tipForm.summary.trim(),
          action_steps: linesToArray(tipForm.stepsText),
          display_order: Number(tipForm.display_order) || 1,
          is_featured: tipForm.is_featured,
          is_published: tipForm.is_published,
          is_demo: tipForm.is_demo,
        });
      } else if (activeTab === 'services') {
        if (serviceForm.name.trim().length < 3) throw new Error('Service name is required.');
        const validUrl = serviceForm.website_url.trim()
          ? safeHttpUrl(serviceForm.website_url)
          : null;
        if (serviceForm.website_url.trim() && !validUrl) {
          throw new Error('Website URL must start with https:// or http://.');
        }
        await dataService.saveSupportService({
          id: serviceForm.id || undefined,
          name: serviceForm.name.trim(),
          service_type: serviceForm.service_type,
          description: serviceForm.description.trim(),
          how_to_access: serviceForm.how_to_access.trim(),
          contact_phone: serviceForm.contact_phone.trim() || null,
          contact_email: serviceForm.contact_email.trim() || null,
          website_url: validUrl,
          availability: serviceForm.availability.trim() || null,
          lga: serviceForm.lga || null,
          is_verified: serviceForm.is_verified,
          is_demo: serviceForm.is_demo,
          is_published: serviceForm.is_published,
        });
      } else if (activeTab === 'facilities') {
        if (facilityForm.name.trim().length < 3) throw new Error('Facility name is required.');
        const zone = ZAMFARA_LGAS.find((l) => l.name === facilityForm.lga)?.zone ?? 'Central';
        await dataService.saveHealthFacility({
          id: facilityForm.id || undefined,
          name: facilityForm.name.trim(),
          facility_type: facilityForm.facility_type,
          lga: facilityForm.lga,
          zone,
          address: facilityForm.address.trim() || null,
          services_offered: linesToArray(facilityForm.servicesText),
          contact_phone: facilityForm.contact_phone.trim() || null,
          operating_hours: facilityForm.operating_hours.trim() || null,
          latitude: null,
          longitude: null,
          is_verified: facilityForm.is_verified,
          is_demo: facilityForm.is_demo,
          is_published: facilityForm.is_published,
        });
      } else if (activeTab === 'programs') {
        if (programForm.title.trim().length < 3) throw new Error('Programme title is required.');
        await dataService.saveAwarenessProgram({
          id: programForm.id || undefined,
          title: programForm.title.trim(),
          organizer: programForm.organizer.trim(),
          lga: programForm.lga,
          target_audience: programForm.target_audience.trim(),
          schedule_info: programForm.schedule_info.trim(),
          description: programForm.description.trim(),
          location_note: programForm.location_note.trim() || null,
          status: programForm.status,
          is_verified: programForm.is_verified,
          is_demo: programForm.is_demo,
          is_published: programForm.is_published,
        });
      }

      setEditorOpen(false);
      await loadAll();
      showToast('success', 'Saved', 'Record updated successfully.');
    } catch (err) {
      showToast('error', 'Save failed', err instanceof Error ? err.message : 'Unable to save record.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.tab === 'articles') await dataService.deleteArticle(deleteTarget.id);
      else if (deleteTarget.tab === 'risks') await dataService.deleteDrugRisk(deleteTarget.id);
      else if (deleteTarget.tab === 'tips') await dataService.deletePreventionTip(deleteTarget.id);
      else if (deleteTarget.tab === 'services') await dataService.deleteSupportService(deleteTarget.id);
      else if (deleteTarget.tab === 'facilities') await dataService.deleteHealthFacility(deleteTarget.id);
      else if (deleteTarget.tab === 'programs') await dataService.deleteAwarenessProgram(deleteTarget.id);
      else if (deleteTarget.tab === 'feedback') await dataService.deleteFeedback(deleteTarget.id);
      setDeleteTarget(null);
      await loadAll();
      showToast('success', 'Deleted', 'The record has been removed.');
    } catch (err) {
      showToast('error', 'Delete failed', err instanceof Error ? err.message : 'Unable to delete.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveFeedback = async (id: string) => {
    const draft = feedbackDrafts[id];
    if (!draft) return;
    try {
      await dataService.updateFeedbackStatus(id, draft.status, draft.notes);
      await loadAll();
      showToast('success', 'Feedback updated', `Marked as ${draft.status}.`);
    } catch (err) {
      showToast('error', 'Update failed', err instanceof Error ? err.message : 'Could not update.');
    }
  };

  const tabMeta: Array<{ id: AdminTab; label: string; count: number }> = [
    { id: 'articles', label: 'Articles', count: articles.length },
    { id: 'risks', label: 'Drug Risks', count: risks.length },
    { id: 'tips', label: 'Prevention Tips', count: tips.length },
    { id: 'services', label: 'Support Services', count: services.length },
    { id: 'facilities', label: 'Health Facilities', count: facilities.length },
    { id: 'programs', label: 'Programmes', count: programs.length },
    { id: 'feedback', label: 'Feedback', count: feedback.length },
  ];

  const newFeedbackCount = feedback.filter((f) => f.status === 'new').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#166534]">
            Administration Console · {isLiveBackend ? 'Supabase Live RLS' : 'Local Demo Store'}
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold text-slate-900">Manage SafeZam content</h1>
        </div>
        {activeTab !== 'feedback' && (
          <Button onClick={openCreateModal}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add {tabMeta.find((t) => t.id === activeTab)?.label.replace(/s$/, '')}
          </Button>
        )}
      </header>

      {!isLiveBackend && (
        <DemoNotice
          className="mt-6"
          title="In-memory preview"
          body="You are testing Admin CRUD operations in memory because VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not yet configured. Connect Supabase and run the SQL migrations in supabase/migrations/ for persistent PostgreSQL storage and enforced RLS."
        />
      )}

      {/* Clean KPI strip */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Published articles</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {articles.filter((a) => a.status === 'published').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Facilities listed</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {facilities.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Verified resources</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {facilities.filter((f) => f.is_verified).length +
              services.filter((s) => s.is_verified).length +
              programs.filter((p) => p.is_verified).length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">New feedback items</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {newFeedbackCount}
          </p>
        </div>
      </div>

      {/* Section tabs */}
      <div
        className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2"
        role="tablist"
        aria-label="Admin content sections"
      >
        {tabMeta.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-[#166534] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            {tab.label} <span className="font-mono tabular-nums opacity-80">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Data tables */}
      <div className="mt-6">
        {loading ? (
          <LoadingState message="Loading records..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadAll} />
        ) : (
          <>
            {activeTab === 'articles' && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Title</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Updated</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {articles.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 max-w-md">
                          <p className="font-medium text-slate-900">{a.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            /{a.slug} {a.is_featured ? '· Featured' : ''} {a.is_demo ? '· Demo' : ''}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                          {a.category?.name ?? '—'}
                        </td>
                        <td className="px-4 py-4 text-xs font-medium capitalize text-slate-700 whitespace-nowrap">
                          {a.status}
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                          {formatDate(a.updated_at)}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setArticleForm({
                                id: a.id,
                                title: a.title,
                                slug: a.slug,
                                category_id: a.category_id ?? '',
                                summary: a.summary,
                                content: a.content,
                                cover_image_url: a.cover_image_url ?? '',
                                author_name: a.author_name,
                                reading_time_minutes: a.reading_time_minutes,
                                language: a.language,
                                status: a.status,
                                is_featured: a.is_featured,
                                is_demo: a.is_demo,
                              });
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${a.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#166534] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ tab: 'articles', id: a.id, label: a.title })
                            }
                            aria-label={`Delete ${a.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'risks' && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Title</th>
                      <th className="px-4 py-3.5">Domain</th>
                      <th className="px-4 py-3.5">Severity</th>
                      <th className="px-4 py-3.5">Visibility</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {risks.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 max-w-md font-medium text-slate-900">{r.title}</td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                          {formatRiskCategory(r.category)}
                        </td>
                        <td className="px-4 py-4 capitalize text-slate-700 whitespace-nowrap">
                          {r.severity}
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-600 whitespace-nowrap">
                          {r.is_published ? 'Published' : 'Hidden'}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setRiskForm({
                                id: r.id,
                                title: r.title,
                                category: r.category,
                                severity: r.severity,
                                summary: r.summary,
                                details: r.details,
                                examplesText: r.examples.join('\n'),
                                display_order: r.display_order,
                                is_published: r.is_published,
                                is_demo: r.is_demo,
                              });
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${r.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#166534] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ tab: 'risks', id: r.id, label: r.title })}
                            aria-label={`Delete ${r.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'tips' && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Title</th>
                      <th className="px-4 py-3.5">Audience</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tips.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 max-w-md font-medium text-slate-900">
                          {t.title}
                          {t.is_featured && (
                            <span className="ml-2 text-xs text-[#166534] font-normal">· Featured</span>
                          )}
                        </td>
                        <td className="px-4 py-4 capitalize text-slate-600">{t.audience}</td>
                        <td className="px-4 py-4 capitalize text-slate-600">
                          {t.category.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-600">
                          {t.is_published ? 'Published' : 'Hidden'}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setTipForm({
                                id: t.id,
                                title: t.title,
                                audience: t.audience,
                                category: t.category,
                                summary: t.summary,
                                stepsText: t.action_steps.join('\n'),
                                display_order: t.display_order,
                                is_featured: t.is_featured,
                                is_published: t.is_published,
                                is_demo: t.is_demo,
                              });
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${t.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#166534] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ tab: 'tips', id: t.id, label: t.title })}
                            aria-label={`Delete ${t.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'services' && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Service name</th>
                      <th className="px-4 py-3.5">Type</th>
                      <th className="px-4 py-3.5">LGA</th>
                      <th className="px-4 py-3.5">Verification</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {services.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 max-w-md font-medium text-slate-900">{s.name}</td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                          {formatServiceType(s.service_type)}
                        </td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                          {s.lga || 'State-wide'}
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap">
                          <span className={s.is_verified ? 'text-[#166534] font-medium' : 'text-amber-700'}>
                            {s.is_verified ? 'Verified' : 'Demo / Pending'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setServiceForm({
                                id: s.id,
                                name: s.name,
                                service_type: s.service_type,
                                description: s.description,
                                how_to_access: s.how_to_access,
                                contact_phone: s.contact_phone ?? '',
                                contact_email: s.contact_email ?? '',
                                website_url: s.website_url ?? '',
                                availability: s.availability ?? '',
                                lga: s.lga ?? '',
                                is_verified: s.is_verified,
                                is_demo: s.is_demo,
                                is_published: s.is_published,
                              });
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${s.name}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#166534] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ tab: 'services', id: s.id, label: s.name })
                            }
                            aria-label={`Delete ${s.name}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'facilities' && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Facility</th>
                      <th className="px-4 py-3.5">Type</th>
                      <th className="px-4 py-3.5">LGA / Zone</th>
                      <th className="px-4 py-3.5">Verification</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {facilities.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 max-w-md font-medium text-slate-900">{f.name}</td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                          {formatFacilityType(f.facility_type)}
                        </td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                          {f.lga} · {f.zone}
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap">
                          <span className={f.is_verified ? 'text-[#166534] font-medium' : 'text-amber-700'}>
                            {f.is_verified ? 'Verified' : 'Demo / Pending'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setFacilityForm({
                                id: f.id,
                                name: f.name,
                                facility_type: f.facility_type,
                                lga: f.lga,
                                address: f.address ?? '',
                                servicesText: f.services_offered.join('\n'),
                                contact_phone: f.contact_phone ?? '',
                                operating_hours: f.operating_hours ?? '',
                                is_verified: f.is_verified,
                                is_demo: f.is_demo,
                                is_published: f.is_published,
                              });
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${f.name}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#166534] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ tab: 'facilities', id: f.id, label: f.name })
                            }
                            aria-label={`Delete ${f.name}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'programs' && (
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3.5">Programme</th>
                      <th className="px-4 py-3.5">LGA</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Verification</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {programs.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 max-w-md">
                          <p className="font-medium text-slate-900">{p.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{p.organizer}</p>
                        </td>
                        <td className="px-4 py-4 text-slate-600 whitespace-nowrap">{p.lga}</td>
                        <td className="px-4 py-4 capitalize text-slate-700 whitespace-nowrap">
                          {p.status}
                        </td>
                        <td className="px-4 py-4 text-xs whitespace-nowrap">
                          <span className={p.is_verified ? 'text-[#166534] font-medium' : 'text-amber-700'}>
                            {p.is_verified ? 'Verified' : 'Demo / Pending'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setProgramForm({
                                id: p.id,
                                title: p.title,
                                organizer: p.organizer,
                                lga: p.lga,
                                target_audience: p.target_audience,
                                schedule_info: p.schedule_info,
                                description: p.description,
                                location_note: p.location_note ?? '',
                                status: p.status,
                                is_verified: p.is_verified,
                                is_demo: p.is_demo,
                                is_published: p.is_published,
                              });
                              setEditorOpen(true);
                            }}
                            aria-label={`Edit ${p.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#166534] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ tab: 'programs', id: p.id, label: p.title })
                            }
                            aria-label={`Delete ${p.title}`}
                            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'feedback' && (
              <div className="space-y-4">
                {feedback.length === 0 ? (
                  <EmptyState
                    title="No feedback submissions yet"
                    description="Messages submitted from the Help & Support page will appear here for review."
                  />
                ) : (
                  feedback.map((item) => {
                    const draft = feedbackDrafts[item.id] ?? {
                      status: item.status,
                      notes: item.admin_notes ?? '',
                    };
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-medium text-[#166534] capitalize">
                                {item.category.replace('_', ' ')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.sender_name || 'Anonymous'}</span>
                              {item.sender_email && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{item.sender_email}</span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatDate(item.created_at)}</span>
                            </div>
                            <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                              {item.subject}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                tab: 'feedback',
                                id: item.id,
                                label: item.subject,
                              })
                            }
                            aria-label={`Delete feedback: ${item.subject}`}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {item.message}
                        </p>

                        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                          <div className="md:col-span-3">
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Review status
                            </label>
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setFeedbackDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: {
                                    ...draft,
                                    status: e.target.value as FeedbackStatus,
                                  },
                                }))
                              }
                              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs bg-white focus:border-[#166534] focus:outline-none"
                            >
                              <option value="new">New</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="resolved">Resolved</option>
                            </select>
                          </div>
                          <div className="md:col-span-7">
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Internal admin notes
                            </label>
                            <input
                              type="text"
                              value={draft.notes}
                              onChange={(e) =>
                                setFeedbackDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, notes: e.target.value },
                                }))
                              }
                              placeholder="Verification notes (admin-only)"
                              className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 text-xs focus:border-[#166534] focus:outline-none"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-full"
                              onClick={() => handleSaveFeedback(item.id)}
                            >
                              Update
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editorOpen && activeTab !== 'feedback' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Edit record"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {activeTab === 'articles' && (articleForm.id ? 'Edit article' : 'New article')}
                {activeTab === 'risks' && (riskForm.id ? 'Edit drug risk' : 'New drug risk')}
                {activeTab === 'tips' && (tipForm.id ? 'Edit prevention tip' : 'New prevention tip')}
                {activeTab === 'services' &&
                  (serviceForm.id ? 'Edit support service' : 'New support service')}
                {activeTab === 'facilities' &&
                  (facilityForm.id ? 'Edit health facility' : 'New health facility')}
                {activeTab === 'programs' &&
                  (programForm.id ? 'Edit awareness programme' : 'New awareness programme')}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4">
              {activeTab === 'articles' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={articleForm.title}
                      onChange={(e) =>
                        setArticleForm((p) => ({
                          ...p,
                          title: e.target.value,
                          slug: p.id ? p.slug : slugify(e.target.value),
                        }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#166534] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">Slug</label>
                      <input
                        type="text"
                        required
                        value={articleForm.slug}
                        onChange={(e) => setArticleForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm font-mono focus:border-[#166534] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Category
                      </label>
                      <select
                        value={articleForm.category_id}
                        onChange={(e) =>
                          setArticleForm((p) => ({ ...p, category_id: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#166534] focus:outline-none"
                      >
                        <option value="">Uncategorized</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Summary</label>
                    <textarea
                      required
                      rows={2}
                      value={articleForm.summary}
                      onChange={(e) => setArticleForm((p) => ({ ...p, summary: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#166534] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Body text (separate paragraphs with a blank line)
                    </label>
                    <textarea
                      required
                      rows={6}
                      value={articleForm.content}
                      onChange={(e) => setArticleForm((p) => ({ ...p, content: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:border-[#166534] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">Author</label>
                      <input
                        type="text"
                        value={articleForm.author_name}
                        onChange={(e) =>
                          setArticleForm((p) => ({ ...p, author_name: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#166534] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Read time (min)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={articleForm.reading_time_minutes}
                        onChange={(e) =>
                          setArticleForm((p) => ({
                            ...p,
                            reading_time_minutes: Number(e.target.value) || 1,
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#166534] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">Status</label>
                      <select
                        value={articleForm.status}
                        onChange={(e) =>
                          setArticleForm((p) => ({
                            ...p,
                            status: e.target.value as ContentStatus,
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#166534] focus:outline-none"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Cover image URL or Storage upload (optional)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={articleForm.cover_image_url}
                        onChange={(e) =>
                          setArticleForm((p) => ({ ...p, cover_image_url: e.target.value }))
                        }
                        placeholder="https://... or /src/assets/images/..."
                        className="flex-1 min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm focus:border-[#166534] focus:outline-none"
                      />
                      <label className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap">
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        {uploadingCover ? 'Uploading...' : 'Upload'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleCoverUpload}
                          disabled={uploadingCover}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-5 pt-1 text-sm text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={articleForm.is_featured}
                        onChange={(e) =>
                          setArticleForm((p) => ({ ...p, is_featured: e.target.checked }))
                        }
                      />
                      Feature on Home dashboard
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={articleForm.is_demo}
                        onChange={(e) =>
                          setArticleForm((p) => ({ ...p, is_demo: e.target.checked }))
                        }
                      />
                      Label as demonstration content
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'risks' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={riskForm.title}
                      onChange={(e) => setRiskForm((p) => ({ ...p, title: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Category
                      </label>
                      <select
                        value={riskForm.category}
                        onChange={(e) =>
                          setRiskForm((p) => ({ ...p, category: e.target.value as RiskCategory }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="physical">Physical health</option>
                        <option value="mental">Mental health</option>
                        <option value="social">Social</option>
                        <option value="educational">Educational</option>
                        <option value="economic">Economic</option>
                        <option value="warning_signs">Warning signs</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Severity
                      </label>
                      <select
                        value={riskForm.severity}
                        onChange={(e) =>
                          setRiskForm((p) => ({ ...p, severity: e.target.value as SeverityLevel }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="moderate">Moderate</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">Order</label>
                      <input
                        type="number"
                        min={1}
                        value={riskForm.display_order}
                        onChange={(e) =>
                          setRiskForm((p) => ({ ...p, display_order: Number(e.target.value) || 1 }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Summary</label>
                    <input
                      type="text"
                      required
                      value={riskForm.summary}
                      onChange={(e) => setRiskForm((p) => ({ ...p, summary: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Details</label>
                    <textarea
                      required
                      rows={3}
                      value={riskForm.details}
                      onChange={(e) => setRiskForm((p) => ({ ...p, details: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Examples / signs (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={riskForm.examplesText}
                      onChange={(e) => setRiskForm((p) => ({ ...p, examplesText: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={riskForm.is_published}
                      onChange={(e) =>
                        setRiskForm((p) => ({ ...p, is_published: e.target.checked }))
                      }
                    />
                    Published publicly
                  </label>
                </>
              )}

              {activeTab === 'tips' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={tipForm.title}
                      onChange={(e) => setTipForm((p) => ({ ...p, title: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Audience
                      </label>
                      <select
                        value={tipForm.audience}
                        onChange={(e) =>
                          setTipForm((p) => ({
                            ...p,
                            audience: e.target.value as PreventionTip['audience'],
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="youth">Young people</option>
                        <option value="students">Students</option>
                        <option value="families">Families</option>
                        <option value="educators">Educators</option>
                        <option value="community">Community</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Category
                      </label>
                      <select
                        value={tipForm.category}
                        onChange={(e) =>
                          setTipForm((p) => ({
                            ...p,
                            category: e.target.value as PreventionTip['category'],
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="refusal_skills">Refusal skills</option>
                        <option value="healthy_habits">Healthy habits</option>
                        <option value="family_support">Family support</option>
                        <option value="school_life">School life</option>
                        <option value="mental_wellbeing">Mental wellbeing</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">Summary</label>
                    <textarea
                      required
                      rows={2}
                      value={tipForm.summary}
                      onChange={(e) => setTipForm((p) => ({ ...p, summary: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Action steps (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={tipForm.stepsText}
                      onChange={(e) => setTipForm((p) => ({ ...p, stepsText: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-5 text-sm text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tipForm.is_featured}
                        onChange={(e) =>
                          setTipForm((p) => ({ ...p, is_featured: e.target.checked }))
                        }
                      />
                      Feature on Home dashboard
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tipForm.is_published}
                        onChange={(e) =>
                          setTipForm((p) => ({ ...p, is_published: e.target.checked }))
                        }
                      />
                      Published publicly
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'services' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Service name
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceForm.name}
                      onChange={(e) => setServiceForm((p) => ({ ...p, name: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">Type</label>
                      <select
                        value={serviceForm.service_type}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            service_type: e.target.value as SupportServiceType,
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="counseling">Counseling</option>
                        <option value="helpline">Support line</option>
                        <option value="family_support">Family support</option>
                        <option value="rehabilitation">Recovery &amp; care</option>
                        <option value="youth_centre">Youth outreach</option>
                        <option value="emergency">Emergency guidance</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        LGA (optional)
                      </label>
                      <select
                        value={serviceForm.lga}
                        onChange={(e) => setServiceForm((p) => ({ ...p, lga: e.target.value }))}
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="">State-wide / National</option>
                        {ZAMFARA_LGA_NAMES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Description
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm((p) => ({ ...p, description: e.target.value }))
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      How to access
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={serviceForm.how_to_access}
                      onChange={(e) =>
                        setServiceForm((p) => ({ ...p, how_to_access: e.target.value }))
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Verified phone (leave blank if unverified)
                      </label>
                      <input
                        type="text"
                        value={serviceForm.contact_phone}
                        onChange={(e) =>
                          setServiceForm((p) => ({ ...p, contact_phone: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Availability
                      </label>
                      <input
                        type="text"
                        value={serviceForm.availability}
                        onChange={(e) =>
                          setServiceForm((p) => ({ ...p, availability: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Email (optional)
                      </label>
                      <input
                        type="email"
                        value={serviceForm.contact_email}
                        onChange={(e) =>
                          setServiceForm((p) => ({ ...p, contact_email: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Website URL (https://)
                      </label>
                      <input
                        type="url"
                        value={serviceForm.website_url}
                        onChange={(e) =>
                          setServiceForm((p) => ({ ...p, website_url: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-5 text-sm text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={serviceForm.is_verified}
                        onChange={(e) =>
                          setServiceForm((p) => ({
                            ...p,
                            is_verified: e.target.checked,
                            is_demo: e.target.checked ? false : p.is_demo,
                          }))
                        }
                      />
                      Officially verified contact
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={serviceForm.is_published}
                        onChange={(e) =>
                          setServiceForm((p) => ({ ...p, is_published: e.target.checked }))
                        }
                      />
                      Published publicly
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'facilities' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Facility name
                    </label>
                    <input
                      type="text"
                      required
                      value={facilityForm.name}
                      onChange={(e) => setFacilityForm((p) => ({ ...p, name: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Facility type
                      </label>
                      <select
                        value={facilityForm.facility_type}
                        onChange={(e) =>
                          setFacilityForm((p) => ({
                            ...p,
                            facility_type: e.target.value as FacilityType,
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="hospital">Hospital</option>
                        <option value="primary_health_centre">Primary Health Centre</option>
                        <option value="counseling_centre">Counseling Centre</option>
                        <option value="rehabilitation_centre">Rehabilitation Centre</option>
                        <option value="community_clinic">Community Clinic</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Local Government Area
                      </label>
                      <select
                        value={facilityForm.lga}
                        onChange={(e) => setFacilityForm((p) => ({ ...p, lga: e.target.value }))}
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        {ZAMFARA_LGA_NAMES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Verified address (leave blank if pending)
                    </label>
                    <input
                      type="text"
                      value={facilityForm.address}
                      onChange={(e) => setFacilityForm((p) => ({ ...p, address: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Verified phone
                      </label>
                      <input
                        type="text"
                        value={facilityForm.contact_phone}
                        onChange={(e) =>
                          setFacilityForm((p) => ({ ...p, contact_phone: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Operating hours
                      </label>
                      <input
                        type="text"
                        value={facilityForm.operating_hours}
                        onChange={(e) =>
                          setFacilityForm((p) => ({ ...p, operating_hours: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Services offered (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={facilityForm.servicesText}
                      onChange={(e) =>
                        setFacilityForm((p) => ({ ...p, servicesText: e.target.value }))
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-5 text-sm text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={facilityForm.is_verified}
                        onChange={(e) =>
                          setFacilityForm((p) => ({
                            ...p,
                            is_verified: e.target.checked,
                            is_demo: e.target.checked ? false : p.is_demo,
                          }))
                        }
                      />
                      Officially verified facility
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={facilityForm.is_published}
                        onChange={(e) =>
                          setFacilityForm((p) => ({ ...p, is_published: e.target.checked }))
                        }
                      />
                      Published publicly
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'programs' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Programme title
                    </label>
                    <input
                      type="text"
                      required
                      value={programForm.title}
                      onChange={(e) => setProgramForm((p) => ({ ...p, title: e.target.value }))}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Organizer
                      </label>
                      <input
                        type="text"
                        required
                        value={programForm.organizer}
                        onChange={(e) =>
                          setProgramForm((p) => ({ ...p, organizer: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">LGA</label>
                      <select
                        value={programForm.lga}
                        onChange={(e) => setProgramForm((p) => ({ ...p, lga: e.target.value }))}
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        {ZAMFARA_LGA_NAMES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">Status</label>
                      <select
                        value={programForm.status}
                        onChange={(e) =>
                          setProgramForm((p) => ({
                            ...p,
                            status: e.target.value as AwarenessProgram['status'],
                          }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="upcoming">Upcoming</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Target audience
                      </label>
                      <input
                        type="text"
                        required
                        value={programForm.target_audience}
                        onChange={(e) =>
                          setProgramForm((p) => ({ ...p, target_audience: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1">
                        Schedule info
                      </label>
                      <input
                        type="text"
                        required
                        value={programForm.schedule_info}
                        onChange={(e) =>
                          setProgramForm((p) => ({ ...p, schedule_info: e.target.value }))
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Venue note (optional)
                    </label>
                    <input
                      type="text"
                      value={programForm.location_note}
                      onChange={(e) =>
                        setProgramForm((p) => ({ ...p, location_note: e.target.value }))
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1">
                      Description
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={programForm.description}
                      onChange={(e) =>
                        setProgramForm((p) => ({ ...p, description: e.target.value }))
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-5 text-sm text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={programForm.is_verified}
                        onChange={(e) =>
                          setProgramForm((p) => ({
                            ...p,
                            is_verified: e.target.checked,
                            is_demo: e.target.checked ? false : p.is_demo,
                          }))
                        }
                      />
                      Verified programme
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={programForm.is_published}
                        onChange={(e) =>
                          setProgramForm((p) => ({ ...p, is_published: e.target.checked }))
                        }
                      />
                      Published publicly
                    </label>
                  </div>
                </>
              )}

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditorOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={saving}>
                  Save record
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete record?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.label}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
