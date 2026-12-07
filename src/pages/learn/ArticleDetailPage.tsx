import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, Share2 } from 'lucide-react';
import { ArticleCard } from '../../components/cards/ArticleCard';
import { Button } from '../../components/common/Button';
import { SafeImage } from '../../components/common/SafeImage';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import type { Article } from '../../types/database';
import { formatDate, splitParagraphs } from '../../utils/format';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { bookmarkedIds, toggleBookmark } = useAuth();
  const { showToast } = useToast();

  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [found, allArticles] = await Promise.all([
          dataService.getArticleBySlug(slug),
          dataService.getArticles(),
        ]);
        setArticle(found);
        setRelated(allArticles.filter((a) => a.slug !== slug).slice(0, 3));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load article.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [slug]);

  const handleBookmark = async () => {
    if (!article) return;
    const res = await toggleBookmark(article.id);
    if (res.error) {
      showToast('info', 'Sign in to bookmark', res.error);
      return;
    }
    showToast(
      'success',
      res.saved ? 'Article saved' : 'Bookmark removed',
      res.saved ? 'Find it anytime in your Profile.' : undefined
    );
  };

  const handleShare = async () => {
    if (!article) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.summary, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showToast('success', 'Link copied', 'Share this guide with friends, students, or family.');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <LoadingState message="Loading article..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <ErrorState message={error} />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Article not found"
          description="This educational guide may have been moved or is not currently published."
        />
        <div className="mt-6 text-center">
          <Link to="/learn" className="text-sm font-medium text-[#166534] hover:underline">
            Return to Learn &amp; Education
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = bookmarkedIds.has(article.id);
  const paragraphs = splitParagraphs(article.content);

  return (
    <article>
      {/* Thin horizontal reading progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-14 md:top-16 left-0 right-0 h-0.5 bg-transparent z-30 pointer-events-none"
      >
        <div
          className="h-full bg-[#166534] transition-transform duration-100 origin-left"
          style={{ transform: `scaleX(${readProgress / 100})` }}
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#166534]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          All articles
        </Link>

        {/* Header metadata (clean unboxed text) */}
        <header className="mt-6 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-[#166534]">
              {article.category?.name ?? 'Education'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(article.published_at ?? article.created_at)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.reading_time_minutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>By {article.author_name}</span>
            {article.is_demo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Sample educational content</span>
              </>
            )}
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold text-slate-900 leading-tight text-balance">
            {article.title}
          </h1>

          <p className="mt-4 text-lg text-slate-600 leading-relaxed">{article.summary}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant={isSaved ? 'secondary' : 'outline'} size="sm" onClick={handleBookmark}>
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  Save article
                </>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4" aria-hidden="true" />
              Share
            </Button>
          </div>
        </header>

        {/* Cover image */}
        {article.cover_image_url && (
          <div className="mt-8 rounded-2xl overflow-hidden border border-slate-200">
            <SafeImage
              src={article.cover_image_url}
              alt={article.title}
              aspectClass="aspect-[16/9]"
              className="w-full h-full object-cover"
              fallbackLabel={article.title}
              fallbackCategory={article.category?.name ?? 'Education'}
            />
          </div>
        )}

        {/* Asymmetric 70/30 Editorial Reading Grid */}
        <div className="mt-10 pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 max-w-prose space-y-6 text-base text-slate-800 leading-[1.8]">
            {paragraphs.map((block, index) => {
              const isShortHeading =
                block.length < 78 && !block.endsWith('.') && !block.endsWith(':') && !block.includes('\n');
              if (isShortHeading && index > 0) {
                return (
                  <h2
                    key={index}
                    className="pt-4 text-xl font-semibold text-slate-900 leading-snug"
                  >
                    {block}
                  </h2>
                );
              }
              return (
                <p key={index} className="whitespace-pre-line">
                  {block}
                </p>
              );
            })}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] p-6">
              <h2 className="text-sm font-semibold text-[#14532D]">Need support?</h2>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                If you or someone close to you is experiencing distress or difficulty stopping a
                substance, respectful medical help is available.
              </p>
              <Link
                to="/support"
                className="mt-4 inline-flex items-center text-sm font-semibold text-[#166534] hover:underline"
              >
                Open Help &amp; Support →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 p-6">
              <h2 className="text-sm font-semibold text-slate-900">Zamfara directory</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Explore health facilities and awareness programmes across all 14 LGAs.
              </p>
              <Link
                to="/zamfara"
                className="mt-4 inline-flex items-center text-sm font-semibold text-[#166534] hover:underline"
              >
                Explore resources →
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Reading */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">Continue reading</h2>
            <div className="mt-4">
              {related.map((item) => (
                <ArticleCard key={item.id} article={item} variant="compact" />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
