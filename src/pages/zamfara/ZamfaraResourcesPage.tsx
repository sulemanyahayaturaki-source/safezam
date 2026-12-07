import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Search, X } from 'lucide-react';
import { DemoNotice } from '../../components/common/DemoNotice';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';
import { ZamfaraMapExplorer } from '../../components/zamfara/ZamfaraMapExplorer';
import { ZAMFARA_LGAS } from '../../data/zamfaraLgas';
import { dataService } from '../../services/dataService';
import type {
  AwarenessProgram,
  FacilityType,
  HealthFacility,
  SupportService,
} from '../../types/database';
import { formatFacilityType, formatServiceType } from '../../utils/format';

type ResourceTab = 'facilities' | 'programs' | 'support';

export function ZamfaraResourcesPage() {
  const [facilities, setFacilities] = useState<HealthFacility[]>([]);
  const [programs, setPrograms] = useState<AwarenessProgram[]>([]);
  const [services, setServices] = useState<SupportService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ResourceTab>('facilities');
  const [selectedZone, setSelectedZone] = useState<'All' | 'Central' | 'North' | 'West'>('All');
  const [selectedLga, setSelectedLga] = useState<string>('all');
  const [facilityType, setFacilityType] = useState<'all' | FacilityType>('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [fac, prog, sup] = await Promise.all([
        dataService.getHealthFacilities(false),
        dataService.getAwarenessPrograms(false),
        dataService.getSupportServices(false),
      ]);
      setFacilities(fac);
      setPrograms(prog);
      setServices(sup);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Zamfara State resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const lgaZoneMap = useMemo(() => {
    const map: Record<string, 'Central' | 'North' | 'West'> = {};
    for (const l of ZAMFARA_LGAS) map[l.name] = l.zone;
    return map;
  }, []);

  const countsByLga = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of facilities) {
      counts[f.lga] = (counts[f.lga] ?? 0) + 1;
    }
    for (const p of programs) {
      counts[p.lga] = (counts[p.lga] ?? 0) + 1;
    }
    for (const s of services) {
      if (s.lga) counts[s.lga] = (counts[s.lga] ?? 0) + 1;
    }
    return counts;
  }, [facilities, programs, services]);

  const query = search.trim().toLowerCase();

  const filteredFacilities = useMemo(() => {
    return facilities.filter((f) => {
      if (selectedZone !== 'All' && f.zone !== selectedZone) return false;
      if (selectedLga !== 'all' && f.lga !== selectedLga) return false;
      if (facilityType !== 'all' && f.facility_type !== facilityType) return false;
      if (query) {
        const hay = `${f.name} ${f.lga} ${f.services_offered.join(' ')} ${f.address ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [facilities, selectedZone, selectedLga, facilityType, query]);

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      if (selectedZone !== 'All' && lgaZoneMap[p.lga] !== selectedZone) return false;
      if (selectedLga !== 'all' && p.lga !== selectedLga) return false;
      if (query) {
        const hay = `${p.title} ${p.organizer} ${p.lga} ${p.description} ${p.target_audience}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [programs, selectedZone, selectedLga, lgaZoneMap, query]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      if (selectedLga !== 'all' && s.lga !== selectedLga) return false;
      if (selectedZone !== 'All' && s.lga && lgaZoneMap[s.lga] !== selectedZone) return false;
      if (query) {
        const hay = `${s.name} ${s.description} ${s.lga ?? ''} ${s.how_to_access}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [services, selectedZone, selectedLga, lgaZoneMap, query]);

  const resetFilters = () => {
    setSelectedZone('All');
    setSelectedLga('all');
    setFacilityType('all');
    setSearch('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-[#166534]">Zamfara State Directory</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight text-balance">
          Health facilities, support centres, and awareness programmes across Zamfara.
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Explore resources organized by senatorial zone and Local Government Area. Select any LGA
          on the interactive map below to narrow your results.
        </p>
      </header>

      <DemoNotice
        className="mt-8"
        title="Clearly labeled demonstration data"
        body="All seeded facility listings, schedules, and community programmes below are demonstration placeholders pending official verification with Zamfara State health authorities. No street numbers or phone numbers have been invented. Authorized administrators update verified records via the Admin Console."
      />

      {/* Interactive 14-LGA Map Explorer */}
      <section className="mt-8">
        <ZamfaraMapExplorer
          selectedLga={selectedLga}
          selectedZone={selectedZone}
          countsByLga={countsByLga}
          onSelectLga={setSelectedLga}
          onSelectZone={setSelectedZone}
        />
      </section>

      {/* Tabs + Search / Type Filters */}
      <section className="mt-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Resource categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'facilities'}
              onClick={() => setActiveTab('facilities')}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'facilities'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Health facilities ({filteredFacilities.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'support'}
              onClick={() => setActiveTab('support')}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'support'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Support centres ({filteredServices.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'programs'}
              onClick={() => setActiveTab('programs')}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'programs'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Awareness programmes ({filteredPrograms.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {activeTab === 'facilities' && (
              <select
                aria-label="Filter by facility type"
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value as 'all' | FacilityType)}
                className="min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-800 bg-white focus:border-[#166534] focus:outline-none"
              >
                <option value="all">All facility types</option>
                <option value="hospital">Hospitals</option>
                <option value="primary_health_centre">Primary Health Centres</option>
                <option value="counseling_centre">Counseling Centres</option>
                <option value="rehabilitation_centre">Rehabilitation Centres</option>
                <option value="community_clinic">Community Clinics</option>
              </select>
            )}

            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search LGA or service..."
                aria-label="Search Zamfara resources"
                className="w-full min-h-[44px] pl-10 pr-9 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-[#166534] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {(selectedLga !== 'all' || selectedZone !== 'All' || facilityType !== 'all' || search) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Active filters:{' '}
              {selectedZone !== 'All' ? `Zone: ${selectedZone}` : 'All zones'}
              {selectedLga !== 'all' ? ` · LGA: ${selectedLga}` : ''}
              {facilityType !== 'all' ? ` · ${formatFacilityType(facilityType)}` : ''}
              {search ? ` · "${search}"` : ''}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[#166534] hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <LoadingState message="Loading Zamfara directory..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : activeTab === 'facilities' ? (
            filteredFacilities.length === 0 ? (
              <EmptyState
                title="No facilities listed for this filter"
                description="Official verified listings for this Local Government Area can be submitted via our feedback form or added by an administrator."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredFacilities.map((facility) => (
                  <article
                    key={facility.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-[#166534]">
                          {formatFacilityType(facility.facility_type)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {facility.lga} ({facility.zone})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            facility.is_verified ? 'text-[#166534] font-medium' : 'text-amber-700'
                          }
                        >
                          {facility.is_verified ? 'Verified' : 'Demonstration data'}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-lg font-semibold text-slate-900">
                        {facility.name}
                      </h3>

                      <dl className="mt-4 space-y-1.5 text-sm text-slate-600">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-1" aria-hidden="true" />
                          <span>
                            {facility.address || `${facility.lga} LGA — verified street address pending`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 pl-6">
                          Phone:{' '}
                          <span className="font-mono">
                            {facility.contact_phone || 'Pending official verification'}
                          </span>
                          {' · '}Hours: {facility.operating_hours || 'Confirm locally'}
                        </p>
                      </dl>
                    </div>

                    {facility.services_offered.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-600">
                        <span className="font-medium text-slate-800">Typical scope: </span>
                        {facility.services_offered.join(' · ')}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )
          ) : activeTab === 'support' ? (
            filteredServices.length === 0 ? (
              <EmptyState
                title="No support centres match this filter"
                description="View state-wide pathways or clear the selected LGA filter."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredServices.map((s) => (
                  <article key={s.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#166534]">
                        {formatServiceType(s.service_type)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{s.lga ? `${s.lga} LGA` : 'State-wide / National'}</span>
                      <span aria-hidden="true">·</span>
                      <span className={s.is_verified ? 'text-[#166534]' : 'text-amber-700'}>
                        {s.is_verified ? 'Verified' : 'Demonstration data'}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-lg font-semibold text-slate-900">{s.name}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.description}</p>
                    <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                      <strong className="text-slate-800">Access:</strong> {s.how_to_access}
                    </p>
                  </article>
                ))}
              </div>
            )
          ) : filteredPrograms.length === 0 ? (
            <EmptyState
              title="No awareness programmes listed for this filter"
              description="Submit a school or community drug-prevention programme for review via Help & Support."
              actionLabel="Reset filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="space-y-4">
              {filteredPrograms.map((prog) => (
                <article
                  key={prog.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6"
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#166534] capitalize">{prog.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{prog.lga} LGA</span>
                      <span aria-hidden="true">·</span>
                      <span className={prog.is_verified ? 'text-[#166534]' : 'text-amber-700'}>
                        {prog.is_verified ? 'Verified programme' : 'Demonstration data'}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-slate-900">{prog.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">Organizer: {prog.organizer}</p>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {prog.description}
                    </p>
                  </div>

                  <div className="lg:w-72 shrink-0 pt-4 lg:pt-0 lg:pl-6 border-t lg:border-t-0 lg:border-l border-slate-100 space-y-2 text-xs text-slate-600">
                    <p className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{prog.schedule_info}</span>
                    </p>
                    <p>
                      <strong className="text-slate-800">Audience:</strong> {prog.target_audience}
                    </p>
                    {prog.location_note && (
                      <p>
                        <strong className="text-slate-800">Venue:</strong> {prog.location_note}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-600">
          <p>Represent a licensed facility or school club in Zamfara State?</p>
          <Link to="/support#feedback" className="font-semibold text-[#166534] hover:underline">
            Submit official details for verification →
          </Link>
        </div>
      </section>
    </div>
  );
}
