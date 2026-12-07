import { ZAMFARA_LGAS } from '../../data/zamfaraLgas';

interface ZamfaraMapExplorerProps {
  selectedLga: string;
  selectedZone: 'All' | 'Central' | 'North' | 'West';
  countsByLga: Record<string, number>;
  onSelectLga: (lga: string) => void;
  onSelectZone: (zone: 'All' | 'Central' | 'North' | 'West') => void;
}

export function ZamfaraMapExplorer({
  selectedLga,
  selectedZone,
  countsByLga,
  onSelectLga,
  onSelectZone,
}: ZamfaraMapExplorerProps) {
  const zones: Array<'All' | 'Central' | 'North' | 'West'> = ['All', 'Central', 'North', 'West'];

  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Zamfara State LGA Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Schematic orientation across all 14 Local Government Areas · Select a zone or LGA to filter resources.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start sm:self-auto"
          role="group"
          aria-label="Filter by senatorial zone"
        >
          {zones.map((zone) => (
            <button
              key={zone}
              type="button"
              onClick={() => {
                onSelectZone(zone);
                if (zone !== 'All') {
                  onSelectLga('all');
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedZone === zone
                  ? 'bg-[#166534] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {zone === 'All' ? 'All zones' : zone}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Schematic SVG map of Zamfara State */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-3 sm:p-4">
          <svg
            viewBox="0 0 460 310"
            className="w-full h-auto block"
            role="img"
            aria-label="Interactive schematic map of the 14 Local Government Areas in Zamfara State, Nigeria"
          >
            {/* Subtle state silhouette */}
            <path
              d="M128 96 L186 80 L254 58 L302 36 L354 56 L402 92 L396 146 L408 214 L388 268 L322 278 L256 268 L188 260 L124 264 L54 236 L44 176 L88 134 Z"
              fill="#F0FDF4"
              stroke="#BBF7D0"
              strokeWidth="2"
            />
            {/* Zone division reference lines */}
            <path
              d="M236 106 L310 154 L394 172"
              stroke="#DCFCE7"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d="M236 106 L220 198 L206 262"
              stroke="#DCFCE7"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Subtle zone text labels */}
            <text x="278" y="54" fontSize="9" fill="#64748B" fontWeight="500">
              Zamfara North
            </text>
            <text x="68" y="160" fontSize="9" fill="#64748B" fontWeight="500">
              Zamfara West
            </text>
            <text x="266" y="256" fontSize="9" fill="#64748B" fontWeight="500">
              Zamfara Central
            </text>

            {/* LGA Interactive Pins */}
            {ZAMFARA_LGAS.map((lga) => {
              const count = countsByLga[lga.name] ?? 0;
              const isSelected = selectedLga === lga.name;
              const inSelectedZone = selectedZone === 'All' || selectedZone === lga.zone;
              const radius = isSelected ? 10 : lga.isCapital ? 8 : count > 0 ? 6.5 : 5;
              const shortLabel =
                lga.name === 'Birnin Magaji/Kiyaw'
                  ? 'B. Magaji'
                  : lga.name === 'Talata Mafara'
                    ? 'T. Mafara'
                    : lga.name === 'Kaura Namoda'
                      ? 'K. Namoda'
                      : lga.name;

              return (
                <g
                  key={lga.name}
                  role="button"
                  tabIndex={0}
                  aria-label={`${lga.name} LGA (${lga.zone} zone), ${count} listed records`}
                  onClick={() => onSelectLga(isSelected ? 'all' : lga.name)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectLga(isSelected ? 'all' : lga.name);
                    }
                  }}
                  className="cursor-pointer outline-none"
                  style={{ opacity: inSelectedZone ? 1 : 0.3 }}
                >
                  <circle
                    cx={lga.x}
                    cy={lga.y}
                    r={16}
                    fill="transparent"
                  />
                  <circle
                    cx={lga.x}
                    cy={lga.y}
                    r={radius}
                    fill={isSelected ? '#166534' : count > 0 ? '#22C55E' : '#FFFFFF'}
                    stroke="#166534"
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={lga.x}
                    y={lga.y + radius + 12}
                    textAnchor="middle"
                    fontSize={isSelected || lga.isCapital ? '10' : '9'}
                    fontWeight={isSelected || lga.isCapital ? '600' : '500'}
                    fill={isSelected ? '#14532D' : '#1E293B'}
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Filled green = sample listing available · Outline = awaiting verified entries</span>
            <span>Schematic reference only</span>
          </div>
        </div>

        {/* Accessible 14-LGA index grid */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-600">
              14 Local Government Areas
            </span>
            {selectedLga !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectLga('all')}
                className="text-xs font-medium text-[#166534] hover:underline cursor-pointer"
              >
                Clear LGA
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5 max-h-[280px] overflow-y-auto pr-1">
            {ZAMFARA_LGAS.filter(
              (l) => selectedZone === 'All' || l.zone === selectedZone
            ).map((lga) => {
              const count = countsByLga[lga.name] ?? 0;
              const active = selectedLga === lga.name;
              return (
                <button
                  key={lga.name}
                  type="button"
                  onClick={() => onSelectLga(active ? 'all' : lga.name)}
                  className={`min-h-[40px] px-3 py-2 rounded-lg text-left text-xs border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#166534] text-white border-[#166534] font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#166534]/50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate">{lga.name}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] shrink-0 ${
                      active ? 'text-[#DCFCE7]' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
