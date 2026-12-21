import { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { computeReactionRate } from '../data/chemistry';
import { ParticleCanvas, type ParticleStats } from './ParticleCanvas';
import { LabComparisonChart } from './Charts';

export interface LabConditionState {
  concA: number;
  concB: number;
  tempC: number;
  eaKj: number;
  pressureFactor: number;
}

export const DEFAULT_COND_A: LabConditionState = {
  concA: 0.8,
  concB: 0.8,
  tempC: 20,
  eaKj: 28,
  pressureFactor: 1.0,
};

export const DEFAULT_COND_B: LabConditionState = {
  concA: 1.4,
  concB: 1.4,
  tempC: 55,
  eaKj: 28,
  pressureFactor: 1.0,
};

interface VirtualLabViewProps {
  condA: LabConditionState;
  condB: LabConditionState;
  onChangeA: (next: LabConditionState) => void;
  onChangeB: (next: LabConditionState) => void;
  onReset: () => void;
}

const PRESETS: { label: string; a: LabConditionState; b: LabConditionState }[] = [
  {
    label: 'High Concentration',
    a: { concA: 0.6, concB: 0.6, tempC: 25, eaKj: 26, pressureFactor: 1.0 },
    b: { concA: 1.8, concB: 1.8, tempC: 25, eaKj: 26, pressureFactor: 1.0 },
  },
  {
    label: 'Fridge vs. Room',
    a: { concA: 1.0, concB: 1.0, tempC: 4, eaKj: 30, pressureFactor: 1.0 },
    b: { concA: 1.0, concB: 1.0, tempC: 24, eaKj: 30, pressureFactor: 1.0 },
  },
  {
    label: 'Boiling vs. Pressure Cooker',
    a: { concA: 1.0, concB: 1.0, tempC: 100, eaKj: 28, pressureFactor: 1.0 },
    b: { concA: 1.0, concB: 1.0, tempC: 120, eaKj: 28, pressureFactor: 1.8 },
  },
];

export function VirtualLabView({
  condA,
  condB,
  onChangeA,
  onChangeB,
  onReset,
}: VirtualLabViewProps) {
  const [running, setRunning] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [statsA, setStatsA] = useState<ParticleStats>({
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionsPerSec: 0,
    ratePerSec: 0,
    productCount: 0,
    energeticFraction: 0,
  });
  const [statsB, setStatsB] = useState<ParticleStats>({
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionsPerSec: 0,
    ratePerSec: 0,
    productCount: 0,
    energeticFraction: 0,
  });

  const calcA = computeReactionRate(condA);
  const calcB = computeReactionRate(condB);
  const fasterLabel =
    Math.abs(calcB.rate - calcA.rate) < 0.05
      ? 'Equal'
      : calcB.rate > calcA.rate
        ? 'Condition B'
        : 'Condition A';
  const ratio =
    calcB.rate >= calcA.rate
      ? calcA.rate > 0
        ? calcB.rate / calcA.rate
        : 1
      : calcB.rate > 0
        ? calcA.rate / calcB.rate
        : 1;

  const handleResetAll = () => {
    onReset();
    setResetSignal((s) => s + 1);
    setRunning(true);
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    onChangeA(p.a);
    onChangeB(p.b);
    setResetSignal((s) => s + 1);
    setRunning(true);
  };

  const buildSummaryText = () => {
    if (fasterLabel === 'Equal') {
      return 'Both chambers have nearly identical concentrations, pressures, and temperatures, so their predicted reaction rates match closely.';
    }
    const fast = fasterLabel === 'Condition B' ? condB : condA;
    const slow = fasterLabel === 'Condition B' ? condA : condB;
    const reasons: string[] = [];

    if (fast.tempC > slow.tempC) {
      reasons.push(
        `higher temperature (${fast.tempC}°C vs. ${slow.tempC}°C), giving particles greater kinetic energy to overcome Eₐ`
      );
    }
    if (fast.concA + fast.concB > slow.concA + slow.concB + 0.05) {
      reasons.push(
        `higher reactant concentration (${fast.concA.toFixed(1)} M / ${fast.concB.toFixed(1)} M vs. ${slow.concA.toFixed(1)} M / ${slow.concB.toFixed(1)} M)`
      );
    }
    if (fast.pressureFactor > slow.pressureFactor + 0.05) {
      reasons.push(
        `greater gas pressure (${fast.pressureFactor.toFixed(1)} atm vs. ${slow.pressureFactor.toFixed(1)} atm), packing molecules closer together`
      );
    }

    if (reasons.length === 0) {
      return `${fasterLabel} reacts approximately ${ratio.toFixed(2)}× faster due to its combined kinetic parameters.`;
    }
    return `${fasterLabel} reacts approximately ${ratio.toFixed(2)}× faster because of ${reasons.join(' and ')}.`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-10">
      {/* Header + Toolbar */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E3DBD0]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#D9510D] mb-2">Interactive Experiment</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222428]">
            Virtual Chemistry Lab
          </h1>
          <p className="mt-3 text-base text-[#565A64] leading-relaxed">
            Configure two experimental setups side by side to test how concentration, temperature, and gas pressure change collision behavior and reaction speed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D9510D] hover:bg-[#BF4306] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause Both' : 'Resume Both'}
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8CEC0] bg-white hover:bg-[#F5EFE6] text-[#222428] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Experiment
          </button>
        </div>
      </header>

      {/* Quick Experiment Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#787D88] mr-1">Load preset:</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E3DBD0] bg-white hover:border-[#D9510D] hover:text-[#D9510D] text-[#222428] transition-colors cursor-pointer whitespace-nowrap"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Side-by-Side Live Chambers + Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7">
        {/* Condition A */}
        <div className="space-y-4">
          <ParticleCanvas
            mode="lab"
            concA={condA.concA}
            concB={condA.concB}
            tempC={condA.tempC}
            eaKj={condA.eaKj}
            pressureFactor={condA.pressureFactor}
            heightClass="h-[270px]"
            showControls={false}
            externalRunning={running}
            resetSignal={resetSignal}
            onStats={setStatsA}
            title="Condition A (Control)"
            subtitle={`${condA.concA.toFixed(1)} M / ${condA.concB.toFixed(1)} M · ${condA.tempC}°C · ${condA.pressureFactor.toFixed(1)} atm`}
          />

          <div className="rounded-2xl border border-[#E3DBD0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#EFE8DE]">
              <span className="font-semibold text-[#222428]">Parameters — Condition A</span>
              <span className="font-mono font-semibold text-[#222428] tabular-nums">
                Rate: {calcA.rate.toFixed(2)}× · {statsA.collisionsPerSec.toFixed(1)} coll/s
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="lab-a-conc" className="text-[#565A64]">
                    Concentration [A] &amp; [B]
                  </label>
                  <span className="font-mono text-[#222428] tabular-nums">
                    {condA.concA.toFixed(1)} M
                  </span>
                </div>
                <input
                  id="lab-a-conc"
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.1}
                  value={condA.concA}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeA({ ...condA, concA: v, concB: v });
                  }}
                  className="kinetix-slider slider-slate"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="lab-a-temp" className="text-[#565A64]">
                    Temperature
                  </label>
                  <span className="font-mono text-[#222428] tabular-nums">{condA.tempC}°C</span>
                </div>
                <input
                  id="lab-a-temp"
                  type="range"
                  min={0}
                  max={120}
                  step={2}
                  value={condA.tempC}
                  onChange={(e) =>
                    onChangeA({ ...condA, tempC: parseInt(e.target.value, 10) })
                  }
                  className="kinetix-slider slider-slate"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="lab-a-press" className="text-[#565A64]">
                    Gas Pressure (Volume Compression)
                  </label>
                  <span className="font-mono text-[#222428] tabular-nums">
                    {condA.pressureFactor.toFixed(1)} atm
                  </span>
                </div>
                <input
                  id="lab-a-press"
                  type="range"
                  min={1.0}
                  max={2.0}
                  step={0.1}
                  value={condA.pressureFactor}
                  onChange={(e) =>
                    onChangeA({ ...condA, pressureFactor: parseFloat(e.target.value) })
                  }
                  className="kinetix-slider slider-slate"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Condition B */}
        <div className="space-y-4">
          <ParticleCanvas
            mode="lab"
            concA={condB.concA}
            concB={condB.concB}
            tempC={condB.tempC}
            eaKj={condB.eaKj}
            pressureFactor={condB.pressureFactor}
            heightClass="h-[270px]"
            showControls={false}
            externalRunning={running}
            resetSignal={resetSignal}
            onStats={setStatsB}
            title="Condition B (Modified)"
            subtitle={`${condB.concA.toFixed(1)} M / ${condB.concB.toFixed(1)} M · ${condB.tempC}°C · ${condB.pressureFactor.toFixed(1)} atm`}
          />

          <div className="rounded-2xl border border-[#FDBA74] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#EFE8DE]">
              <span className="font-semibold text-[#D9510D]">Parameters — Condition B</span>
              <span className="font-mono font-semibold text-[#D9510D] tabular-nums">
                Rate: {calcB.rate.toFixed(2)}× · {statsB.collisionsPerSec.toFixed(1)} coll/s
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="lab-b-conc" className="text-[#565A64]">
                    Concentration [A] &amp; [B]
                  </label>
                  <span className="font-mono text-[#D9510D] tabular-nums">
                    {condB.concA.toFixed(1)} M
                  </span>
                </div>
                <input
                  id="lab-b-conc"
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.1}
                  value={condB.concA}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeB({ ...condB, concA: v, concB: v });
                  }}
                  className="kinetix-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="lab-b-temp" className="text-[#565A64]">
                    Temperature
                  </label>
                  <span className="font-mono text-[#D9510D] tabular-nums">{condB.tempC}°C</span>
                </div>
                <input
                  id="lab-b-temp"
                  type="range"
                  min={0}
                  max={120}
                  step={2}
                  value={condB.tempC}
                  onChange={(e) =>
                    onChangeB({ ...condB, tempC: parseInt(e.target.value, 10) })
                  }
                  className="kinetix-slider"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="lab-b-press" className="text-[#565A64]">
                    Gas Pressure (Volume Compression)
                  </label>
                  <span className="font-mono text-[#D9510D] tabular-nums">
                    {condB.pressureFactor.toFixed(1)} atm
                  </span>
                </div>
                <input
                  id="lab-b-press"
                  type="range"
                  min={1.0}
                  max={2.0}
                  step={0.1}
                  value={condB.pressureFactor}
                  onChange={(e) =>
                    onChangeB({ ...condB, pressureFactor: parseFloat(e.target.value) })
                  }
                  className="kinetix-slider"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Graphs */}
      <section>
        <LabComparisonChart condA={condA} condB={condB} />
      </section>

      {/* Experiment Summary */}
      <section className="rounded-2xl border border-[#E3DBD0] bg-[#F5EFE6]/70 p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="text-lg font-bold text-[#222428]">Experiment Summary</h2>
            <p className="text-sm text-[#565A64] leading-relaxed">{buildSummaryText()}</p>
          </div>
          <div className="shrink-0 bg-white rounded-xl border border-[#E3DBD0] px-5 py-3 text-center">
            <div className="text-xs text-[#787D88]">Faster condition</div>
            <div className="text-lg font-bold text-[#D9510D]">{fasterLabel}</div>
            {fasterLabel !== 'Equal' && (
              <div className="text-xs font-mono text-[#222428] tabular-nums">
                {ratio.toFixed(2)}× faster
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
