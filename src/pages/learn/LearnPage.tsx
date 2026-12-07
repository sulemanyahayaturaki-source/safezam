import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { DemoNotice } from '../../components/common/DemoNotice';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { COMMON_SUBSTANCES_OVERVIEW, CONTRIBUTING_FACTORS } from '../../data/demoData';
import { dataService } from '../../services/dataService';
import type { Article, Category } from '../../types/database';

export function LearnPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [expandedSubstance, setExpandedSubstance] = useState<string>(COMMON_SUBSTANCES_OVERVIEW[0].id);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchQuery), 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, arts] = await Promise.all([
        dataService.getCategories(),
        dataService.getArticles({
          categorySlug: selectedCategory,
          search: debouncedSearch,
        }),
      ]);
      setCategories(cats);
      setArticles(arts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load educational articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, debouncedSearch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Page Header */}
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-[#166534]">Learn &amp; Education</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight text-balance">
          Clear, respectful education on drug abuse and prevention.
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Understanding how substance misuse begins—and how to tell safe medical treatment apart
          from risky misuse—empowers young people, families, and educators across Zamfara State.
        </p>
      </header>

      {/* Section 1: Introduction to Drug Abuse */}
      <section className="mt-12 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-xl font-semibold text-slate-900">
              01. What is drug abuse?
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Public health agencies refer to drug abuse as substance misuse or harmful use.
            </p>
          </div>
          <div className="lg:col-span-8 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
            <p>
              Medications prescribed by licensed doctors and dispensed by qualified pharmacists are
              essential for healing illness and relieving pain. <strong>Substance misuse</strong>{' '}
              happens when someone takes an unprescribed or illegal substance, exceeds the
              prescribed dose, uses another person’s prescription, or inhales household chemicals to
              change mood or escape stress.
            </p>
            <p>
              Over time, repeated misuse can develop into <strong>substance dependence</strong>—a
              treatable health condition where stopping feels physically or emotionally difficult.
              Early education, supportive family communication, and professional care protect lives
              without stigma.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Searchable & Filterable Educational Articles */}
      <section id="articles" className="mt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">02. Educational articles</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Search guides written for students, parents, teachers, and community members.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search educational articles"
              className="w-full min-h-[44px] pl-10 pr-10 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#166534] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs (interactive buttons) */}
        <div
          className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Filter articles by category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#166534] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            All topics
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#166534] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {loading ? (
            <LoadingState message="Loading educational articles..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : articles.length === 0 ? (
            <EmptyState
              title="No matching articles"
              description="Try another keyword or clear your category filter to view all published SafeZam guides."
              actionLabel="Reset filters"
              onAction={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Types of Commonly Misused Substances */}
      <section id="substances" className="mt-20 pt-14 border-t border-slate-200">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold text-slate-900">
            03. Types of commonly misused substances
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            General public-health reference explaining common substance categories, health risks,
            and safe medication reminders.
          </p>
        </div>

        <div className="mt-8 border-t border-slate-200 divide-y divide-slate-200">
          {COMMON_SUBSTANCES_OVERVIEW.map((substance) => {
            const isOpen = expandedSubstance === substance.id;
            return (
              <div key={substance.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setExpandedSubstance(isOpen ? '' : substance.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[44px] flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 group-hover:text-[#166534] transition-colors">
                      {substance.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{substance.categoryLabel}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 text-sm text-slate-700 leading-relaxed">
                    <div className="lg:col-span-7">
                      <p>{substance.educationalNote}</p>
                      <p className="mt-3 text-[#14532D] font-medium">
                        Safety reminder: {substance.preventionReminder}
                      </p>
                    </div>
                    <div className="lg:col-span-5 rounded-xl bg-[#F8FAFC] border border-slate-200 p-4">
                      <p className="text-xs font-semibold text-slate-800 mb-2">Key health concerns</p>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                        {substance.commonRisks.map((risk) => (
                          <li key={risk}>— {risk}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Causes & Contributing Factors */}
      <section id="causes" className="mt-20 pt-14 border-t border-slate-200">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold text-slate-900">
            04. Causes and contributing factors
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Substance misuse rarely comes from a single cause. Recognizing these pressures helps
            families and schools respond earlier and more constructively.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
          {CONTRIBUTING_FACTORS.map((factor, idx) => (
            <div key={factor.title} className="pt-4 border-t border-slate-200">
              <p className="text-xs font-mono text-[#166534] tabular-nums">0{idx + 1}</p>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{factor.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{factor.description}</p>
            </div>
          ))}
        </div>

        <DemoNotice
          className="mt-12"
          title="Educational disclaimer"
          body="This information supports community prevention and awareness in Zamfara State. For personal medical decisions, always consult a licensed doctor, nurse, or registered pharmacist."
        />
      </section>
    </div>
  );
}
