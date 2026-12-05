import { Download, FolderPlus, Search, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { ProjectRecord } from '../types/project';

interface ProjectSidebarProps {
  projects: ProjectRecord[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onOpenNewProject: () => void;
  onExportBackup: () => void;
  onRestoreBackup: (projects: ProjectRecord[]) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function ProjectSidebar({
  projects,
  activeProjectId,
  onSelectProject,
  onOpenNewProject,
  onExportBackup,
  onRestoreBackup,
  isOpenMobile,
  onCloseMobile,
}: ProjectSidebarProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))];

  const filtered = projects.filter((project) => {
    const matchesCategory = selectedCategory === 'All' || project.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.category.toLowerCase().includes(q) ||
      project.summary.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const handleBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        onRestoreBackup(parsed as ProjectRecord[]);
      } else {
        setRestoreError('Backup file must contain a JSON array of projects.');
      }
    } catch {
      setRestoreError('Could not read that JSON backup file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900/80 border-r border-slate-800 w-72">
      <div className="p-4 border-b border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold tracking-wide text-slate-400">
            Projects ({projects.length})
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-100 bg-slate-800 border border-slate-700 hover:border-slate-600 hover:bg-slate-700/80 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <FolderPlus className="w-3.5 h-3.5 text-blue-400" />
              <span>New Project</span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-100 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects..."
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-950 border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        {categories.length > 2 && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="category-filter" className="sr-only">
              Category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-medium bg-slate-950 border border-slate-800 rounded-md text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Disciplines' : cat}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-slate-500">No matching projects found.</p>
          </div>
        ) : (
          filtered.map((project) => {
            const isSelected = project.id === activeProjectId;
            const completedSteps = project.execution.steps.filter((s) => s.completed).length;
            const totalSteps = project.execution.steps.length;
            const totalRisks = project.risks.items.length;

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  onSelectProject(project.id);
                  onCloseMobile();
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected
                    ? 'bg-slate-800/90 border border-slate-700 text-slate-50'
                    : 'border border-transparent text-slate-300 hover:bg-slate-800/40 hover:text-slate-100'
                }`}
              >
                <div className="text-sm font-semibold leading-snug line-clamp-2">
                  {project.title}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 font-mono tabular-nums truncate">
                  <span className="font-sans truncate max-w-[110px]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {completedSteps}/{totalSteps} steps
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{totalRisks} risks</span>
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-slate-800 bg-slate-900 space-y-2">
        {restoreError && <p className="text-xs text-red-400">{restoreError}</p>}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 hover:bg-slate-700/80 rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 hover:bg-slate-700/80 rounded-md transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-slate-400" />
            <span>Restore</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleBackupFile}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-[calc(100vh-3.5rem)] sticky top-14">
        {sidebarContent}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
