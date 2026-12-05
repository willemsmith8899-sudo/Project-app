import { Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProjectRecord } from '../types/project';
import { createBlankProject } from '../utils/projectStorage';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (project: ProjectRecord) => void;
  onSwitchToGeminiImport: () => void;
}

export function NewProjectModal({
  isOpen,
  onClose,
  onCreateProject,
  onSwitchToGeminiImport,
}: NewProjectModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [summary, setSummary] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = createBlankProject({ title, category, summary });
    onCreateProject(created);
    setTitle('');
    setCategory('');
    setSummary('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-title"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 id="new-project-title" className="font-display text-lg font-semibold text-slate-50">
            Create New Project
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="np-title" className="block text-xs font-semibold text-slate-300 mb-1">
              Project Name
            </label>
            <input
              id="np-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Desktop Vacuum Degassing Chamber"
              className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="np-category" className="block text-xs font-semibold text-slate-300 mb-1">
              Discipline / Category
            </label>
            <input
              id="np-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Woodworking, Electronics, Chemistry, Software"
              className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="np-summary" className="block text-xs font-semibold text-slate-300 mb-1">
              Brief Overview
            </label>
            <textarea
              id="np-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What are you building or testing?"
              className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToGeminiImport();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Or import from Gemini chat instead</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
              >
                Create Project
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
