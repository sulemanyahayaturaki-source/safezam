import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import type { Article } from '../../types/database';
import { formatDate } from '../../utils/format';
import { SafeImage } from '../common/SafeImage';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'compact';
}

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const { bookmarkedIds, toggleBookmark } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const isSaved = bookmarkedIds.has(article.id);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleBookmark(article.id);
    if (res.error) {
      showToast('info', 'Sign in to save articles', res.error);
      return;
    }
    showToast(
      'success',
      res.saved ? 'Article saved' : 'Removed from saved',
      res.saved ? 'Available in your Profile reading list.' : undefined
    );
  };

  if (variant === 'compact') {
    return (
      <article className="group py-5 border-b border-slate-200 last:border-b-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{article.category?.name ?? 'Education'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {article.reading_time_minutes} {t.common.minRead}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(article.published_at ?? article.created_at)}</span>
            {article.is_demo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Sample article</span>
              </>
            )}
          </div>
          <Link
            to={`/learn/${article.slug}`}
            className="mt-1.5 inline-flex items-baseline gap-1.5 text-lg font-semibold text-slate-900 group-hover:text-[#166534] transition-colors"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span>{article.title}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
          </Link>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
            {article.summary}
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
          className="self-start min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-[#166534] hover:bg-[#F0FDF4] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="w-4 h-4 text-[#166534]" aria-hidden="true" />
              <span className="text-[#166534]">{t.common.saved}</span>
            </>
          ) : (
            <>
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              <span>{t.common.save}</span>
            </>
          )}
        </button>
      </article>
    );
  }

  return (
    <article className="group flex flex-col h-full rounded-2xl border border-slate-200 bg-white overflow-hidden transition-colors duration-150 hover:border-slate-300">
      <Link to={`/learn/${article.slug}`} className="block overflow-hidden">
        <SafeImage
          src={article.cover_image_url}
          alt={article.title}
          fallbackLabel={article.title}
          fallbackCategory={article.category?.name ?? 'Education'}
          aspectClass="aspect-[4/3]"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>
      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="font-medium text-[#166534]">
            {article.category?.name ?? 'Education'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {article.reading_time_minutes} {t.common.minRead}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatDate(article.published_at ?? article.created_at)}</span>
        </div>

        <Link to={`/learn/${article.slug}`} className="mt-2.5 block">
          <h3 className="text-lg font-semibold leading-snug text-slate-900 group-hover:text-[#166534] transition-colors text-balance">
            {article.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
          {article.summary}
        </p>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <Link
            to={`/learn/${article.slug}`}
            className="text-sm font-medium text-[#166534] hover:text-[#14532D] inline-flex items-center gap-1 whitespace-nowrap"
          >
            {t.common.readArticle}
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
            className="min-h-[36px] min-w-[36px] px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#166534] hover:bg-[#F0FDF4] cursor-pointer transition-colors"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-[#166534]" aria-hidden="true" />
                <span className="text-[#166534]">{t.common.saved}</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.save}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
