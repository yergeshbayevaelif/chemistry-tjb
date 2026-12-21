import { ArrowRight } from 'lucide-react';
import { REAL_LIFE_APPLICATIONS, type ApplicationExample } from '../data/chemistry';
import { SmartImage } from './SmartImage';

interface ApplicationsViewProps {
  onLoadInLab: (app: ApplicationExample) => void;
}

function AcidConcentrationSvg() {
  return (
    <div className="w-full h-full bg-[#F5EFE6] flex items-center justify-center p-5">
      <svg
        viewBox="0 0 360 270"
        className="w-full h-full max-w-[340px]"
        role="img"
        aria-label="Illustration comparing dilute 2 percent vinegar and concentrated 6 percent vinegar reacting with solid calcium carbonate"
      >
        {/* Left beaker: dilute */}
        <g transform="translate(22, 34)">
          <rect x="0" y="20" width="132" height="170" rx="12" fill="#FFFFFF" stroke="#B8AEA0" strokeWidth="2.5" />
          <rect x="4" y="64" width="124" height="122" rx="8" fill="#FAF6F0" />
          {/* Solid CaCO3 chunk at bottom */}
          <rect x="34" y="156" width="64" height="24" rx="6" fill="#4B505A" />
          {/* Sparse acid ions */}
          <circle cx="34" cy="96" r="5.5" fill="#E85D1A" />
          <circle cx="88" cy="112" r="5.5" fill="#E85D1A" />
          <circle cx="62" cy="134" r="5.5" fill="#E85D1A" />
          {/* Few bubbles */}
          <circle cx="52" cy="144" r="3" fill="none" stroke="#787D88" strokeWidth="1.4" />
          <circle cx="76" cy="126" r="2.5" fill="none" stroke="#787D88" strokeWidth="1.4" />
          <text x="66" y="216" textAnchor="middle" className="fill-[#222428] text-[13px] font-semibold font-sans">
            Dilute (2%)
          </text>
          <text x="66" y="233" textAnchor="middle" className="fill-[#787D88] text-[11px] font-mono">
            Slow bubbling
          </text>
        </g>

        {/* Right beaker: concentrated */}
        <g transform="translate(206, 34)">
          <rect x="0" y="20" width="132" height="170" rx="12" fill="#FFFFFF" stroke="#D9510D" strokeWidth="2.5" />
          <rect x="4" y="64" width="124" height="122" rx="8" fill="#FFF3E6" />
          {/* Solid CaCO3 chunk */}
          <rect x="34" y="156" width="64" height="24" rx="6" fill="#4B505A" />
          {/* Dense acid ions */}
          {[
            [24, 86], [48, 92], [74, 84], [102, 94],
            [32, 114], [60, 108], [86, 118], [108, 112],
            [26, 138], [48, 132], [76, 140], [100, 134],
            [62, 148],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="5.2" fill="#D9510D" />
          ))}
          {/* Active CO2 bubbles */}
          <circle cx="44" cy="146" r="4" fill="#FFFFFF" stroke="#D9510D" strokeWidth="1.5" />
          <circle cx="64" cy="126" r="4.5" fill="#FFFFFF" stroke="#D9510D" strokeWidth="1.5" />
          <circle cx="82" cy="144" r="3.5" fill="#FFFFFF" stroke="#D9510D" strokeWidth="1.5" />
          <circle cx="52" cy="76" r="3.5" fill="#FFFFFF" stroke="#D9510D" strokeWidth="1.4" />
          <circle cx="92" cy="74" r="4" fill="#FFFFFF" stroke="#D9510D" strokeWidth="1.4" />
          <text x="66" y="216" textAnchor="middle" className="fill-[#D9510D] text-[13px] font-semibold font-sans">
            Concentrated (6%)
          </text>
          <text x="66" y="233" textAnchor="middle" className="fill-[#565A64] text-[11px] font-mono">
            3× faster collisions
          </text>
        </g>
      </svg>
    </div>
  );
}

export function ApplicationsView({ onLoadInLab }: ApplicationsViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-12">
      <header className="max-w-2xl pb-8 border-b border-[#E3DBD0]">
        <p className="text-xs font-medium text-[#D9510D] mb-2">Everyday Chemistry</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222428]">
          Real-Life Applications of Reaction Rates
        </h1>
        <p className="mt-3 text-base text-[#565A64] leading-relaxed">
          From kitchens to cleaning cabinets, controlling temperature, pressure, and concentration lets us speed up useful reactions and slow down unwanted ones.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        {REAL_LIFE_APPLICATIONS.map((app) => (
          <article
            key={app.id}
            className="rounded-2xl border border-[#E3DBD0] bg-white overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EFE6]">
              {app.image ? (
                <SmartImage
                  src={app.image}
                  alt={app.imageAlt ?? app.title}
                  fallbackLabel={app.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <AcidConcentrationSvg />
              )}
            </div>

            <div className="p-6 flex flex-col flex-1 space-y-3">
              <div className="text-xs font-medium text-[#D9510D]">{app.factorLabel}</div>
              <h2 className="text-xl font-bold text-[#222428] leading-snug">{app.title}</h2>
              <p className="text-sm text-[#565A64] leading-relaxed">{app.summary}</p>
              <p className="text-xs text-[#565A64] leading-relaxed flex-1">
                {app.chemistryDetail}
              </p>

              <div className="pt-4 mt-2 border-t border-[#EFE8DE] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-math italic text-sm text-[#222428]">
                    {app.exampleFormula}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-[#787D88]">{app.metricNote}</span>
                  <button
                    type="button"
                    onClick={() => onLoadInLab(app)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#222428] hover:bg-[#D9510D] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Simulate in Lab
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
