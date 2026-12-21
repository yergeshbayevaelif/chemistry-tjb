import { CheckCircle2, Circle, RotateCcw, X, ArrowRight } from 'lucide-react';
import type { PageId } from '../data/chemistry';

export interface LearningProgress {
  completedTopics: Record<'topic-rate' | 'topic-concentration' | 'topic-temperature', boolean>;
  labVisited: boolean;
  quizBestScore: number | null;
  quizTotal: number;
}

interface ProgressDrawerProps {
  open: boolean;
  onClose: () => void;
  progress: LearningProgress;
  onNavigate: (page: PageId) => void;
  onResetProgress: () => void;
}

export function ProgressDrawer({
  open,
  onClose,
  progress,
  onNavigate,
  onResetProgress,
}: ProgressDrawerProps) {
  if (!open) return null;

  const items: {
    id: PageId;
    title: string;
    detail: string;
    done: boolean;
  }[] = [
    {
      id: 'topic-rate',
      title: '01. Rate of Reaction',
      detail: 'Collision theory & rate law expression',
      done: progress.completedTopics['topic-rate'],
    },
    {
      id: 'topic-concentration',
      title: '02. Effect of Concentration',
      detail: 'Particle density & gas pressure',
      done: progress.completedTopics['topic-concentration'],
    },
    {
      id: 'topic-temperature',
      title: '03. Effect of Temperature',
      detail: 'Activation energy, Arrhenius & Van’t Hoff',
      done: progress.completedTopics['topic-temperature'],
    },
    {
      id: 'lab',
      title: 'Virtual Chemistry Lab',
      detail: 'Compare two experimental conditions',
      done: progress.labVisited,
    },
    {
      id: 'quiz',
      title: 'Practice Quiz',
      detail:
        progress.quizBestScore !== null
          ? `Best score: ${progress.quizBestScore} / ${progress.quizTotal}`
          : 'Not attempted yet',
      done: progress.quizBestScore !== null && progress.quizBestScore / progress.quizTotal >= 0.7,
    },
  ];

  const completedCount = items.filter((item) => item.done).length;
  const percent = Math.round((completedCount / items.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#222428]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Learning progress tracker"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FCFAF7] h-full shadow-2xl border-l border-[#E3DBD0] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E3DBD0] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#222428]">Learning Progress</h2>
            <p className="text-xs text-[#565A64] mt-0.5 tabular-nums">
              {completedCount} of {items.length} milestones completed · {percent}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close progress drawer"
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#565A64] hover:bg-[#F5EFE6] hover:text-[#222428] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-[#E3DBD0] bg-[#F5EFE6]/60">
          <div className="w-full h-2 rounded-full bg-[#E3DBD0] overflow-hidden">
            <div
              className="h-full bg-[#D9510D] rounded-full transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E3DBD0]">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onClose();
              }}
              className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
            >
              <div className="flex items-start gap-3">
                {item.done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#D9510D] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#A8A29E] shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-sm font-semibold text-[#222428] group-hover:text-[#D9510D] transition-colors">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#565A64] mt-0.5 tabular-nums">{item.detail}</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#787D88] group-hover:text-[#D9510D] group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-[#E3DBD0] flex items-center justify-between">
          <span className="text-xs text-[#565A64]">Saved automatically on this device</span>
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#565A64] hover:text-[#B91C1C] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        </div>
      </div>
    </div>
  );
}
