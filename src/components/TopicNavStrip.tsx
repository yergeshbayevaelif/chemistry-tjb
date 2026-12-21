import { CheckCircle2 } from 'lucide-react';
import { CORE_TOPICS, type PageId } from '../data/chemistry';
import type { LearningProgress } from './ProgressDrawer';

interface TopicNavStripProps {
  currentPage: 'topic-rate' | 'topic-concentration' | 'topic-temperature';
  onNavigate: (page: PageId) => void;
  progress: LearningProgress;
}

export function TopicNavStrip({ currentPage, onNavigate, progress }: TopicNavStripProps) {
  return (
    <div className="border-b border-[#E3DBD0] bg-[#F5EFE6]/55">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        {CORE_TOPICS.map((topic) => {
          const active = currentPage === topic.id;
          const completed = progress.completedTopics[topic.id];
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onNavigate(topic.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-[#222428] shadow-sm font-semibold'
                  : 'text-[#565A64] hover:text-[#222428] hover:bg-white/60'
              }`}
            >
              <span className="font-mono text-[#D9510D]">{topic.number}</span>
              <span>{topic.title}</span>
              {completed && <CheckCircle2 className="w-3.5 h-3.5 text-[#D9510D]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
