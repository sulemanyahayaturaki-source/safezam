import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { dataService } from '../../services/dataService';
import type { DrugRisk, RiskCategory } from '../../types/database';
import { formatRiskCategory, formatSeverity } from '../../utils/format';

const CATEGORY_TABS: Array<{ key: 'all' | RiskCategory; label: string }> = [
  { key: 'all', label: 'All effects' },
  { key: 'physical', label: 'Physical health' },
  { key: 'mental', label: 'Mental health' },
  { key: 'social', label: 'Social' },
  { key: 'educational', label: 'Educational' },
  { key: 'economic', label: 'Economic' },
  { key: 'warning_signs', label: 'Warning signs' },
];

export function RisksPage() {
  const [risks, setRisks] = useState<DrugRisk[]>([]);
  const [selected, setSelected] = useState<'all' | RiskCategory>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dataService.getDrugRisks(false);
      setRisks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load risk information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = selected === 'all' ? risks : risks.filter((r) => r.category === selected);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-[#166534]">Risks &amp; Effects</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight text-balance">
          How substance misuse affects health, learning, families, and livelihoods.
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Clear, factual explanations without fear-mongering. Knowing the real consequences—and
          recognizing early warning signs—makes timely prevention and compassionate care possible.
        </p>
      </header>

      {/* Filter Bar */}
      <div
        className="mt-10 flex items-center gap-1.5 overflow-x-auto pb-2"
        role="tablist"
        aria-label="Filter risks by domain"
      >
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected === tab.key}
            onClick={() => setSelected(tab.key)}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selected === tab.key
                ? 'bg-[#166534] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-8">
        {loading ? (
          <LoadingState message="Loading risk profiles..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No entries in this category"
            description="Select another category to view all published health risk explanations."
            actionLabel="Show all"
            onAction={() => setSelected('all')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((risk) => {
              const severityText =
                risk.severity === 'critical'
                  ? 'text-rose-700'
                  : risk.severity === 'high'
                    ? 'text-amber-700'
                    : 'text-[#166534]';

              return (
                <article
                  key={risk.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-800">
                        {formatRiskCategory(risk.category)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${severityText}`}>
                        {formatSeverity(risk.severity)}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-xl font-semibold text-slate-900 leading-snug">
                      {risk.title}
                    </h2>

                    <p className="mt-2 text-sm font-medium text-slate-700 leading-relaxed">
                      {risk.summary}
                    </p>

                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{risk.details}</p>
                  </div>

                  {risk.examples.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-700 mb-2">
                        {risk.category === 'warning_signs'
                          ? 'Patterns worth observing calmly'
                          : 'Common signs & outcomes'}
                      </p>
                      <ul className="space-y-1.5 text-sm text-slate-600">
                        {risk.examples.map((ex) => (
                          <li key={ex}>— {ex}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Emergency Warning Banner */}
      <section className="mt-14 rounded-2xl bg-amber-50/70 border border-amber-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-3.5 max-w-2xl">
          <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Recognizing a medical emergency
            </h2>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
              Slow or stopped breathing, unresponsiveness, bluish lips, seizures, chest pain, or
              extreme confusion after taking any substance requires immediate in-person emergency
              medical care at the nearest hospital. Never leave an unresponsive person alone.
            </p>
          </div>
        </div>
        <Link
          to="/support"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#166534] text-white text-sm font-medium hover:bg-[#14532D] whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          Emergency guidance
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
