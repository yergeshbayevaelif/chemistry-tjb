import { useEffect, useState } from 'react';
import { QUIZ_QUESTIONS, type ApplicationExample, type PageId } from './data/chemistry';
import { Navbar } from './components/Navbar';
import { ProgressDrawer, type LearningProgress } from './components/ProgressDrawer';
import { HomeView } from './components/HomeView';
import { TopicRateView } from './components/TopicRateView';
import { TopicConcentrationView } from './components/TopicConcentrationView';
import { TopicTemperatureView } from './components/TopicTemperatureView';
import {
  DEFAULT_COND_A,
  DEFAULT_COND_B,
  VirtualLabView,
  type LabConditionState,
} from './components/VirtualLabView';
import { QuizView } from './components/QuizView';
import { ApplicationsView } from './components/ApplicationsView';

const STORAGE_KEY = 'kinetix_progress_v1';

const INITIAL_PROGRESS: LearningProgress = {
  completedTopics: {
    'topic-rate': false,
    'topic-concentration': false,
    'topic-temperature': false,
  },
  labVisited: false,
  quizBestScore: null,
  quizTotal: QUIZ_QUESTIONS.length,
};

function loadProgress(): LearningProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      completedTopics: {
        'topic-rate': Boolean(parsed.completedTopics?.['topic-rate']),
        'topic-concentration': Boolean(parsed.completedTopics?.['topic-concentration']),
        'topic-temperature': Boolean(parsed.completedTopics?.['topic-temperature']),
      },
      labVisited: Boolean(parsed.labVisited),
      quizBestScore: typeof parsed.quizBestScore === 'number' ? parsed.quizBestScore : null,
      quizTotal: QUIZ_QUESTIONS.length,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [progress, setProgress] = useState<LearningProgress>(loadProgress);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [labCondA, setLabCondA] = useState<LabConditionState>(DEFAULT_COND_A);
  const [labCondB, setLabCondB] = useState<LabConditionState>(DEFAULT_COND_B);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [progress]);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    if (page === 'lab') {
      setProgress((prev) => ({ ...prev, labVisited: true }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTopicComplete = (
    topicId: 'topic-rate' | 'topic-concentration' | 'topic-temperature'
  ) => {
    setProgress((prev) => ({
      ...prev,
      completedTopics: {
        ...prev.completedTopics,
        [topicId]: !prev.completedTopics[topicId],
      },
    }));
  };

  const handleFinishQuiz = (score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizTotal: total,
      quizBestScore:
        prev.quizBestScore === null ? score : Math.max(prev.quizBestScore, score),
    }));
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleLoadInLab = (app: ApplicationExample) => {
    setLabCondA({ ...app.labPreset });
    setLabCondB({ ...app.comparePreset });
    handleNavigate('lab');
  };

  const completedCount =
    Object.values(progress.completedTopics).filter(Boolean).length +
    (progress.labVisited ? 1 : 0) +
    (progress.quizBestScore !== null && progress.quizBestScore / progress.quizTotal >= 0.7 ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF7] text-[#222428]">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        completedCount={completedCount}
        totalItems={5}
        onOpenProgress={() => setDrawerOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomeView onNavigate={handleNavigate} progress={progress} />
        )}
        {currentPage === 'topic-rate' && (
          <TopicRateView
            onNavigate={handleNavigate}
            progress={progress}
            onToggleComplete={handleToggleTopicComplete}
          />
        )}
        {currentPage === 'topic-concentration' && (
          <TopicConcentrationView
            onNavigate={handleNavigate}
            progress={progress}
            onToggleComplete={handleToggleTopicComplete}
          />
        )}
        {currentPage === 'topic-temperature' && (
          <TopicTemperatureView
            onNavigate={handleNavigate}
            progress={progress}
            onToggleComplete={handleToggleTopicComplete}
          />
        )}
        {currentPage === 'lab' && (
          <VirtualLabView
            condA={labCondA}
            condB={labCondB}
            onChangeA={setLabCondA}
            onChangeB={setLabCondB}
            onReset={() => {
              setLabCondA(DEFAULT_COND_A);
              setLabCondB(DEFAULT_COND_B);
            }}
          />
        )}
        {currentPage === 'quiz' && (
          <QuizView bestScore={progress.quizBestScore} onFinishQuiz={handleFinishQuiz} />
        )}
        {currentPage === 'applications' && (
          <ApplicationsView onLoadInLab={handleLoadInLab} />
        )}
      </main>

      <footer className="border-t border-[#E3DBD0] bg-[#FCFAF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#565A64]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm text-[#222428]">Kinetix</span>
            <span aria-hidden="true" className="text-[#CFC6B9]">
              ·
            </span>
            <span>Interactive Chemical Kinetics Learning Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('topic-rate')}
              className="hover:text-[#222428] transition-colors cursor-pointer"
            >
              Rate of Reaction
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('topic-concentration')}
              className="hover:text-[#222428] transition-colors cursor-pointer"
            >
              Concentration
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('topic-temperature')}
              className="hover:text-[#222428] transition-colors cursor-pointer"
            >
              Temperature
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('lab')}
              className="hover:text-[#222428] transition-colors cursor-pointer"
            >
              Virtual Lab
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('quiz')}
              className="hover:text-[#222428] transition-colors cursor-pointer"
            >
              Quiz
            </button>
          </div>
        </div>
      </footer>

      <ProgressDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        progress={progress}
        onNavigate={handleNavigate}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
