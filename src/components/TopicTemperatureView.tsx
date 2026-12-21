import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  arrheniusRateConstant,
  celsiusToKelvin,
  formatSci,
  vantHoffRatio,
  type PageId,
} from '../data/chemistry';
import { ParticleCanvas, type ParticleStats } from './ParticleCanvas';
import { ArrheniusCurveChart, EnergyDistributionChart } from './Charts';
import { TopicNavStrip } from './TopicNavStrip';
import type { LearningProgress } from './ProgressDrawer';

interface TopicTemperatureViewProps {
  onNavigate: (page: PageId) => void;
  progress: LearningProgress;
  onToggleComplete: (id: 'topic-rate' | 'topic-concentration' | 'topic-temperature') => void;
}

export function TopicTemperatureView({
  onNavigate,
  progress,
  onToggleComplete,
}: TopicTemperatureViewProps) {
  const [tempC, setTempC] = useState(25);
  const [eaKj, setEaKj] = useState(32);
  const [stats, setStats] = useState<ParticleStats>({
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionsPerSec: 0,
    ratePerSec: 0,
    productCount: 0,
    energeticFraction: 0,
  });

  // Van't Hoff interactive calculator state
  const [vhT1, setVhT1] = useState(20);
  const [vhT2, setVhT2] = useState(50);
  const [vhGamma, setVhGamma] = useState(2);

  const tempK = celsiusToKelvin(tempC);
  const kNow = arrheniusRateConstant(tempC, eaKj, 1e6);
  const kRef = arrheniusRateConstant(25, eaKj, 1e6);
  const relRate = kNow / kRef;
  const vhFactor = vantHoffRatio(vhT1, vhT2, vhGamma);
  const isCompleted = progress.completedTopics['topic-temperature'];

  return (
    <div>
      <TopicNavStrip
        currentPage="topic-temperature"
        onNavigate={onNavigate}
        progress={progress}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E3DBD0]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D9510D] mb-2">
              Topic 03 · Kinetic Energy &amp; Activation Energy
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222428]">
              Effect of Temperature on Reaction Rate
            </h1>
            <p className="mt-3 text-base text-[#565A64] leading-relaxed">
              Temperature is directly proportional to average particle kinetic energy. Heating speeds molecules up and—more importantly—exponentially multiplies the fraction of particles with enough energy to overcome activation energy (<span className="font-math italic">Eₐ</span>).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleComplete('topic-temperature')}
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

        {/* Interactive Temperature Simulation */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <ParticleCanvas
              mode="temperature"
              concA={1.0}
              concB={1.0}
              tempC={tempC}
              eaKj={eaKj * 0.85}
              orientationStrictness={0.8}
              heightClass="h-[360px]"
              onStats={setStats}
              title="Thermal Speed & Activation Energy Chamber"
              subtitle={`T = ${tempC}°C (${tempK.toFixed(1)} K) · Eₐ = ${eaKj} kJ/mol`}
            />
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#E3DBD0] bg-white p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#222428]">Heat &amp; Barrier Controls</h2>
              <p className="text-xs text-[#565A64] mt-1">
                Raise temperature to see more particles glow orange (energy ≥ Eₐ) and cross the reaction barrier.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="temp-slider" className="text-[#222428]">
                    Temperature
                  </label>
                  <span className="font-mono text-[#D9510D] font-semibold tabular-nums">
                    {tempC}°C ({tempK.toFixed(0)} K)
                  </span>
                </div>
                <input
                  id="temp-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={tempC}
                  onChange={(e) => setTempC(parseInt(e.target.value, 10))}
                  className="kinetix-slider"
                />
                <div className="flex justify-between text-[11px] text-[#787D88] mt-1">
                  <span>0°C (Cold)</span>
                  <span>25°C (Room)</span>
                  <span>100°C (Boiling)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-2">
                  <label htmlFor="ea-slider" className="text-[#222428]">
                    Activation Energy (Eₐ)
                  </label>
                  <span className="font-mono text-[#222428] font-semibold tabular-nums">
                    {eaKj} kJ/mol
                  </span>
                </div>
                <input
                  id="ea-slider"
                  type="range"
                  min={15}
                  max={60}
                  step={1}
                  value={eaKj}
                  onChange={(e) => setEaKj(parseInt(e.target.value, 10))}
                  className="kinetix-slider slider-slate"
                />
                <div className="flex justify-between text-[11px] text-[#787D88] mt-1">
                  <span>15 kJ/mol (Easy)</span>
                  <span>60 kJ/mol (High barrier)</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE8DE] grid grid-cols-2 gap-4 text-xs">
              <div className="bg-[#FAF6F0] rounded-xl p-3 border border-[#E3DBD0]">
                <span className="text-[#787D88] block">Relative Rate vs 25°C</span>
                <span className="font-mono text-lg font-semibold text-[#D9510D] tabular-nums">
                  {relRate >= 100 ? relRate.toFixed(0) : relRate.toFixed(2)}×
                </span>
              </div>
              <div className="bg-[#FAF6F0] rounded-xl p-3 border border-[#E3DBD0]">
                <span className="text-[#787D88] block">Reactive Particles</span>
                <span className="font-mono text-lg font-semibold text-[#222428] tabular-nums">
                  {Math.round(stats.energeticFraction * 100)}%
                </span>
              </div>
            </div>

            <p className="text-xs text-[#565A64] leading-relaxed">
              <strong className="text-[#222428]">Activation energy (Eₐ)</strong> is the minimum kinetic energy colliding molecules must have to break existing bonds and start forming products.
            </p>
          </div>
        </section>

        {/* Live Graphs Pair */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ArrheniusCurveChart tempC={tempC} eaKj={eaKj} />
          <EnergyDistributionChart tempC={tempC} eaKj={eaKj} />
        </section>

        {/* Arrhenius Equation & Van't Hoff Rule Calculators */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Arrhenius Equation */}
          <div className="rounded-2xl border border-[#E3DBD0] bg-white p-6 sm:p-7 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#D9510D] mb-1">Quantitative Kinetics</p>
              <h2 className="text-xl font-bold text-[#222428]">The Arrhenius Equation</h2>
              <p className="mt-1.5 text-sm text-[#565A64]">
                Links the rate constant <span className="font-math italic">k</span> directly to activation energy and absolute temperature.
              </p>
            </div>

            <div className="bg-[#F5EFE6] rounded-xl px-5 py-4 text-center">
              <div className="font-math italic text-2xl sm:text-3xl text-[#222428]">
                k = A × e<sup>−Eₐ / RT</sup>
              </div>
              <div className="mt-2 font-mono text-xs text-[#565A64] tabular-nums">
                With A = 10⁶, T = {tempK.toFixed(2)} K, Eₐ = {eaKj} kJ/mol →{' '}
                <strong className="text-[#D9510D]">k = {formatSci(kNow)}</strong>
              </div>
            </div>

            <dl className="divide-y divide-[#EFE8DE] text-xs sm:text-sm">
              {[
                ['k', 'Rate constant — scales proportionally with reaction speed.'],
                ['A', 'Pre-exponential factor — reflects collision frequency and correct orientation.'],
                ['Eₐ', 'Activation energy (J/mol) — the minimum energy barrier for reaction.'],
                ['R', 'Universal gas constant = 8.314 J/(mol·K).'],
                ['T', 'Absolute temperature in Kelvin (T = °C + 273.15).'],
              ].map(([sym, desc]) => (
                <div key={sym} className="py-2.5 flex items-baseline gap-3">
                  <dt className="w-8 font-math italic font-semibold text-[#D9510D] shrink-0">
                    {sym}
                  </dt>
                  <dd className="text-[#565A64]">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Van't Hoff Rule */}
          <div className="rounded-2xl border border-[#E3DBD0] bg-white p-6 sm:p-7 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#D9510D] mb-1">Empirical Rule of Thumb</p>
              <h2 className="text-xl font-bold text-[#222428]">The Van’t Hoff Rule</h2>
              <p className="mt-1.5 text-sm text-[#565A64]">
                For many reactions within typical temperature ranges, raising temperature by 10°C increases the reaction rate by 2 to 4 times.
              </p>
            </div>

            <div className="bg-[#F5EFE6] rounded-xl px-5 py-4 text-center">
              <div className="font-math italic text-2xl sm:text-3xl text-[#222428]">
                r(T₂) / r(T₁) = γ<sup>(T₂ − T₁) / 10</sup>
              </div>
              <div className="mt-2 font-mono text-xs text-[#565A64] tabular-nums">
                {vhGamma}<sup>({vhT2} − {vhT1}) / 10</sup> ={' '}
                <strong className="text-[#D9510D]">
                  {vhFactor >= 1 ? `${vhFactor.toFixed(2)}× faster` : `${(1 / vhFactor).toFixed(2)}× slower`}
                </strong>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="vh-t1" className="text-[#222428] font-medium">
                      T₁ (initial)
                    </label>
                    <span className="font-mono text-[#565A64] tabular-nums">{vhT1}°C</span>
                  </div>
                  <input
                    id="vh-t1"
                    type="range"
                    min={0}
                    max={80}
                    step={5}
                    value={vhT1}
                    onChange={(e) => setVhT1(parseInt(e.target.value, 10))}
                    className="kinetix-slider slider-slate"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <label htmlFor="vh-t2" className="text-[#222428] font-medium">
                      T₂ (final)
                    </label>
                    <span className="font-mono text-[#D9510D] tabular-nums">{vhT2}°C</span>
                  </div>
                  <input
                    id="vh-t2"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={vhT2}
                    onChange={(e) => setVhT2(parseInt(e.target.value, 10))}
                    className="kinetix-slider"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#222428] font-medium">
                    Temperature coefficient (γ)
                  </span>
                  <span className="font-mono text-[#222428] tabular-nums">γ = {vhGamma}</span>
                </div>
                <div className="flex items-center gap-1 p-1 bg-[#F5EFE6] rounded-lg">
                  {[2, 2.5, 3, 4].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setVhGamma(g)}
                      className={`flex-1 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                        vhGamma === g
                          ? 'bg-white text-[#D9510D] shadow-sm'
                          : 'text-[#565A64] hover:text-[#222428]'
                      }`}
                    >
                      γ = {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E3DBD0]">
          <button
            type="button"
            onClick={() => onNavigate('topic-concentration')}
            className="text-sm font-medium text-[#565A64] hover:text-[#222428] transition-colors cursor-pointer"
          >
            ← Effect of Concentration
          </button>
          <button
            type="button"
            onClick={() => onNavigate('lab')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9510D] hover:bg-[#BF4306] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Open Virtual Chemistry Lab
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
