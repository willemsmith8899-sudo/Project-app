/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FolderPlus, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GeminiImportModal } from './components/GeminiImportModal';
import { NewProjectModal } from './components/NewProjectModal';
import { ProjectSidebar } from './components/ProjectSidebar';
import { ProjectWorkspace } from './components/ProjectWorkspace';
import { TopBar } from './components/TopBar';
import { ActiveSectionView, ProjectRecord } from './types/project';
import {
  downloadProjectsJson,
  loadInitialProjects,
  persistProjects,
} from './utils/projectStorage';

export default function App() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<ActiveSectionView>('all');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importModalMode, setImportModalMode] = useState<'create' | 'enrich'>('create');
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadInitialProjects().then((initial) => {
      if (!active) return;
      setProjects(initial);
      setActiveProjectId(initial[0]?.id ?? null);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const syncProjects = (next: ProjectRecord[]) => {
    setProjects(next);
    persistProjects(next);
  };

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  const handleUpdateProject = (updated: ProjectRecord) => {
    const next = projects.map((p) => (p.id === updated.id ? updated : p));
    syncProjects(next);
  };

  const handleDeleteProject = (id: string) => {
    const next = projects.filter((p) => p.id !== id);
    syncProjects(next);
    if (activeProjectId === id) {
      setActiveProjectId(next[0]?.id ?? null);
    }
  };

  const handleCreateProject = (created: ProjectRecord) => {
    const next = [created, ...projects];
    syncProjects(next);
    setActiveProjectId(created.id);
    setActiveSection('all');
  };

  const handleSaveGeminiImport = (project: ProjectRecord, mode: 'create' | 'enrich') => {
    if (mode === 'enrich') {
      const next = projects.map((p) => (p.id === project.id ? project : p));
      syncProjects(next);
      setActiveProjectId(project.id);
    } else {
      const next = [project, ...projects];
      syncProjects(next);
      setActiveProjectId(project.id);
    }
    setActiveSection('all');
  };

  const handleRestoreBackup = (restored: ProjectRecord[]) => {
    syncProjects(restored);
    setActiveProjectId(restored[0]?.id ?? null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenImportModal={() => {
          setImportModalMode('create');
          setImportModalOpen(true);
        }}
        onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
        hasActiveProject={Boolean(activeProject)}
      />

      <div className="flex-1 flex min-h-0">
        <ProjectSidebar
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={(id) => {
            setActiveProjectId(id);
            setActiveSection('all');
          }}
          onOpenNewProject={() => setNewProjectModalOpen(true)}
          onExportBackup={() => downloadProjectsJson(projects)}
          onRestoreBackup={handleRestoreBackup}
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 overflow-y-auto bg-slate-950">
          {!isLoaded ? (
            <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
              <div className="h-5 w-48 bg-slate-800 rounded animate-pulse" />
              <div className="h-10 w-2/3 bg-slate-800 rounded animate-pulse" />
              <div className="h-36 w-full bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
              <div className="h-48 w-full bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
            </div>
          ) : activeProject ? (
            <ProjectWorkspace
              project={activeProject}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onEnrichFromGemini={() => {
                setImportModalMode('enrich');
                setImportModalOpen(true);
              }}
            />
          ) : (
            <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-5">
              <h1 className="font-display text-2xl font-bold text-slate-100">
                Your Project Fieldbook is Empty
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                Start a blank project with structured Execution Steps, Failure Safeguards, and
                Science explanations—or import an existing Gemini conversation directly.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setImportModalMode('create');
                    setImportModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Import Gemini Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewProjectModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-200 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <FolderPlus className="w-4 h-4 text-slate-400" />
                  <span>Create Blank Project</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <GeminiImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        activeProject={activeProject}
        initialMode={importModalMode}
        onSaveProject={handleSaveGeminiImport}
      />

      <NewProjectModal
        isOpen={newProjectModalOpen}
        onClose={() => setNewProjectModalOpen(false)}
        onCreateProject={handleCreateProject}
        onSwitchToGeminiImport={() => {
          setImportModalMode('create');
          setImportModalOpen(true);
        }}
      />
    </div>
  );
}
