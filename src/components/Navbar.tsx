import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageId } from '../data/chemistry';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  completedCount: number;
  totalItems: number;
  onOpenProgress: () => void;
}

const NAV_ITEMS: { label: string; page: PageId; match: PageId[] }[] = [
  { label: 'Home', page: 'home', match: ['home'] },
  {
    label: 'Topics',
    page: 'topic-rate',
    match: ['topic-rate', 'topic-concentration', 'topic-temperature'],
  },
  { label: 'Virtual Lab', page: 'lab', match: ['lab'] },
  { label: 'Quiz', page: 'quiz', match: ['quiz'] },
  { label: 'Applications', page: 'applications', match: ['applications'] },
];

export function Navbar({
  currentPage,
  onNavigate,
  completedCount,
  totalItems,
  onOpenProgress,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FCFAF7]/92 backdrop-blur-md border-b border-[#E3DBD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-xl font-bold tracking-tight text-[#222428] hover:text-[#D9510D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Kinetix
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match.includes(currentPage);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(item.page)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#222428] font-semibold'
                    : 'text-[#565A64] hover:text-[#222428]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-[#D9510D] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProgress}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#222428] hover:bg-[#D9510D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <span>Progress</span>
            <span className="text-[#FDBA74] font-mono">
              {completedCount}/{totalItems}
            </span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#222428] hover:bg-[#F5EFE6] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E3DBD0] bg-[#FCFAF7]">
          <nav
            aria-label="Mobile navigation"
            className="px-4 py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.match.includes(currentPage);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelect(item.page)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFF1E6] text-[#9A3412] font-semibold'
                      : 'text-[#565A64] hover:bg-[#F5EFE6] hover:text-[#222428]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenProgress();
              }}
              className="mt-2 w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#222428] cursor-pointer"
            >
              <span>Learning Progress</span>
              <span className="font-mono text-[#FDBA74] tabular-nums">
                {completedCount}/{totalItems}
              </span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
