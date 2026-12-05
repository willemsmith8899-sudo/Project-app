import { Menu, Sparkles } from 'lucide-react';
import { ActiveSectionView } from '../types/project';

interface TopBarProps {
  activeSection: ActiveSectionView;
  onSelectSection: (section: ActiveSectionView) => void;
  onOpenImportModal: () => void;
  onToggleMobileSidebar: () => void;
  hasActiveProject: boolean;
}

const NAV_ITEMS: Array<{ id: ActiveSectionView; label: string }> = [
  { id: 'all', label: 'All Sections' },
  { id: 'execution', label: "How It's Done" },
  { id: 'risks', label: 'What Can Go Wrong' },
  { id: 'science', label: 'Process & Science' },
];

export function TopBar({
  activeSection,
  onSelectSection,
  onOpenImportModal,
  onToggleMobileSidebar,
  hasActiveProject,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-slate-950/95 backdrop-blur border-b border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-8">
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Open project list"
          className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-slate-100 rounded-md hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection('all');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
        >
          Fieldbook
        </a>
      </div>

      <nav
        aria-label="Project sections"
        className="hidden md:flex items-center gap-6 text-sm font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={!hasActiveProject}
              onClick={() => onSelectSection(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-t ${
                !hasActiveProject
                  ? 'border-transparent text-slate-600 cursor-not-allowed'
                  : isActive
                    ? 'border-blue-500 text-slate-100'
                    : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-700'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenImportModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Import Gemini Chat</span>
        </button>
      </div>
    </header>
  );
}
