import { Check, Edit3, Plus, Trash2, Wrench } from 'lucide-react';
import { useState } from 'react';
import { ExecutionStep, ProjectRecord } from '../types/project';
import { makeId } from '../utils/projectStorage';

interface ExecutionSectionProps {
  project: ProjectRecord;
  onUpdateProject: (updated: ProjectRecord) => void;
}

export function ExecutionSection({ project, onUpdateProject }: ExecutionSectionProps) {
  const [editingOverview, setEditingOverview] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState(project.execution.overview);

  const [newMaterial, setNewMaterial] = useState('');
  const [addingStep, setAddingStep] = useState(false);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [stepDraft, setStepDraft] = useState({
    phase: '',
    title: '',
    duration: '',
    details: '',
  });

  const { execution } = project;
  const completedCount = execution.steps.filter((s) => s.completed).length;

  const saveOverview = () => {
    onUpdateProject({
      ...project,
      execution: { ...execution, overview: overviewDraft.trim() },
    });
    setEditingOverview(false);
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const item = newMaterial.trim();
    if (!item) return;
    onUpdateProject({
      ...project,
      execution: {
        ...execution,
        materials: [...execution.materials, item],
      },
    });
    setNewMaterial('');
  };

  const handleRemoveMaterial = (index: number) => {
    onUpdateProject({
      ...project,
      execution: {
        ...execution,
        materials: execution.materials.filter((_, i) => i !== index),
      },
    });
  };

  const toggleStep = (stepId: string) => {
    onUpdateProject({
      ...project,
      execution: {
        ...execution,
        steps: execution.steps.map((s) =>
          s.id === stepId ? { ...s, completed: !s.completed } : s,
        ),
      },
    });
  };

  const startNewStep = () => {
    setEditingStepId(null);
    setStepDraft({ phase: 'Build', title: '', duration: '1 hour', details: '' });
    setAddingStep(true);
  };

  const startEditStep = (step: ExecutionStep) => {
    setAddingStep(false);
    setEditingStepId(step.id);
    setStepDraft({
      phase: step.phase,
      title: step.title,
      duration: step.duration,
      details: step.details,
    });
  };

  const saveStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepDraft.title.trim()) return;

    if (editingStepId) {
      onUpdateProject({
        ...project,
        execution: {
          ...execution,
          steps: execution.steps.map((s) =>
            s.id === editingStepId
              ? {
                  ...s,
                  phase: stepDraft.phase.trim() || 'Execution',
                  title: stepDraft.title.trim(),
                  duration: stepDraft.duration.trim() || 'Varies',
                  details: stepDraft.details.trim(),
                }
              : s,
          ),
        },
      });
      setEditingStepId(null);
    } else {
      const nextStep: ExecutionStep = {
        id: makeId('step'),
        phase: stepDraft.phase.trim() || 'Execution',
        title: stepDraft.title.trim(),
        duration: stepDraft.duration.trim() || 'Varies',
        details: stepDraft.details.trim(),
        completed: false,
      };
      onUpdateProject({
        ...project,
        execution: {
          ...execution,
          steps: [...execution.steps, nextStep],
        },
      });
      setAddingStep(false);
    }
  };

  const deleteStep = (stepId: string) => {
    onUpdateProject({
      ...project,
      execution: {
        ...execution,
        steps: execution.steps.filter((s) => s.id !== stepId),
      },
    });
  };

  return (
    <section aria-labelledby="section-execution-heading" className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <p className="text-xs font-mono tabular-nums text-blue-400 font-medium">
            Section 01 · Execution Plan
          </p>
          <h2
            id="section-execution-heading"
            className="font-display text-2xl font-semibold text-slate-50 mt-1"
          >
            How the Project Will Be Done
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400 font-mono tabular-nums">
          <span>
            {completedCount} of {execution.steps.length} steps done
          </span>
          <button
            type="button"
            onClick={startNewStep}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-sans text-xs font-semibold text-slate-100 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-blue-400" />
            <span>Add Step</span>
          </button>
        </div>
      </div>

      {/* Overview block */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-xs font-semibold text-slate-400 mb-1.5">Approach Overview</h3>
            {editingOverview ? (
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={overviewDraft}
                  onChange={(e) => setOverviewDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveOverview}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverviewDraft(execution.overview);
                      setEditingOverview(false);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-slate-300 max-w-3xl">
                {execution.overview || 'No execution overview added yet.'}
              </p>
            )}
          </div>
          {!editingOverview && (
            <button
              type="button"
              onClick={() => {
                setOverviewDraft(execution.overview);
                setEditingOverview(true);
              }}
              aria-label="Edit execution overview"
              className="p-1.5 text-slate-500 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Materials & Tools */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Wrench className="w-4 h-4 text-slate-400" />
            <span>Tools, Materials & Prerequisites</span>
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {execution.materials.length} items
          </span>
        </div>

        {execution.materials.length > 0 ? (
          <ul className="divide-y divide-slate-800/80 border-t border-slate-800/80">
            {execution.materials.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="py-2.5 flex items-center justify-between gap-4 text-sm text-slate-300"
              >
                <span className="flex items-baseline gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveMaterial(idx)}
                  aria-label={`Remove ${item}`}
                  className="p-1 text-slate-500 hover:text-red-400 rounded transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">
            No materials listed yet. Add components, software tools, or ingredients below.
          </p>
        )}

        <form onSubmit={handleAddMaterial} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newMaterial}
            onChange={(e) => setNewMaterial(e.target.value)}
            placeholder="Add material, tool, or prerequisite..."
            className="flex-1 px-3 py-1.5 text-sm bg-slate-950 border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Add Item
          </button>
        </form>
      </div>

      {/* Add / Edit Step Inline Form */}
      {(addingStep || editingStepId) && (
        <form
          onSubmit={saveStep}
          className="bg-slate-900 border border-blue-500/40 rounded-xl p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-100">
            {editingStepId ? 'Edit Execution Step' : 'New Execution Step'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Phase</label>
              <input
                type="text"
                value={stepDraft.phase}
                onChange={(e) => setStepDraft({ ...stepDraft, phase: e.target.value })}
                placeholder="e.g., Fabrication"
                className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Step Title</label>
              <input
                type="text"
                required
                value={stepDraft.title}
                onChange={(e) => setStepDraft({ ...stepDraft, title: e.target.value })}
                placeholder="e.g., Braze copper header joints"
                className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Estimated Time
              </label>
              <input
                type="text"
                value={stepDraft.duration}
                onChange={(e) => setStepDraft({ ...stepDraft, duration: e.target.value })}
                placeholder="e.g., 2 hours"
                className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Detailed Instructions
            </label>
            <textarea
              rows={3}
              value={stepDraft.details}
              onChange={(e) => setStepDraft({ ...stepDraft, details: e.target.value })}
              placeholder="Explain exact tolerances, techniques, or verification checks..."
              className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
            >
              {editingStepId ? 'Save Changes' : 'Add Step'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingStep(false);
                setEditingStepId(null);
              }}
              className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Ordered Execution Steps */}
      {execution.steps.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-400">No execution steps defined yet.</p>
          <button
            type="button"
            onClick={startNewStep}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add First Step</span>
          </button>
        </div>
      ) : (
        <ol className="space-y-3">
          {execution.steps.map((step, index) => (
            <li
              key={step.id}
              className={`border rounded-xl p-5 transition-colors ${
                step.completed
                  ? 'border-slate-800/70 bg-slate-900/50'
                  : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-label={step.completed ? `Mark "${step.title}" incomplete` : `Mark "${step.title}" complete`}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    step.completed
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'bg-slate-950 border-slate-700 hover:border-blue-500'
                  }`}
                >
                  {step.completed && <Check className="w-3.5 h-3.5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-xs font-mono tabular-nums font-semibold text-slate-500">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h4
                        className={`text-base font-semibold ${
                          step.completed ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {step.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>{step.phase}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{step.duration}</span>
                      {step.completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-emerald-400">Done</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => startEditStep(step)}
                        aria-label={`Edit ${step.title}`}
                        className="p-1 text-slate-500 hover:text-slate-200 rounded"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStep(step.id)}
                        aria-label={`Delete ${step.title}`}
                        className="p-1 text-slate-500 hover:text-red-400 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {step.details && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-300 max-w-3xl">
                      {step.details}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
