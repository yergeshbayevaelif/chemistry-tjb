import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { celsiusToKelvin } from '../data/chemistry';

export type SimulationMode = 'hero' | 'rate' | 'concentration' | 'temperature' | 'lab';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  species: 'A' | 'B' | 'C';
  speedScale: number; // intrinsic relative energy multiplier (Maxwell-Boltzmann spread)
  cooldown: number;
  bornAt: number;
}

interface CollisionBurst {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  successful: boolean;
}

export interface ParticleStats {
  totalCollisions: number;
  successfulCollisions: number;
  collisionsPerSec: number;
  ratePerSec: number;
  productCount: number;
  energeticFraction: number;
}

interface ParticleCanvasProps {
  mode: SimulationMode;
  concA: number; // mol/L (0.2 to 2.5)
  concB: number; // mol/L (0.2 to 2.5)
  tempC: number; // °C (-10 to 120)
  eaKj?: number; // kJ/mol (10 to 60)
  pressureFactor?: number; // 1.0 to 2.2 (compresses chamber width visually)
  orientationStrictness?: number; // 0.3 to 1.0 probability of right geometry
  heightClass?: string;
  showControls?: boolean;
  externalRunning?: boolean;
  resetSignal?: number;
  onStats?: (stats: ParticleStats) => void;
  title?: string;
  subtitle?: string;
}

function randomGaussian(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/**
 * Computes physical speed factor in pixels/second scaled from T (Kelvin).
 * Higher temperature increases average kinetic energy KE ~ T, so speed ~ sqrt(T).
 */
function baseSpeedFromTemp(tempC: number): number {
  const T = Math.max(200, celsiusToKelvin(tempC));
  return 56 * Math.pow(T / 298.15, 1.35);
}

/**
 * Assigns an energy score relative to Ea for visual + collision success realism.
 * At higher T or lower Ea, a significantly higher fraction of particles surpass Ea.
 */
function particleEnergyKj(speedNorm: number, tempC: number): number {
  const avgRT = 0.008314 * Math.max(200, celsiusToKelvin(tempC));
  // Pedagogical scale: 3/2 * RT scaled so Ea=25 kJ/mol clearly differentiates cold vs hot
  return speedNorm * speedNorm * avgRT * 4.2;
}

export function ParticleCanvas({
  mode,
  concA,
  concB,
  tempC,
  eaKj = 25,
  pressureFactor = 1.0,
  orientationStrictness = 0.65,
  heightClass = 'h-[300px]',
  showControls = true,
  externalRunning,
  resetSignal = 0,
  onStats,
  title,
  subtitle,
}: ParticleCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [internalRunning, setInternalRunning] = useState(true);
  const running = externalRunning !== undefined ? externalRunning : internalRunning;

  const [localStats, setLocalStats] = useState<ParticleStats>({
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionsPerSec: 0,
    ratePerSec: 0,
    productCount: 0,
    energeticFraction: 0,
  });

  // Live refs so animation loop responds instantly without restarting/flickering
  const propsRef = useRef({
    mode,
    concA,
    concB,
    tempC,
    eaKj,
    pressureFactor,
    orientationStrictness,
    running,
    onStats,
  });
  propsRef.current = {
    mode,
    concA,
    concB,
    tempC,
    eaKj,
    pressureFactor,
    orientationStrictness,
    running,
    onStats,
  };

  const simRef = useRef<{
    particles: Particle[];
    bursts: CollisionBurst[];
    totalCollisions: number;
    successfulCollisions: number;
    collisionTimestamps: number[];
    successTimestamps: number[];
    lastReport: number;
    width: number;
    height: number;
  }>({
    particles: [],
    bursts: [],
    totalCollisions: 0,
    successfulCollisions: 0,
    collisionTimestamps: [],
    successTimestamps: [],
    lastReport: 0,
    width: 600,
    height: 300,
  });

  const makeParticle = (
    species: 'A' | 'B',
    activeWidth: number,
    height: number,
    curTempC: number
  ): Particle => {
    const radius = species === 'A' ? 6.5 : 5.5;
    const speedMag = Math.max(0.45, Math.min(2.2, 1.0 + randomGaussian() * 0.36));
    const speed = baseSpeedFromTemp(curTempC) * speedMag;
    const angle = Math.random() * Math.PI * 2;
    return {
      x: radius + 8 + Math.random() * Math.max(20, activeWidth - 2 * radius - 16),
      y: radius + 8 + Math.random() * Math.max(20, height - 2 * radius - 16),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      species,
      speedScale: speedMag,
      cooldown: 0,
      bornAt: performance.now(),
    };
  };

  const resetParticles = () => {
    const sim = simRef.current;
    const { concA: cA, concB: cB, tempC: tC, pressureFactor: pF } = propsRef.current;
    const activeWidth = sim.width / Math.max(1, Math.min(2.2, pF));
    const targetA = Math.max(3, Math.round(cA * 18));
    const targetB = Math.max(3, Math.round(cB * 18));

    sim.particles = [];
    for (let i = 0; i < targetA; i++) {
      sim.particles.push(makeParticle('A', activeWidth, sim.height, tC));
    }
    for (let i = 0; i < targetB; i++) {
      sim.particles.push(makeParticle('B', activeWidth, sim.height, tC));
    }
    sim.bursts = [];
    sim.totalCollisions = 0;
    sim.successfulCollisions = 0;
    sim.collisionTimestamps = [];
    sim.successTimestamps = [];
    const emptyStats: ParticleStats = {
      totalCollisions: 0,
      successfulCollisions: 0,
      collisionsPerSec: 0,
      ratePerSec: 0,
      productCount: 0,
      energeticFraction: 0,
    };
    setLocalStats(emptyStats);
    propsRef.current.onStats?.(emptyStats);
  };

  // Trigger reset when parent increments resetSignal
  useEffect(() => {
    if (resetSignal > 0) {
      resetParticles();
    }
  }, [resetSignal]);

  // Adjust particle counts smoothly when concentration sliders change
  useEffect(() => {
    const sim = simRef.current;
    if (sim.width <= 0 || sim.particles.length === 0) return;
    const targetA = Math.max(3, Math.round(concA * 18));
    const targetB = Math.max(3, Math.round(concB * 18));
    const activeWidth = sim.width / Math.max(1, Math.min(2.2, pressureFactor));

    const currentA = sim.particles.filter((p) => p.species === 'A');
    const currentB = sim.particles.filter((p) => p.species === 'B');

    let next = [...sim.particles];

    if (currentA.length < targetA) {
      const addCount = targetA - currentA.length;
      for (let i = 0; i < addCount; i++) {
        next.push(makeParticle('A', activeWidth, sim.height, tempC));
      }
    } else if (currentA.length > targetA) {
      let toRemove = currentA.length - targetA;
      next = next.filter((p) => {
        if (p.species === 'A' && toRemove > 0) {
          toRemove -= 1;
          return false;
        }
        return true;
      });
    }

    if (currentB.length < targetB) {
      const addCount = targetB - currentB.length;
      for (let i = 0; i < addCount; i++) {
        next.push(makeParticle('B', activeWidth, sim.height, tempC));
      }
    } else if (currentB.length > targetB) {
      let toRemove = currentB.length - targetB;
      next = next.filter((p) => {
        if (p.species === 'B' && toRemove > 0) {
          toRemove -= 1;
          return false;
        }
        return true;
      });
    }

    sim.particles = next;
  }, [concA, concB, pressureFactor, tempC]);

  // Main animation & resize loop
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, rect.width);
      const h = Math.max(180, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      simRef.current.width = w;
      simRef.current.height = h;
      if (simRef.current.particles.length === 0) {
        resetParticles();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.035, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const sim = simRef.current;
      const p = propsRef.current;
      const width = sim.width;
      const height = sim.height;
      const compressedFactor = Math.max(1, Math.min(2.2, p.pressureFactor));
      const activeWidth = width / compressedFactor;
      const wallX = activeWidth;

      // Clear background with warm scientific beige-white tone
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#FAF6F0';
      ctx.fillRect(0, 0, width, height);

      // Subtle laboratory gridlines inside active chamber
      ctx.strokeStyle = 'rgba(217, 206, 192, 0.45)';
      ctx.lineWidth = 1;
      const gridStep = 36;
      for (let gx = gridStep; gx < activeWidth; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = gridStep; gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(activeWidth, gy);
        ctx.stroke();
      }

      // Draw piston compression area when pressureFactor > 1.02
      if (compressedFactor > 1.02) {
        ctx.fillStyle = '#EDE6DB';
        ctx.fillRect(wallX, 0, width - wallX, height);

        // Diagonal hatched piston graphic
        ctx.save();
        ctx.beginPath();
        ctx.rect(wallX, 0, width - wallX, height);
        ctx.clip();
        ctx.strokeStyle = 'rgba(130, 120, 108, 0.22)';
        ctx.lineWidth = 1.5;
        for (let hx = wallX - height; hx < width + height; hx += 14) {
          ctx.beginPath();
          ctx.moveTo(hx, 0);
          ctx.lineTo(hx + height, height);
          ctx.stroke();
        }
        ctx.restore();

        // Piston plunger bar
        ctx.fillStyle = '#3F434C';
        ctx.fillRect(wallX - 4, 0, 8, height);

        // Pressure arrow label
        if (width - wallX > 52) {
          ctx.fillStyle = '#565A64';
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`← ${compressedFactor.toFixed(1)}× P`, wallX + (width - wallX) / 2, height / 2 + 4);
        }
      }

      // Adjust speeds smoothly toward target temperature
      const targetBaseSpeed = baseSpeedFromTemp(p.tempC);

      if (p.running) {
        const particles = sim.particles;

        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const curSpeed = Math.hypot(pt.vx, pt.vy) || 1;
          const desiredSpeed = targetBaseSpeed * pt.speedScale;
          const blended = curSpeed + (desiredSpeed - curSpeed) * 0.14;
          pt.vx = (pt.vx / curSpeed) * blended;
          pt.vy = (pt.vy / curSpeed) * blended;

          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.cooldown > 0) pt.cooldown = Math.max(0, pt.cooldown - dt);

          // Wall bounce (respecting piston wallX)
          if (pt.x - pt.radius < 2) {
            pt.x = pt.radius + 2;
            pt.vx = Math.abs(pt.vx);
          } else if (pt.x + pt.radius > wallX - 4) {
            pt.x = wallX - 4 - pt.radius;
            pt.vx = -Math.abs(pt.vx);
          }
          if (pt.y - pt.radius < 2) {
            pt.y = pt.radius + 2;
            pt.vy = Math.abs(pt.vy);
          } else if (pt.y + pt.radius > height - 2) {
            pt.y = height - 2 - pt.radius;
            pt.vy = -Math.abs(pt.vy);
          }

          // Revert C product molecules back after a brief highlight to keep dynamic steady-state stream readable
          if (pt.species === 'C' && now - pt.bornAt > 2600 && p.mode !== 'rate') {
            pt.species = Math.random() > 0.5 ? 'A' : 'B';
            pt.radius = pt.species === 'A' ? 6.5 : 5.5;
          }
        }

        // Pairwise elastic collisions
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.radius + b.radius + 0.5;
            const distSq = dx * dx + dy * dy;

            if (distSq < minDist * minDist && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;

              // Separate overlap
              const overlap = (minDist - dist) / 2;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              // Relative velocity along normal
              const dvx = b.vx - a.vx;
              const dvy = b.vy - a.vy;
              const relNorm = dvx * nx + dvy * ny;

              if (relNorm < 0) {
                const impulse = relNorm;
                a.vx += impulse * nx;
                a.vy += impulse * ny;
                b.vx -= impulse * nx;
                b.vy -= impulse * ny;

                // Record A + B reactant collision
                const isABPair =
                  (a.species === 'A' && b.species === 'B') ||
                  (a.species === 'B' && b.species === 'A');

                if (isABPair && a.cooldown <= 0 && b.cooldown <= 0) {
                  a.cooldown = 0.22;
                  b.cooldown = 0.22;
                  sim.totalCollisions += 1;
                  sim.collisionTimestamps.push(now);

                  const combinedEnergy =
                    (particleEnergyKj(a.speedScale, p.tempC) +
                      particleEnergyKj(b.speedScale, p.tempC)) *
                    0.75;
                  const enoughEnergy = combinedEnergy >= p.eaKj;
                  const properOrientation = Math.random() <= p.orientationStrictness;
                  const isSuccess = enoughEnergy && properOrientation;

                  sim.bursts.push({
                    x: (a.x + b.x) / 2,
                    y: (a.y + b.y) / 2,
                    age: 0,
                    maxAge: isSuccess ? 0.55 : 0.28,
                    successful: isSuccess,
                  });

                  if (isSuccess) {
                    sim.successfulCollisions += 1;
                    sim.successTimestamps.push(now);

                    // Briefly mark one particle as a newly formed product C molecule
                    if (p.mode === 'rate' || p.mode === 'lab' || p.mode === 'hero' || p.mode === 'temperature' || p.mode === 'concentration') {
                      const target = a.species === 'A' ? a : b;
                      target.species = 'C';
                      target.radius = 8.2;
                      target.bornAt = now;
                      // In steady-state simulations, recycle shortly after so reactants never hit zero
                      if (p.mode === 'rate') {
                        window.setTimeout(() => {
                          target.species = Math.random() > 0.5 ? 'A' : 'B';
                          target.radius = target.species === 'A' ? 6.5 : 5.5;
                        }, 2400);
                      }
                    }
                  }
                }
              }
            }
          }
        }

        // Advance burst animations
        sim.bursts = sim.bursts.filter((burst) => {
          burst.age += dt;
          return burst.age < burst.maxAge;
        });

        // Keep burst list bounded
        if (sim.bursts.length > 45) {
          sim.bursts.splice(0, sim.bursts.length - 45);
        }
      }

      // Draw collision bursts
      for (const burst of sim.bursts) {
        const progress = burst.age / burst.maxAge;
        const alpha = 1 - progress;
        if (burst.successful) {
          const ringR = 7 + progress * 22;
          ctx.beginPath();
          ctx.arc(burst.x, burst.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(217, 81, 13, ${alpha * 0.9})`;
          ctx.lineWidth = 2.2 * (1 - progress * 0.5);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(burst.x, burst.y, 4 + progress * 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 186, 116, ${alpha * 0.55})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(burst.x, burst.y, 5 + progress * 9, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(86, 90, 100, ${alpha * 0.4})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // Draw subtle thermal motion streaks at higher temperatures
      if (p.tempC >= 45) {
        const streakAlpha = Math.min(0.28, (p.tempC - 40) / 260);
        for (const pt of sim.particles) {
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - pt.vx * 0.045, pt.y - pt.vy * 0.045);
          ctx.strokeStyle =
            pt.species === 'B' || particleEnergyKj(pt.speedScale, p.tempC) >= p.eaKj
              ? `rgba(217, 81, 13, ${streakAlpha})`
              : `rgba(56, 60, 68, ${streakAlpha * 0.6})`;
          ctx.lineWidth = pt.radius * 0.95;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // Draw particles
      let energeticCount = 0;
      let productCount = 0;
      for (const pt of sim.particles) {
        const energy = particleEnergyKj(pt.speedScale, p.tempC);
        const isHighEnergy = energy >= p.eaKj;
        if (isHighEnergy) energeticCount += 1;

        if (pt.species === 'C') {
          productCount += 1;
          // Newly formed product diatomic pair (amber + slate bonded)
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(Math.atan2(pt.vy, pt.vx));

          // Subtle glow
          ctx.beginPath();
          ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(217, 81, 13, 0.14)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(-4.2, 0, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = '#3F434C';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(4.2, 0, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = '#EA580C';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);

          if (p.mode === 'temperature') {
            // Color-code by kinetic energy relative to Ea in temperature mode
            ctx.fillStyle = isHighEnergy ? '#EA580C' : '#4B505A';
          } else {
            ctx.fillStyle = pt.species === 'A' ? '#363A42' : '#E85D1A';
          }
          ctx.fill();

          // Subtle crisp specular highlight for tactile scientific spheres
          ctx.beginPath();
          ctx.arc(pt.x - pt.radius * 0.3, pt.y - pt.radius * 0.3, pt.radius * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
          ctx.fill();

          if (p.mode === 'temperature' && isHighEnergy) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.radius + 2.5, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(234, 88, 12, 0.35)';
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        }
      }

      // Report live rolling 3-second rates every 220ms
      if (now - sim.lastReport > 220) {
        sim.lastReport = now;
        const windowMs = 3000;
        sim.collisionTimestamps = sim.collisionTimestamps.filter((t) => now - t < windowMs);
        sim.successTimestamps = sim.successTimestamps.filter((t) => now - t < windowMs);

        const nextStats: ParticleStats = {
          totalCollisions: sim.totalCollisions,
          successfulCollisions: sim.successfulCollisions,
          collisionsPerSec: sim.collisionTimestamps.length / (windowMs / 1000),
          ratePerSec: sim.successTimestamps.length / (windowMs / 1000),
          productCount,
          energeticFraction:
            sim.particles.length > 0 ? energeticCount / sim.particles.length : 0,
        };
        setLocalStats(nextStats);
        p.onStats?.(nextStats);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="flex flex-col rounded-2xl border border-[#E3DBD0] bg-white overflow-hidden">
      {(title || showControls) && (
        <div className="px-4 py-3 border-b border-[#E3DBD0] flex items-center justify-between gap-3 bg-[#FCFAF7]">
          <div className="min-w-0">
            {title && (
              <div className="text-sm font-semibold text-[#222428] truncate">{title}</div>
            )}
            {subtitle && (
              <div className="text-xs text-[#565A64] truncate">{subtitle}</div>
            )}
          </div>
          {showControls && (
            <div className="flex items-center gap-1.5 shrink-0">
              {externalRunning === undefined && (
                <button
                  type="button"
                  onClick={() => setInternalRunning((r) => !r)}
                  aria-label={running ? 'Pause simulation' : 'Play simulation'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E3DBD0] bg-white hover:bg-[#F5EFE6] text-[#222428] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {running ? 'Pause' : 'Play'}
                </button>
              )}
              <button
                type="button"
                onClick={resetParticles}
                aria-label="Reset simulation"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E3DBD0] bg-white hover:bg-[#F5EFE6] text-[#565A64] hover:text-[#222428] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          )}
        </div>
      )}

      <div ref={containerRef} className={`relative w-full ${heightClass}`}>
        <canvas
          ref={canvasRef}
          className="block w-full h-full"
          aria-label="Interactive particle collision simulation"
        />
      </div>

      {/* Compact unboxed legend + live readouts strip */}
      <div className="px-4 py-2.5 border-t border-[#E3DBD0] bg-[#FCFAF7] flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-[#565A64]">
        <div className="flex items-center gap-4">
          {mode === 'temperature' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4B505A]" aria-hidden="true" />
                <span>E &lt; Eₐ</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C]" aria-hidden="true" />
                <span>E ≥ Eₐ (reactive)</span>
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#363A42]" aria-hidden="true" />
                <span>Reactant A</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E85D1A]" aria-hidden="true" />
                <span>Reactant B</span>
              </span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center -space-x-1" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3F434C] ring-1 ring-white" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] ring-1 ring-white" />
            </span>
            <span>Product C</span>
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono tabular-nums text-[#222428]">
          <span>
            Collisions: <strong>{localStats.totalCollisions}</strong>
          </span>
          <span aria-hidden="true" className="text-[#C8BFAF]">
            ·
          </span>
          <span>
            Reactions: <strong className="text-[#D9510D]">{localStats.successfulCollisions}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
