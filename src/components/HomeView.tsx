import { ArrowRight, CheckCircle2, Flame, FlaskConical, HelpCircle } from 'lucide-react';
import { CORE_TOPICS, type PageId } from '../data/chemistry';
import { ParticleCanvas } from './ParticleCanvas';
import { SmartImage } from './SmartImage';
import type { LearningProgress } from './ProgressDrawer';

interface HomeViewProps {
  onNavigate: (page: PageId) => void;
  progress: LearningProgress;
}

export function HomeView({ onNavigate, progress }: HomeViewProps) {
  const completedTopicsCount = Object.values(progress.completedTopics).filter(Boolean).length;

  return (
    <div>
      {/* Hero section — Balanced 2-column split with live collision simulation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#D9510D] tracking-wide mb-3">
              Interactive Chemistry · Chemical Kinetics
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[#222428] leading-[1.08] max-w-xl">
              Understanding Chemical Reaction Rates
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#565A64] leading-relaxed max-w-lg">
              Explore how concentration and temperature influence the speed of chemical reactions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('topic-rate')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D9510D] hover:bg-[#BF4306] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Start Learning
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#D8CEC0] bg-white hover:bg-[#F5EFE6] text-[#222428] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <FlaskConical className="w-4 h-4 text-[#D9510D]" />
                Open Virtual Lab
              </button>
            </div>

            {/* Quiet unboxed progress readout */}
            <div className="mt-8 pt-6 border-t border-[#E3DBD0] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#565A64]">
              <span className="tabular-nums">
                Topics completed:{' '}
                <strong className="text-[#222428] font-mono">{completedTopicsCount} / 3</strong>
              </span>
              <span aria-hidden="true" className="text-[#CFC6B9]">
                ·
              </span>
              <span className="tabular-nums">
                Quiz best:{' '}
                <strong className="text-[#222428] font-mono">
                  {progress.quizBestScore !== null
                    ? `${progress.quizBestScore}/${progress.quizTotal}`
                    : 'Not taken'}
                </strong>
              </span>
              <span aria-hidden="true" className="text-[#CFC6B9]">
                ·
              </span>
              <span>3 interactive simulations</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <ParticleCanvas
              mode="hero"
              concA={0.95}
              concB={0.95}
              tempC={35}
              eaKj={22}
              orientationStrictness={0.72}
              heightClass="h-[310px] sm:h-[340px]"
              title="Live Particle Collisions"
              subtitle="aA + bB → cC · Successful collisions form product pairs"
            />
          </div>
        </div>
      </section>

      {/* Three Core Topic Cards */}
      <section className="bg-[#F5EFE6]/70 border-y border-[#E3DBD0] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#222428]">
              Core Chemistry Topics
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#565A64]">
              Move step by step through visual explanations, live particle models, and interactive equations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {CORE_TOPICS.map((topic) => {
              const completed = progress.completedTopics[topic.id];
              return (
                <article
                  key={topic.id}
                  className="group bg-white rounded-2xl border border-[#E3DBD0] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9B89C]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EFE6]">
                    <SmartImage
                      src={topic.image}
                      alt={topic.imageAlt}
                      fallbackLabel={topic.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#787D88] mb-2">
                      <span>
                        {topic.number}. {topic.duration}
                      </span>
                      {completed && (
                        <span className="inline-flex items-center gap-1 text-[#D9510D] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-[#222428] leading-snug">
                      {topic.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-[#565A64] leading-relaxed flex-1">
                      {topic.shortDesc}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#EFE8DE] flex items-center justify-between gap-3">
                      <span className="font-math italic text-sm text-[#222428] truncate">
                        {topic.formulaLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(topic.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#222428] group-hover:bg-[#D9510D] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Explore Topic
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Secondary Learning Pathways */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('lab')}
            className="text-left p-6 rounded-2xl border border-[#E3DBD0] bg-white hover:border-[#D9510D] transition-colors group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <FlaskConical className="w-5 h-5 text-[#D9510D] mb-4" />
              <h3 className="text-lg font-bold text-[#222428] group-hover:text-[#D9510D] transition-colors">
                Virtual Chemistry Lab
              </h3>
              <p className="mt-2 text-sm text-[#565A64] leading-relaxed">
                Run two reaction chambers side by side, change concentration, temperature, and pressure, and compare the resulting rate graphs.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9510D]">
              Launch Lab <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="text-left p-6 rounded-2xl border border-[#E3DBD0] bg-white hover:border-[#D9510D] transition-colors group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <HelpCircle className="w-5 h-5 text-[#D9510D] mb-4" />
              <h3 className="text-lg font-bold text-[#222428] group-hover:text-[#D9510D] transition-colors">
                Practice &amp; Quiz
              </h3>
              <p className="mt-2 text-sm text-[#565A64] leading-relaxed">
                Test yourself on rate laws, collision frequency, activation energy, Arrhenius kinetics, and Van’t Hoff calculations with instant explanations.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9510D]">
              Take Quiz <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('applications')}
            className="text-left p-6 rounded-2xl border border-[#E3DBD0] bg-white hover:border-[#D9510D] transition-colors group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <Flame className="w-5 h-5 text-[#D9510D] mb-4" />
              <h3 className="text-lg font-bold text-[#222428] group-hover:text-[#D9510D] transition-colors">
                Real-Life Applications
              </h3>
              <p className="mt-2 text-sm text-[#565A64] leading-relaxed">
                See why food cooks faster in a pressure cooker, spoils faster in warm kitchens, and lasts longer inside a refrigerator.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9510D]">
              Explore Examples <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
