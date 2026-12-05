import { ChevronDown, ChevronUp, Edit3, FileText, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ActiveSectionView, ProjectRecord } from '../types/project';
import { todayIsoDate } from '../utils/projectStorage';
import { ExecutionSection } from './ExecutionSection';
import { RisksSection } from './RisksSection';
import { ScienceSection } from './ScienceSection';

interface ProjectWorkspaceProps {
  project: ProjectRecord;
  activeSection: ActiveSectionView;
  onSelectSection: (section: ActiveSectionView) => void;
  onUpdateProject: (updated: ProjectRecord) => void;
  onDeleteProject: (id: string) => void;
  onEnrichFromGemini: () => void;
}

const SECTION_TABS: Array<{ id: ActiveSectionView; label: string }> = [
  { id: 'all', label: 'All 3 Sections' },
  { id: 'execution', label: '01. How It Is Done' },
  { id: 'risks', label: '02. What Can Go Wrong' },
  { id: 'science', label: '03. Process & Science' },
];

export function ProjectWorkspace({
  project,
  activeSection,
  onSelectSection,
  onUpdateProject,
  onDeleteProject,
  onEnrichFromGemini,
}: ProjectWorkspaceProps) {
  const [editingHeader, setEditingHeader] = useState(false);
  const [titleDraft, setTitleDraft] = useState(project.title);
  const [categoryDraft, setCategoryDraft] = useState(project.category);
  const [summaryDraft, setSummaryDraft] = useState(project.summary);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showExcerpt, setShowExcerpt] = useState(false);

  useEffect(() => {
    setEditingHeader(false);
    setConfirmDelete(false);
    setShowExcerpt(false);
    setTitleDraft(project.title);
    setCategoryDraft(project.category);
    setSummaryDraft(project.summary);
  }, [project.id, project.title, project.category, project.summary]);

  const completedSteps = project.execution.steps.filter((s) => s.completed).length;
  const totalSteps = project.execution.steps.length;

  const handleSaveHeader = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleDraft.trim()) return;
    onUpdateProject({
      ...project,
      title: titleDraft.trim(),
      category: categoryDraft.trim() || 'General',
      summary: summaryDraft.trim(),
      updatedAt: todayIsoDate(),
    });
    setEditingHeader(false);
  };

  const updateProjectWithTimestamp = (updated: ProjectRecord) => {
    onUpdateProject({
      ...updated,
      updatedAt: todayIsoDate(),
    });
  };

  return (
    <div id="top" className="max-w-5xl mx-auto px-5 py-8 md:px-10 space-y-8">
      {/* Project Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
            <span className="font-sans font-medium text-slate-200">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {project.updatedAt}</span>
            <span aria-hidden="true">·</span>
            <span>
              {completedSteps}/{totalSteps} steps complete
            </span>
            {project.sourceLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{project.sourceLabel}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEnrichFromGemini}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-300 bg-blue-950/70 border border-blue-800/60 hover:bg-blue-900/70 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Enrich from Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setEditingHeader((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-400" />
              <span>Edit Info</span>
            </button>

            {confirmDelete ? (
              <div className="inline-flex items-center gap-1.5 bg-red-950/70 border border-red-800/70 rounded-md px-2 py-1">
                <span className="text-xs font-medium text-red-300">Delete?</span>
                <button
                  type="button"
                  onClick={() => onDeleteProject(project.id)}
                  className="px-2 py-0.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-1.5 py-0.5 text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete project"
                className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-900 border border-slate-800 hover:border-red-800/70 rounded-md transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {editingHeader ? (
          <form
            onSubmit={handleSaveHeader}
            className="bg-slate-900 border border-blue-500/40 rounded-xl p-5 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Discipline / Category
                </label>
                <input
                  type="text"
                  value={categoryDraft}
                  onChange={(e) => setCategoryDraft(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Summary</label>
              <textarea
                rows={2}
                value={summaryDraft}
                onChange={(e) => setSummaryDraft(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
              >
                Save Details
              </button>
              <button
                type="button"
                onClick={() => setEditingHeader(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2">
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-balance max-w-3xl">
              {project.title}
            </h1>
            {project.summary && (
              <p className="text-base leading-relaxed text-slate-300 max-w-3xl">
                {project.summary}
              </p>
            )}
          </div>
        )}

        {/* Section Filter Bar */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Project divisions"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg"
          >
            {SECTION_TABS.map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onSelectSection(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-800 text-slate-50'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {project.sourceExcerpt && (
            <button
              type="button"
              onClick={() => setShowExcerpt((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Source Chat Excerpt</span>
              {showExcerpt ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {showExcerpt && project.sourceExcerpt && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h3 className="text-xs font-semibold text-slate-400 mb-2">
              Imported Conversation Excerpt
            </h3>
            <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
              {project.sourceExcerpt}
            </pre>
          </div>
        )}
      </header>

      {/* Main Three Sections */}
      <div className="space-y-12 pb-16">
        {(activeSection === 'all' || activeSection === 'execution') && (
          <ExecutionSection project={project} onUpdateProject={updateProjectWithTimestamp} />
        )}

        {(activeSection === 'all' || activeSection === 'risks') && (
          <RisksSection project={project} onUpdateProject={updateProjectWithTimestamp} />
        )}

        {(activeSection === 'all' || activeSection === 'science') && (
          <ScienceSection project={project} onUpdateProject={updateProjectWithTimestamp} />
        )}
      </div>
    </div>
  );
}
