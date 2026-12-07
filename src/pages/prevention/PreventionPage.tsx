import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { dataService } from '../../services/dataService';
import type { PreventionTip } from '../../types/database';

type AudienceFilter = 'all' | PreventionTip['audience'];

const AUDIENCE_TABS: Array<{ key: AudienceFilter; label: string }> = [
  { key: 'all', label: 'Everyone' },
  { key: 'youth', label: 'Young people' },
  { key: 'students', label: 'Students' },
  { key: 'families', label: 'Families' },
  { key: 'educators', label: 'Educators' },
  { key: 'community', label: 'Community' },
];

const DAILY_HABITS = [
  { id: 'sleep', label: 'Protect 7–8 hours of regular sleep, especially during exam weeks.' },
  { id: 'meds', label: 'Use only medicines prescribed by a licensed clinician or registered pharmacist.' },
  { id: 'friends', label: 'Spend time with peers who respect my health, studies, and boundaries.' },
  { id: 'outlet', label: 'Keep at least one healthy stress outlet: walking, sport, reading, or journaling.' },
  { id: 'trusted', label: 'Name one trusted family member, mentor, or teacher I can talk to early.' },
  { id: 'cabinet', label: 'Keep household prescription medicines stored safely out of reach of children.' },
];

export function PreventionPage() {
  const [tips, setTips] = useState<PreventionTip[]>([]);
  const [audience, setAudience] = useState<AudienceFilter>('all');
  const [checkedHabits, setCheckedHabits] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dataService.getPreventionTips(false);
      setTips(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load prevention tips.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const toggleHabit = (id: string) => {
    setCheckedHabits((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = audience === 'all' ? tips : tips.filter((t) => t.audience === audience);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-[#166534]">Prevention Tips</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight text-balance">
          Practical prevention strategies and healthy daily choices.
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Strong prevention grows from everyday habits, supportive relationships, and clear refusal
          skills. Filter advice tailored to students, young adults, families, and educators.
        </p>
      </header>

      {/* Audience Tabs */}
      <div
        className="mt-10 flex items-center gap-1.5 overflow-x-auto pb-2"
        role="tablist"
        aria-label="Filter prevention tips by audience"
      >
        {AUDIENCE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={audience === tab.key}
            onClick={() => setAudience(tab.key)}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              audience === tab.key
                ? 'bg-[#166534] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tips Grid */}
      <div className="mt-8">
        {loading ? (
          <LoadingState message="Loading prevention tips..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No prevention tips for this filter"
            description="Try viewing tips for everyone."
            actionLabel="Show all tips"
            onAction={() => setAudience('all')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tip, index) => (
              <article
                key={tip.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-[#166534] tabular-nums">0{index + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize font-medium text-slate-700">{tip.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{tip.category.replace('_', ' ')}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-slate-900 leading-snug">
                    {tip.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{tip.summary}</p>
                </div>

                {tip.action_steps.length > 0 && (
                  <ol className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-700">
                    {tip.action_steps.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="font-mono text-xs text-[#166534] mt-1 tabular-nums shrink-0">
                          {i + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Personal Prevention Checklist */}
      <section className="mt-16 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#166534]">Self-reflection check-in</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900 text-balance">
              Healthy lifestyle habits checklist
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Private to your current screen (nothing is sent or tracked). Check the protective
              habits you or your household already practice this week.
            </p>
            <div className="mt-6 pt-5 border-t border-[#BBF7D0]">
              <p className="font-mono text-2xl font-semibold text-[#14532D] tabular-nums">
                {checkedHabits.size} / {DAILY_HABITS.length}
              </p>
              <p className="text-xs text-slate-600 mt-1">Habits checked in this session</p>
              {checkedHabits.size > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedHabits(new Set())}
                  className="mt-3 text-xs font-medium text-[#166534] hover:underline cursor-pointer"
                >
                  Reset checklist
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#DCFCE7] bg-white rounded-xl border border-[#DCFCE7]">
            {DAILY_HABITS.map((habit) => {
              const checked = checkedHabits.has(habit.id);
              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  aria-pressed={checked}
                  className="w-full min-h-[52px] px-5 py-3.5 text-left flex items-start gap-3 hover:bg-[#F0FDF4]/60 transition-colors cursor-pointer first:rounded-t-xl last:rounded-b-xl"
                >
                  {checked ? (
                    <CheckSquare
                      className="w-5 h-5 text-[#166534] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="w-5 h-5 text-slate-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`text-sm leading-relaxed ${
                      checked ? 'text-[#14532D] font-medium' : 'text-slate-700'
                    }`}
                  >
                    {habit.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 border-t border-slate-200">
        <p className="text-sm text-slate-600">
          Want to share a prevention strategy or community club in Zamfara State?
        </p>
        <Link
          to="/support#feedback"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:text-[#14532D] whitespace-nowrap"
        >
          Send suggestion to SafeZam
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
