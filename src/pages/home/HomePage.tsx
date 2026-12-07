import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  HeartHandshake,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { SafeImage } from '../../components/common/SafeImage';
import { ErrorState, LoadingState } from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ASSETS } from '../../data/demoData';
import { dataService } from '../../services/dataService';
import type { Article, PreventionTip } from '../../types/database';

export function HomePage() {
  const { profile, isLiveBackend } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [articles, setArticles] = useState<Article[]>([]);
  const [tips, setTips] = useState<PreventionTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContent = async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedArticles, fetchedTips] = await Promise.all([
        dataService.getArticles({ featuredOnly: true }),
        dataService.getPreventionTips(false),
      ]);
      setArticles(fetchedArticles.slice(0, 3));
      setTips(fetchedTips.filter((item) => item.is_featured).slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadContent();
  }, []);

  const quickLinks = [
    {
      to: '/learn',
      title: 'Learn & Education',
      description: 'Substance facts, causes, and student articles',
      icon: BookOpen,
    },
    {
      to: '/risks',
      title: 'Risks & Warning Signs',
      description: 'Physical, mental, social, and school impact',
      icon: ShieldAlert,
    },
    {
      to: '/prevention',
      title: 'Prevention Tips',
      description: 'Refusal skills and daily healthy routines',
      icon: ShieldCheck,
    },
    {
      to: '/zamfara',
      title: 'Zamfara Resources',
      description: 'Directory across all 14 Local Government Areas',
      icon: MapPin,
    },
  ];

  const greetingName = profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : '';

  return (
    <div>
      {/* Quiet Operational Utility Ribbon */}
      <div className="bg-[#F0FDF4] border-b border-[#DCFCE7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#14532D]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-medium">
              {profile ? `${t.home.welcomeUser}${greetingName}` : t.home.welcomeGuest}
            </span>
            <span aria-hidden="true" className="text-[#166534]/40">·</span>
            <span>{t.home.kicker}</span>
            {!isLiveBackend && (
              <>
                <span aria-hidden="true" className="text-[#166534]/40">·</span>
                <span className="text-slate-600">Preview with labeled demonstration data</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1 font-medium text-[#166534] hover:underline whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              {t.nav.onboarding}
            </Link>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ha' : 'en')}
              className="font-medium text-[#166534] hover:underline cursor-pointer whitespace-nowrap"
            >
              {language === 'en' ? 'Hausa' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Split Banner */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#166534]">
                {t.sdgLabel}
              </p>
              <h1
                className="mt-4 font-semibold text-slate-900 leading-[1.12] text-balance"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)' }}
              >
                {t.home.heroTitle}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {t.home.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/learn"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] transition-colors whitespace-nowrap"
                >
                  {t.home.primaryCta}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/support"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {t.home.secondaryCta}
                </Link>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span>Open public access · No sign-in required</span>
                <span aria-hidden="true">·</span>
                <span>14 Zamfara LGAs mapped</span>
                <span aria-hidden="true">·</span>
                <span>English &amp; Hausa ready</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-slate-200 h-full">
                <SafeImage
                  src={ASSETS.hero}
                  alt="Students and young adults in Zamfara State discussing notebooks in a bright courtyard"
                  aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[400px]"
                  className="w-full h-full object-cover"
                  fallbackLabel="SafeZam Community Education"
                  fallbackCategory="Zamfara State"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Quick Access Strip below Hero Split */}
          <div className="mt-12 lg:mt-16 pt-10 border-t border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group p-5 rounded-2xl border border-slate-200 bg-white hover:bg-[#F0FDF4]/60 hover:border-[#BBF7D0] transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className="w-5 h-5 text-[#166534]" aria-hidden="true" />
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-400 group-hover:text-[#166534] transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-4">
                      <h2 className="text-base font-semibold text-slate-900 group-hover:text-[#14532D]">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Educational Articles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 text-balance">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:text-[#14532D] whitespace-nowrap shrink-0"
          >
            {t.home.viewAllArticles}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingState message={t.common.loading} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadContent} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Practical Prevention Tips on Soft Mint Canvas */}
      <section className="bg-[#F0FDF4] border-y border-[#DCFCE7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#BBF7D0]">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 text-balance">
                {t.home.tipsTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                {t.home.tipsSubtitle}
              </p>
            </div>
            <Link
              to="/prevention"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:text-[#14532D] whitespace-nowrap shrink-0"
            >
              {t.home.viewAllTips}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {tips.map((tip, index) => (
              <div
                key={tip.id}
                className="rounded-2xl bg-white border border-[#DCFCE7] p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-[#166534] tabular-nums">
                    0{index + 1}. {tip.audience.charAt(0).toUpperCase() + tip.audience.slice(1)}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">{tip.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{tip.summary}</p>
                </div>
                {tip.action_steps.length > 0 && (
                  <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-700">
                    {tip.action_steps.map((step) => (
                      <li key={step} className="leading-relaxed">
                        — {step}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Data Integrity Note + Support & Zamfara Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-12">
        {/* Verified Data Standard — explicitly avoids inventing statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-12 border-b border-slate-200">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#166534]">Public health data standard</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900 text-balance">
              {t.home.dataTitle}
            </h2>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="sm:col-span-3">
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                {t.home.dataBody}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">14</p>
              <p className="mt-1 text-xs text-slate-600">
                Official Local Government Areas in Zamfara State covered by the resource directory
              </p>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">SDG 3.5</p>
              <p className="mt-1 text-xs text-slate-600">
                UN target to strengthen prevention and treatment of substance abuse
              </p>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">Pending</p>
              <p className="mt-1 text-xs text-slate-600">
                State prevalence figures withheld until verified survey records are uploaded
              </p>
            </div>
          </div>
        </div>

        {/* Help & Support + Zamfara Resources */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-2xl bg-[#166534] text-white p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <HeartHandshake className="w-6 h-6 text-[#BBF7D0]" aria-hidden="true" />
              <h2 className="mt-5 text-2xl font-semibold text-white text-balance">
                {t.home.supportTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#DCFCE7] leading-relaxed">
                {t.home.supportBody}
              </p>
            </div>
            <div className="mt-8">
              <Link
                to="/support"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-white text-[#14532D] text-sm font-semibold hover:bg-[#F0FDF4] transition-colors whitespace-nowrap"
              >
                {t.home.supportCta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <MapPin className="w-6 h-6 text-[#166534]" aria-hidden="true" />
              <h2 className="mt-5 text-2xl font-semibold text-slate-900 text-balance">
                {t.home.zamfaraTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.home.zamfaraBody}
              </p>
            </div>
            <div className="mt-8">
              <Link
                to="/zamfara"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] transition-colors whitespace-nowrap"
              >
                {t.home.zamfaraCta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
