import { useState } from 'react';
import { ArrowRight, CheckCircle2, CircleCheck } from 'lucide-react';
import type { PageId } from '../data/chemistry';
import { ParticleCanvas, type ParticleStats } from './ParticleCanvas';
import { TopicNavStrip } from './TopicNavStrip';
import type { LearningProgress } from './ProgressDrawer';

interface TopicRateViewProps {
  onNavigate: (page: PageId) => void;
  progress: LearningProgress;
  onToggleComplete: (id: 'topic-rate' | 'topic-concentration' | 'topic-temperature') => void;
}

const RATE_VARS = [
  {
    symbol: 'Rate',
    name: 'Reaction rate',
    desc: 'How quickly reactants are consumed or products are formed, typically measured in mol/(L·s).',
  },
  {
    symbol: 'k',
    name: 'Rate constant',
    desc: 'A proportionality constant specific to each reaction that depends strongly on temperature and activation energy.',
  },
  {
    symbol: '[A], [B]',
    name: 'Reactant concentrations',
    desc: 'Molar concentrations (mol/L) of the reacting dissolved or gaseous species at that instant.',
  },
  {
    symbol: 'a, b',
    name: 'Reaction orders',
    desc: 'Exponents showing how sensitively rate responds to each concentration. For elementary reactions, they match the stoichiometric coefficients.',
  },
];

export function TopicRateView({ onNavigate, progress, onToggleComplete }: TopicRateViewProps) {
  const [concA, setConcA] = useState(1.0);
  const [concB, setConcB] = useState(1.0);
  const [orderA, setOrderA] = useState(1);
  const [orderB, setOrderB] = useState(1);
  const [kValue, setKValue] = useState(0.8);
  const [orientation, setOrientation] = useState(0.65);
  const [simStats, setSimStats] = useState<ParticleStats>({
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionsPerSec: 0,
    ratePerSec: 0,
    productCount: 0,
    energeticFraction: 0,
  });

  const computedRate = kValue * Math.pow(concA, orderA) * Math.pow(concB, orderB);
  const isCompleted = progress.completedTopics['topic-rate'];

  return (
    <div>
      <TopicNavStrip currentPage="topic-rate" onNavigate={onNavigate} progress={progress} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E3DBD0]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D9510D] mb-2">Topic 01 · Fundamentals</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222428]">
              Rate of Reaction &amp; Collision Theory
            </h1>
            <p className="mt-3 text-base text-[#565A64] leading-relaxed">
              The rate of a chemical reaction measures how fast reactants transform into products. Reactions happen only when particles collide with both enough energy and the right spatial orientation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleComplete('topic-rate')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompleted
                ? 'bg-[#FFF1E6] text-[#9A3412] border border-[#FDBA74]'
                : 'bg-[#222428] hover:bg-[#D9510D] text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted ? 'Topic Completed' : 'Mark Topic Complete'}
          </button>
        </header>

        {/* Two-Zone Interactive Sandbox */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <ParticleCanvas
              mode="rate"
              concA={concA}
              concB={concB}
              tempC={30}
              eaKj={22}
              orientationStrictness={orientation}
              heightClass="h-[340px]"
              onStats={setSimStats}
              title="Collision & Product Formation Simulator"
              subtitle="Orange rings indicate successful collisions forming Product C"
            />
            <div className="grid grid-cols-3 gap-4 px-1">
              <div>
                <div className="text-xs text-[#787D88]">Collision frequency</div>
                <div className="text-lg font-mono font-semibold text-[#222428] tabular-nums">
                  {simStats.collisionsPerSec.toFixed(1)} /s
                </div>
              </div>
              <div>
                <div className="text-xs text-[#787D88]">Successful rate</div>
                <div className="text-lg font-mono font-semibold text-[#D9510D] tabular-nums">
                  {simStats.ratePerSec.toFixed(1)} /s
                </div>
              </div>
              <div>
                <div className="text-xs text-[#787D88]">Success efficiency</div>
                <div className="text-lg font-mono font-semibold text-[#222428] tabular-nums">
                  {simStats.totalCollisions > 0
                    ? `${Math.round((simStats.successfulCollisions / simStats.totalCollisions) * 100)}%`
                    : '0%'}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#E3DBD0] bg-white p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#222428]">Explore Collision Conditions</h2>
              <p className="text-xs text-[#565A64] mt-1">
                Adjust concentration and orientation probability to watch successful product formation change.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="rate-conc-a" className="text-[#222428]">
                    Concentration [A]
                  </label>
                  <span className="font-mono text-[#222428] tabular-nums">
                    {concA.toFixed(1)} mol/L
                  </span>
                </div>
                <input
                  id="rate-conc-a"
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.1}
                  value={concA}
                  onChange={(e) => setConcA(parseFloat(e.target.value))}
                  className="kinetix-slider slider-slate"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="rate-conc-b" className="text-[#222428]">
                    Concentration [B]
                  </label>
                  <span className="font-mono text-[#D9510D] tabular-nums">
                    {concB.toFixed(1)} mol/L
                  </span>
                </div>
                <input
                  id="rate-conc-b"
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.1}
                  value={concB}
                  onChange={(e) => setConcB(parseFloat(e.target.value))}
                  className="kinetix-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="rate-orient" className="text-[#222428]">
                    Proper Orientation Chance
                  </label>
                  <span className="font-mono text-[#222428] tabular-nums">
                    {Math.round(orientation * 100)}%
                  </span>
                </div>
                <input
                  id="rate-orient"
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.05}
                  value={orientation}
                  onChange={(e) => setOrientation(parseFloat(e.target.value))}
                  className="kinetix-slider"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE8DE] space-y-2.5 text-sm text-[#565A64]">
              <div className="flex items-start gap-2.5">
                <CircleCheck className="w-4 h-4 text-[#D9510D] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#222428]">Frequent collisions:</strong> More particles per liter increases collision counts per second.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CircleCheck className="w-4 h-4 text-[#D9510D] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#222428]">Why speeds differ:</strong> Reactions with simple shapes and low activation energies finish faster than complex multi-bond rearrangements.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* General Reaction & Interactive Rate Law Expression */}
        <section className="rounded-2xl border border-[#E3DBD0] bg-[#F5EFE6]/70 p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#222428]">
                  General Reaction &amp; Rate Law
                </h2>
                <p className="mt-2 text-sm text-[#565A64] leading-relaxed">
                  For a general elementary chemical reaction where reactants A and B combine to form product C:
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#E3DBD0] p-5 flex flex-col gap-3">
                <div className="text-xs text-[#787D88]">General equation</div>
                <div className="font-math italic text-2xl sm:text-3xl text-[#222428]">
                  {orderA === 1 ? '' : orderA}A + {orderB === 1 ? '' : orderB}B → cC
                </div>
                <div className="h-px bg-[#EFE8DE] my-1" />
                <div className="text-xs text-[#787D88]">Rate expression</div>
                <div className="font-math italic text-2xl sm:text-3xl text-[#D9510D]">
                  Rate = <span className="text-[#222428]">k</span>[A]
                  <sup className="font-mono text-base not-italic font-semibold">{orderA}</sup>
                  [B]
                  <sup className="font-mono text-base not-italic font-semibold">{orderB}</sup>
                </div>
              </div>

              {/* Interactive live calculator tied directly to sliders */}
              <div className="bg-white rounded-xl border border-[#E3DBD0] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#222428]">
                    Try changing reaction orders &amp; k
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#D9510D] tabular-nums">
                    Rate = {computedRate.toFixed(2)} mol/(L·s)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="k-slider" className="block text-xs text-[#565A64] mb-1">
                      k = <span className="font-mono text-[#222428]">{kValue.toFixed(1)}</span>
                    </label>
                    <input
                      id="k-slider"
                      type="range"
                      min={0.2}
                      max={2.0}
                      step={0.1}
                      value={kValue}
                      onChange={(e) => setKValue(parseFloat(e.target.value))}
                      className="kinetix-slider slider-slate"
                    />
                  </div>
                  <div>
                    <div className="text-xs text-[#565A64] mb-1.5">Order a (for A)</div>
                    <div className="flex items-center gap-1 p-0.5 bg-[#F5EFE6] rounded-lg">
                      {[0, 1, 2].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setOrderA(val)}
                          className={`flex-1 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                            orderA === val
                              ? 'bg-white text-[#222428] shadow-sm'
                              : 'text-[#565A64] hover:text-[#222428]'
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#565A64] mb-1.5">Order b (for B)</div>
                    <div className="flex items-center gap-1 p-0.5 bg-[#F5EFE6] rounded-lg">
                      {[0, 1, 2].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setOrderB(val)}
                          className={`flex-1 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                            orderB === val
                              ? 'bg-white text-[#D9510D] shadow-sm'
                              : 'text-[#565A64] hover:text-[#222428]'
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-mono text-[#565A64] bg-[#FCFAF7] rounded-lg px-3 py-2 border border-[#EFE8DE] tabular-nums">
                  {kValue.toFixed(1)} × ({concA.toFixed(1)})<sup>{orderA}</sup> × ({concB.toFixed(1)})<sup>{orderB}</sup> = <strong className="text-[#222428]">{computedRate.toFixed(2)}</strong>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <h3 className="text-base font-bold text-[#222428]">What Each Variable Means</h3>
              <dl className="divide-y divide-[#DFD6C9] border-t border-b border-[#DFD6C9]">
                {RATE_VARS.map((item) => (
                  <div key={item.symbol} className="py-3.5 grid grid-cols-12 gap-3 items-baseline">
                    <dt className="col-span-3 font-math italic font-semibold text-lg text-[#D9510D]">
                      {item.symbol}
                    </dt>
                    <dd className="col-span-9 text-sm text-[#565A64] leading-relaxed">
                      <span className="font-semibold text-[#222428]">{item.name}: </span>
                      {item.desc}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="bg-white rounded-xl border border-[#E3DBD0] p-5">
                <h4 className="text-sm font-bold text-[#222428]">
                  Important Rule: Pure Solids &amp; Pure Liquids
                </h4>
                <p className="mt-1.5 text-sm text-[#565A64] leading-relaxed">
                  Pure solids (s) and pure liquids (l) are generally <strong className="text-[#222428]">excluded</strong> from the concentration-based rate expression because their molar concentration stays essentially constant during a reaction. For example, in <span className="font-math italic text-[#222428]">CaCO₃(s) + 2HCl(aq) → products</span>, only the dissolved acid <span className="font-math italic text-[#222428]">[HCl]</span> appears in the rate expression.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E3DBD0]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-sm font-medium text-[#565A64] hover:text-[#222428] transition-colors cursor-pointer"
          >
            ← Back to Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('topic-concentration')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9510D] hover:bg-[#BF4306] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Next: Effect of Concentration
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
