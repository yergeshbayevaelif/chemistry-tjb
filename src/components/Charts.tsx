import { useState } from 'react';
import {
  celsiusToKelvin,
  computeReactionRate,
  fractionAboveEa,
  maxwellBoltzmannPdf,
  R_GAS_CONSTANT,
} from '../data/chemistry';

interface ArrheniusCurveChartProps {
  tempC: number;
  eaKj: number;
}

export function ArrheniusCurveChart({ tempC, eaKj }: ArrheniusCurveChartProps) {
  const [hoverTemp, setHoverTemp] = useState<number | null>(null);

  const width = 520;
  const height = 240;
  const padL = 50;
  const padR = 20;
  const padT = 18;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const tMin = 0;
  const tMax = 100;

  const rateAt = (tc: number) =>
    Math.exp(-(eaKj * 1000) / (R_GAS_CONSTANT * celsiusToKelvin(tc))) /
    Math.exp(-(eaKj * 1000) / (R_GAS_CONSTANT * celsiusToKelvin(25)));

  const yMax = Math.max(rateAt(tMax) * 1.12, 2.0);
  const xScale = (tc: number) => padL + ((tc - tMin) / (tMax - tMin)) * plotW;
  const yScale = (val: number) => padT + plotH - (val / yMax) * plotH;

  const points: string[] = [];
  for (let tc = tMin; tc <= tMax; tc += 2) {
    points.push(`${xScale(tc).toFixed(1)},${yScale(rateAt(tc)).toFixed(1)}`);
  }

  const areaPoints = [
    `${xScale(tMin).toFixed(1)},${(padT + plotH).toFixed(1)}`,
    ...points,
    `${xScale(tMax).toFixed(1)},${(padT + plotH).toFixed(1)}`,
  ].join(' ');

  const activeT = hoverTemp !== null ? hoverTemp : tempC;
  const clampedT = Math.max(tMin, Math.min(tMax, activeT));
  const activeRate = rateAt(clampedT);
  const curRate = rateAt(Math.max(tMin, Math.min(tMax, tempC)));

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  const xTicks = [0, 20, 40, 60, 80, 100];

  const handleMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const tc = tMin + ((relX - padL) / plotW) * (tMax - tMin);
    if (tc >= tMin && tc <= tMax) setHoverTemp(Math.round(tc));
  };

  return (
    <div className="rounded-xl border border-[#E3DBD0] bg-white p-4">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <div>
          <h4 className="text-sm font-semibold text-[#222428]">
            Reaction Rate vs. Temperature
          </h4>
          <p className="text-xs text-[#565A64]">
            Normalized to 1.0× at 25°C (Eₐ = {eaKj} kJ/mol)
          </p>
        </div>
        <div className="text-right font-mono text-xs tabular-nums">
          <div className="text-[#D9510D] font-semibold">
            {activeRate >= 100 ? activeRate.toFixed(0) : activeRate.toFixed(2)}×
          </div>
          <div className="text-[#787D88]">at {clampedT}°C</div>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverTemp(null)}
        role="img"
        aria-label="Line chart showing exponential increase of reaction rate with temperature"
      >
        <defs>
          <linearGradient id="rateAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, i) => (
          <g key={i}>
            <line
              x1={padL}
              y1={yScale(tick)}
              x2={width - padR}
              y2={yScale(tick)}
              stroke="#EFE8DE"
              strokeWidth="1"
            />
            <text
              x={padL - 8}
              y={yScale(tick) + 4}
              textAnchor="end"
              className="fill-[#787D88] text-[10px] font-mono"
            >
              {tick >= 10 ? tick.toFixed(0) : tick.toFixed(1)}×
            </text>
          </g>
        ))}

        {xTicks.map((tc) => (
          <g key={tc}>
            <line
              x1={xScale(tc)}
              y1={padT + plotH}
              x2={xScale(tc)}
              y2={padT + plotH + 5}
              stroke="#CFC6B9"
              strokeWidth="1"
            />
            <text
              x={xScale(tc)}
              y={padT + plotH + 18}
              textAnchor="middle"
              className="fill-[#787D88] text-[10px] font-mono"
            >
              {tc}°C
            </text>
          </g>
        ))}

        <line
          x1={padL}
          y1={padT + plotH}
          x2={width - padR}
          y2={padT + plotH}
          stroke="#B8AEA0"
          strokeWidth="1.2"
        />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#B8AEA0" strokeWidth="1.2" />

        <polygon points={areaPoints} fill="url(#rateAreaGrad)" />
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke="#D9510D"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Reference point at 25°C */}
        <line
          x1={xScale(25)}
          y1={yScale(1)}
          x2={xScale(25)}
          y2={padT + plotH}
          stroke="#A8A29E"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <circle cx={xScale(25)} cy={yScale(1)} r="3.5" fill="#565A64" stroke="#fff" strokeWidth="1.5" />

        {/* Current temperature slider marker */}
        <line
          x1={xScale(Math.max(tMin, Math.min(tMax, tempC)))}
          y1={padT}
          x2={xScale(Math.max(tMin, Math.min(tMax, tempC)))}
          y2={padT + plotH}
          stroke="#D9510D"
          strokeDasharray="4 3"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <circle
          cx={xScale(Math.max(tMin, Math.min(tMax, tempC)))}
          cy={yScale(curRate)}
          r="6"
          fill="#D9510D"
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* Hover marker */}
        {hoverTemp !== null && (
          <circle
            cx={xScale(clampedT)}
            cy={yScale(activeRate)}
            r="4.5"
            fill="#222428"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        )}

        <text
          x={padL + plotW / 2}
          y={height - 4}
          textAnchor="middle"
          className="fill-[#565A64] text-[10px] font-medium"
        >
          Temperature (°C)
        </text>
      </svg>
    </div>
  );
}

interface EnergyDistributionChartProps {
  tempC: number;
  eaKj: number;
}

export function EnergyDistributionChart({ tempC, eaKj }: EnergyDistributionChartProps) {
  const width = 520;
  const height = 240;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const eMax = 40; // kJ/mol display domain
  const visualEa = Math.min(34, Math.max(6, eaKj * 0.48)); // scaled cleanly to match classroom curve
  const refTemp = 25;

  // Fixed yMax so students clearly see the peak flatten and shift right when heating
  const yMax = 0.24;
  const xScale = (e: number) => padL + (e / eMax) * plotW;
  const yScale = (density: number) => padT + plotH - Math.min(1, density / yMax) * plotH;

  // Compute curve with realistic visual spread (scaled temperature factor)
  const curvePdf = (e: number, tc: number) => maxwellBoltzmannPdf(e, (tc + 273.15) * 1.4 - 273.15);

  const curPts: string[] = [];
  const refPts: string[] = [];
  const shadedPts: string[] = [`${xScale(visualEa).toFixed(1)},${(padT + plotH).toFixed(1)}`];

  for (let e = 0; e <= eMax; e += 0.5) {
    const val = curvePdf(e, tempC);
    const refVal = curvePdf(e, refTemp);
    curPts.push(`${xScale(e).toFixed(1)},${yScale(val).toFixed(1)}`);
    refPts.push(`${xScale(e).toFixed(1)},${yScale(refVal).toFixed(1)}`);
    if (e >= visualEa) {
      shadedPts.push(`${xScale(e).toFixed(1)},${yScale(val).toFixed(1)}`);
    }
  }
  shadedPts.push(`${xScale(eMax).toFixed(1)},${(padT + plotH).toFixed(1)}`);

  const exactFrac = fractionAboveEa(eaKj * 0.48, (tempC + 273.15) * 1.4 - 273.15);

  return (
    <div className="rounded-xl border border-[#E3DBD0] bg-white p-4">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <div>
          <h4 className="text-sm font-semibold text-[#222428]">
            Kinetic Energy Distribution &amp; Eₐ
          </h4>
          <p className="text-xs text-[#565A64]">
            Shaded region: particles with enough energy to react
          </p>
        </div>
        <div className="text-right font-mono text-xs tabular-nums">
          <div className="text-[#D9510D] font-semibold">
            {(exactFrac * 100).toFixed(1)}%
          </div>
          <div className="text-[#787D88]">above Eₐ</div>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Maxwell-Boltzmann kinetic energy distribution showing shaded activation energy region"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
          <line
            key={i}
            x1={padL}
            y1={padT + plotH * f}
            x2={width - padR}
            y2={padT + plotH * f}
            stroke="#EFE8DE"
            strokeWidth="1"
          />
        ))}

        {/* Reference 25°C curve */}
        <polyline
          points={refPts.join(' ')}
          fill="none"
          stroke="#A8A29E"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Shaded region E >= Ea */}
        <polygon points={shadedPts.join(' ')} fill="#EA580C" fillOpacity="0.26" />

        {/* Current temperature curve */}
        <polyline
          points={curPts.join(' ')}
          fill="none"
          stroke="#222428"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Ea barrier vertical line */}
        <line
          x1={xScale(visualEa)}
          y1={padT}
          x2={xScale(visualEa)}
          y2={padT + plotH}
          stroke="#D9510D"
          strokeWidth="2"
        />
        <text
          x={Math.min(width - padR - 22, xScale(visualEa) + 6)}
          y={padT + 14}
          className="fill-[#D9510D] text-[11px] font-semibold font-math italic"
        >
          Eₐ barrier
        </text>

        {/* Axes */}
        <line
          x1={padL}
          y1={padT + plotH}
          x2={width - padR}
          y2={padT + plotH}
          stroke="#B8AEA0"
          strokeWidth="1.2"
        />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#B8AEA0" strokeWidth="1.2" />

        {[0, 10, 20, 30, 40].map((tick) => (
          <text
            key={tick}
            x={xScale(tick)}
            y={padT + plotH + 16}
            textAnchor="middle"
            className="fill-[#787D88] text-[10px] font-mono"
          >
            {tick}
          </text>
        ))}

        <text
          x={padL + plotW / 2}
          y={height - 4}
          textAnchor="middle"
          className="fill-[#565A64] text-[10px] font-medium"
        >
          Molecular Kinetic Energy (relative scale)
        </text>

        {/* Legend inside top-left clean space */}
        <g transform={`translate(${padL + 10}, ${padT + 6})`}>
          <line x1="0" y1="5" x2="16" y2="5" stroke="#222428" strokeWidth="2.2" />
          <text x="22" y="9" className="fill-[#222428] text-[10px] font-medium">
            {tempC}°C
          </text>
          <line x1="0" y1="20" x2="16" y2="20" stroke="#A8A29E" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="22" y="24" className="fill-[#787D88] text-[10px]">
            25°C ref
          </text>
        </g>
      </svg>
    </div>
  );
}

interface LabCondition {
  concA: number;
  concB: number;
  tempC: number;
  eaKj: number;
  pressureFactor: number;
}

interface LabComparisonChartProps {
  condA: LabCondition;
  condB: LabCondition;
}

export function LabComparisonChart({ condA, condB }: LabComparisonChartProps) {
  const rateA = computeReactionRate(condA).rate;
  const rateB = computeReactionRate(condB).rate;
  const maxRate = Math.max(rateA, rateB, 0.5);

  const width = 560;
  const height = 220;
  const padL = 50;
  const padR = 20;
  const padT = 18;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const tMax = 60; // seconds simulated reaction curve
  const buildProductCurve = (rateVal: number) => {
    const pts: string[] = [];
    // First-order approach to 100% completion based on rate
    const kVisual = Math.max(0.015, Math.min(0.45, rateVal * 0.045));
    for (let s = 0; s <= tMax; s += 2) {
      const yVal = 100 * (1 - Math.exp(-kVisual * s));
      const x = padL + (s / tMax) * plotW;
      const y = padT + plotH - (yVal / 100) * plotH;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Bar comparison of instantaneous relative rates */}
      <div className="rounded-xl border border-[#E3DBD0] bg-white p-5 flex flex-col justify-between">
        <div>
          <h4 className="text-sm font-semibold text-[#222428]">
            Relative Reaction Rate Comparison
          </h4>
          <p className="text-xs text-[#565A64] mt-0.5">
            Calculated from Rate = k(T) · [A] · [B] · P²
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <div className="flex items-baseline justify-between text-xs mb-1.5">
              <span className="font-semibold text-[#222428]">Condition A</span>
              <span className="font-mono font-semibold text-[#222428] tabular-nums">
                {rateA.toFixed(2)}× standard
              </span>
            </div>
            <div className="w-full h-7 rounded-lg bg-[#F5EFE6] overflow-hidden">
              <div
                className="h-full bg-[#363A42] rounded-lg transition-all duration-300"
                style={{ width: `${Math.max(4, (rateA / maxRate) * 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between text-xs mb-1.5">
              <span className="font-semibold text-[#D9510D]">Condition B</span>
              <span className="font-mono font-semibold text-[#D9510D] tabular-nums">
                {rateB.toFixed(2)}× standard
              </span>
            </div>
            <div className="w-full h-7 rounded-lg bg-[#F5EFE6] overflow-hidden">
              <div
                className="h-full bg-[#D9510D] rounded-lg transition-all duration-300"
                style={{ width: `${Math.max(4, (rateB / maxRate) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#EFE8DE] flex items-center justify-between text-xs text-[#565A64] font-mono tabular-nums">
          <span>Ratio (B / A):</span>
          <span className="font-semibold text-[#222428]">
            {rateA > 0 ? (rateB / rateA).toFixed(2) : '—'}×
          </span>
        </div>
      </div>

      {/* Product formation [C] over time curve */}
      <div className="rounded-xl border border-[#E3DBD0] bg-white p-5">
        <div className="flex items-baseline justify-between mb-2">
          <div>
            <h4 className="text-sm font-semibold text-[#222428]">
              Predicted Product Formation [C]
            </h4>
            <p className="text-xs text-[#565A64] mt-0.5">
              Percent reaction completion over 60 seconds
            </p>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Comparison graph of product formation over time for Condition A and Condition B"
        >
          {[0, 25, 50, 75, 100].map((pct) => {
            const y = padT + plotH - (pct / 100) * plotH;
            return (
              <g key={pct}>
                <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#EFE8DE" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#787D88] text-[10px] font-mono"
                >
                  {pct}%
                </text>
              </g>
            );
          })}

          {[0, 15, 30, 45, 60].map((sec) => {
            const x = padL + (sec / tMax) * plotW;
            return (
              <text
                key={sec}
                x={x}
                y={padT + plotH + 17}
                textAnchor="middle"
                className="fill-[#787D88] text-[10px] font-mono"
              >
                {sec}s
              </text>
            );
          })}

          <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke="#B8AEA0" strokeWidth="1.2" />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#B8AEA0" strokeWidth="1.2" />

          <polyline
            points={buildProductCurve(rateA)}
            fill="none"
            stroke="#363A42"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polyline
            points={buildProductCurve(rateB)}
            fill="none"
            stroke="#D9510D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          <g transform={`translate(${width - padR - 165}, ${padT + 14})`}>
            <line x1="0" y1="0" x2="18" y2="0" stroke="#363A42" strokeWidth="2.5" />
            <text x="24" y="4" className="fill-[#222428] text-[10px] font-medium">
              Cond. A
            </text>
            <line x1="78" y1="0" x2="96" y2="0" stroke="#D9510D" strokeWidth="2.5" />
            <text x="102" y="4" className="fill-[#D9510D] text-[10px] font-medium">
              Cond. B
            </text>
          </g>

          <text
            x={padL + plotW / 2}
            y={height - 4}
            textAnchor="middle"
            className="fill-[#565A64] text-[10px] font-medium"
          >
            Time (seconds)
          </text>
        </svg>
      </div>
    </div>
  );
}
