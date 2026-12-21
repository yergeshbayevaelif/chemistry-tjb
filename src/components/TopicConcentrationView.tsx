import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { computeReactionRate, type PageId } from '../data/chemistry';
import { ParticleCanvas, type ParticleStats } from './ParticleCanvas';
import { TopicNavStrip } from './TopicNavStrip';
import type { LearningProgress } from './ProgressDrawer';

interface TopicConcentrationViewProps {
  onNavigate: (page: PageId) => void;
  progress: LearningProgress;
  onToggleComplete: (id: 'topic-rate' | 'topic-concentration' | 'topic-temperature') => void;
}

export function TopicConcentrationView({
  onNavigate,
  progress,
  onToggleComplete,
}: TopicConcentrationViewProps) {
  const [concentration, setConcentration] = useState(1.0);
  const [gasMode, setGasMode] = useState(false);
  const [pressure, setPressure] = useState(1.0);
  const [stats, setStats] = useState<ParticleStats>({
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionsPerSec: 0,
    ratePerSec: 0,
    productCount: 0,
    energeticFraction: 0,
  });

  const activePressure = gasMode ? pressure : 1.0;
  const calc = computeReactionRate({
    concA: concentration,
    concB: concentration,
    tempC: 25,
    eaKj: 24,
    pressureFactor: activePressure,
  });

  const isCompleted = progress.completedTopics['topic-concentration'];
  const levelLabel =
    concentration < 0.7 ? 'Low' : concentration < 1.5 ? 'Medium' : 'High';

  return (
    <div>
      <TopicNavStrip
        currentPage="topic-concentration"
        onNavigate={onNavigate}
        progress={progress}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E3DBD0]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D9510D] mb-2">
              Topic 02 · Particle Density &amp; Pressure
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222428]">
              Effect of Concentration on Reaction Rate
            </h1>
            <p className="mt-3 text-base text-[#565A64] leading-relaxed">
              Concentration measures how many reactant particles occupy a given volume. Crowding more particles into the same container leaves less empty space between them—raising collision frequency and accelerating the reaction.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleComplete('topic-concentration')}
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

        {/* Interactive Simulation Sandbox */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <ParticleCanvas
              mode="concentration"
              concA={concentration}
              concB={concentration}
              tempC={25}
              eaKj={24}
              pressureFactor={activePressure}
              orientationStrictness={0.75}
              heightClass="h-[360px]"
              onStats={setStats}
              title={
                gasMode
                  ? 'Compressed Gas Reaction Chamber'
                  : 'Solution Concentration Chamber'
              }
              subtitle={`${Math.round(concentration * 36)} total particles · ${levelLabel} density · ${activePressure.toFixed(1)} atm`}
            />

            {/* Visual reaction rate indicator bar */}
            <div className="rounded-xl border border-[#E3DBD0] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                <span className="font-semibold text-[#222428]">
                  Calculated Reaction Rate Indicator
                </span>
                <span className="font-mono font-semibold text-[#D9510D] tabular-nums">
                  {calc.rate.toFixed(2)}× standard rate
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#F5EFE6] overflow-hidden">
                <div
                  className="h-full bg-[#D9510D] rounded-full transition-all duration-200"
                  style={{ width: `${Math.min(100, (calc.rate / 8) * 100)}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-4 text-xs pt-2 border-t border-[#EFE8DE]">
                <div>
                  <span className="text-[#787D88] block">Live collisions</span>
                  <span className="font-mono font-semibold text-[#222428] tabular-nums">
                    {stats.totalCollisions} total
                  </span>
                </div>
                <div>
                  <span className="text-[#787D88] block">Collision rate</span>
                  <span className="font-mono font-semibold text-[#222428] tabular-nums">
                    {stats.collisionsPerSec.toFixed(1)} /s
                  </span>
                </div>
                <div>
                  <span className="text-[#787D88] block">Effective [A], [B]</span>
                  <span className="font-mono font-semibold text-[#D9510D] tabular-nums">
                    {calc.effectiveConcA.toFixed(2)} mol/L
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#E3DBD0] bg-white p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#222428]">Control Density &amp; Pressure</h2>
              <p className="text-xs text-[#565A64] mt-1">
                Slide from low to high concentration, or switch to gas mode to compress the container volume.
              </p>
            </div>

            {/* Segmented mode selector */}
            <div className="flex items-center gap-1 p-1 bg-[#F5EFE6] rounded-xl">
              <button
                type="button"
                onClick={() => setGasMode(false)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  !gasMode ? 'bg-white text-[#222428] shadow-sm' : 'text-[#565A64] hover:text-[#222428]'
                }`}
              >
                Solution Concentration
              </button>
              <button
                type="button"
                onClick={() => setGasMode(true)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  gasMode ? 'bg-white text-[#D9510D] shadow-sm' : 'text-[#565A64] hover:text-[#222428]'
                }`}
              >
                Gas Pressure Mode
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="conc-slider" className="text-[#222428]">
                    Reactant Concentration ({levelLabel})
                  </label>
                  <span className="font-mono text-[#D9510D] font-semibold tabular-nums">
                    {concentration.toFixed(1)} mol/L
                  </span>
                </div>
                <input
                  id="conc-slider"
                  type="range"
                  min={0.3}
                  max={2.2}
                  step={0.1}
                  value={concentration}
                  onChange={(e) => setConcentration(parseFloat(e.target.value))}
                  className="kinetix-slider"
                />
                <div className="flex justify-between text-[11px] text-[#787D88] mt-1">
                  <span>Low (0.3 M)</span>
                  <span>Medium</span>
                  <span>High (2.2 M)</span>
                </div>
              </div>

              {gasMode && (
                <div>
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <label htmlFor="pressure-slider" className="text-[#222428]">
                      Gas Pressure (Piston Compression)
                    </label>
                    <span className="font-mono text-[#222428] font-semibold tabular-nums">
                      {pressure.toFixed(1)} atm
                    </span>
                  </div>
                  <input
                    id="pressure-slider"
                    type="range"
                    min={1.0}
                    max={2.0}
                    step={0.1}
                    value={pressure}
                    onChange={(e) => setPressure(parseFloat(e.target.value))}
                    className="kinetix-slider slider-slate"
                  />
                  <div className="flex justify-between text-[11px] text-[#787D88] mt-1">
                    <span>1.0 atm (Full volume)</span>
                    <span>2.0 atm (Half volume)</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#EFE8DE] space-y-3 text-sm text-[#565A64]">
              <p>
                <strong className="text-[#222428]">Key insight:</strong> Increasing concentration does <em>not</em> make individual particles move faster. Instead, it increases how often they encounter one another.
              </p>
              <div className="bg-[#FAF6F0] rounded-xl p-4 border border-[#E3DBD0]">
                <h3 className="text-xs font-semibold text-[#D9510D] mb-1">
                  Gas Pressure &amp; Reaction Rate
                </h3>
                <p className="text-xs text-[#565A64] leading-relaxed">
                  In a gaseous reaction, increasing pressure by shrinking the container packs the same number of molecules into a smaller volume. This effectively raises gas concentration (<span className="font-math italic text-[#222428]">n / V</span>), causing more frequent collisions and a faster rate.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Visual Side-by-Side Comparison */}
        <section className="rounded-2xl border border-[#E3DBD0] bg-[#F5EFE6]/70 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#222428] mb-6">
            Visual Comparison: Low vs. High Concentration
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-[#E3DBD0] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#222428]">Low Concentration (Dilute)</h3>
                <span className="text-xs font-mono text-[#787D88]">0.5 mol/L</span>
              </div>
              <svg viewBox="0 0 320 120" className="w-full h-auto rounded-lg bg-[#FAF6F0] border border-[#E3DBD0]">
                <circle cx="52" cy="36" r="6" fill="#363A42" />
                <circle cx="148" cy="78" r="5" fill="#E85D1A" />
                <circle cx="242" cy="40" r="6" fill="#363A42" />
                <circle cx="272" cy="92" r="5" fill="#E85D1A" />
                <circle cx="90" cy="92" r="5" fill="#E85D1A" />
                <line x1="60" y1="36" x2="88" y2="36" stroke="#787D88" strokeWidth="1.2" strokeDasharray="3 2" />
                <line x1="154" y1="78" x2="180" y2="68" stroke="#D9510D" strokeWidth="1.2" strokeDasharray="3 2" />
              </svg>
              <p className="mt-3 text-xs text-[#565A64] leading-relaxed">
                Large average distance between molecules means particles travel farther between collisions, yielding a slower reaction rate.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-[#E3DBD0] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#D9510D]">High Concentration (Crowded)</h3>
                <span className="text-xs font-mono text-[#D9510D]">2.0 mol/L</span>
              </div>
              <svg viewBox="0 0 320 120" className="w-full h-auto rounded-lg bg-[#FAF6F0] border border-[#E3DBD0]">
                {[
                  [35, 32, 'A'], [62, 54, 'B'], [88, 28, 'A'], [112, 74, 'B'], [140, 42, 'A'],
                  [152, 48, 'B'], [178, 86, 'A'], [205, 34, 'B'], [228, 66, 'A'], [240, 64, 'B'],
                  [268, 30, 'A'], [286, 82, 'B'], [48, 92, 'A'], [82, 84, 'B'], [128, 96, 'A'],
                  [196, 62, 'A'], [262, 96, 'A'], [290, 48, 'B'], [116, 36, 'B'], [224, 94, 'B'],
                ].map(([cx, cy, t], idx) => (
                  <circle
                    key={idx}
                    cx={Number(cx)}
                    cy={Number(cy)}
                    r={t === 'A' ? 6 : 5}
                    fill={t === 'A' ? '#363A42' : '#E85D1A'}
                  />
                ))}
                {/* Highlighted collision rings */}
                <circle cx="146" cy="45" r="14" fill="none" stroke="#D9510D" strokeWidth="1.5" opacity="0.7" />
                <circle cx="234" cy="65" r="14" fill="none" stroke="#D9510D" strokeWidth="1.5" opacity="0.7" />
              </svg>
              <p className="mt-3 text-xs text-[#565A64] leading-relaxed">
                Short gaps between particles produce frequent collisions every second. Doubling both [A] and [B] in a second-order reaction increases the rate by 4×.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E3DBD0]">
          <button
            type="button"
            onClick={() => onNavigate('topic-rate')}
            className="text-sm font-medium text-[#565A64] hover:text-[#222428] transition-colors cursor-pointer"
          >
            ← Rate of Reaction
          </button>
          <button
            type="button"
            onClick={() => onNavigate('topic-temperature')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9510D] hover:bg-[#BF4306] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Next: Effect of Temperature
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
