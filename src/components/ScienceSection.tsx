import { ArrowRight, Atom, Edit3, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ProjectRecord } from '../types/project';
import { makeId } from '../utils/projectStorage';

interface ScienceSectionProps {
  project: ProjectRecord;
  onUpdateProject: (updated: ProjectRecord) => void;
}

export function ScienceSection({ project, onUpdateProject }: ScienceSectionProps) {
  const [editingOverview, setEditingOverview] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState(project.science.overview);

  const [addingPrinciple, setAddingPrinciple] = useState(false);
  const [principleDraft, setPrincipleDraft] = useState({ title: '', explanation: '' });

  const [addingMechanism, setAddingMechanism] = useState(false);
  const [mechanismDraft, setMechanismDraft] = useState({ stage: '', mechanism: '', effect: '' });

  const [addingVariable, setAddingVariable] = useState(false);
  const [variableDraft, setVariableDraft] = useState({
    symbol: '',
    name: '',
    unit: '',
    role: '',
  });

  const { science } = project;

  const saveOverview = () => {
    onUpdateProject({
      ...project,
      science: { ...science, overview: overviewDraft.trim() },
    });
    setEditingOverview(false);
  };

  const addPrinciple = (e: React.FormEvent) => {
    e.preventDefault();
    if (!principleDraft.title.trim()) return;
    onUpdateProject({
      ...project,
      science: {
        ...science,
        principles: [
          ...science.principles,
          {
            id: makeId('prin'),
            title: principleDraft.title.trim(),
            explanation: principleDraft.explanation.trim(),
          },
        ],
      },
    });
    setPrincipleDraft({ title: '', explanation: '' });
    setAddingPrinciple(false);
  };

  const deletePrinciple = (id: string) => {
    onUpdateProject({
      ...project,
      science: {
        ...science,
        principles: science.principles.filter((p) => p.id !== id),
      },
    });
  };

  const addMechanism = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mechanismDraft.stage.trim()) return;
    onUpdateProject({
      ...project,
      science: {
        ...science,
        mechanismChain: [
          ...science.mechanismChain,
          {
            id: makeId('mech'),
            stage: mechanismDraft.stage.trim(),
            mechanism: mechanismDraft.mechanism.trim(),
            effect: mechanismDraft.effect.trim(),
          },
        ],
      },
    });
    setMechanismDraft({ stage: '', mechanism: '', effect: '' });
    setAddingMechanism(false);
  };

  const deleteMechanism = (id: string) => {
    onUpdateProject({
      ...project,
      science: {
        ...science,
        mechanismChain: science.mechanismChain.filter((m) => m.id !== id),
      },
    });
  };

  const addVariable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!variableDraft.name.trim()) return;
    onUpdateProject({
      ...project,
      science: {
        ...science,
        keyVariables: [
          ...science.keyVariables,
          {
            id: makeId('var'),
            symbol: variableDraft.symbol.trim() || 'x',
            name: variableDraft.name.trim(),
            unit: variableDraft.unit.trim() || '—',
            role: variableDraft.role.trim(),
          },
        ],
      },
    });
    setVariableDraft({ symbol: '', name: '', unit: '', role: '' });
    setAddingVariable(false);
  };

  const deleteVariable = (id: string) => {
    onUpdateProject({
      ...project,
      science: {
        ...science,
        keyVariables: science.keyVariables.filter((v) => v.id !== id),
      },
    });
  };

  return (
    <section aria-labelledby="section-science-heading" className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <p className="text-xs font-mono tabular-nums text-cyan-400 font-medium">
            Section 03 · Underlying Process & Theory
          </p>
          <h2
            id="section-science-heading"
            className="font-display text-2xl font-semibold text-slate-50 mt-1"
          >
            Process & Science Behind the Project
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAddingPrinciple(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-100 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Add Principle</span>
          </button>
        </div>
      </div>

      {/* Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 mb-1.5">
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              <span>Scientific Summary</span>
            </h3>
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
                      setOverviewDraft(science.overview);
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
                {science.overview || 'No scientific explanation added yet.'}
              </p>
            )}
          </div>
          {!editingOverview && (
            <button
              type="button"
              onClick={() => {
                setOverviewDraft(science.overview);
                setEditingOverview(true);
              }}
              aria-label="Edit scientific overview"
              className="p-1.5 text-slate-500 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Add Principle Inline Form */}
      {addingPrinciple && (
        <form
          onSubmit={addPrinciple}
          className="bg-slate-900 border border-cyan-500/40 rounded-xl p-5 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-100">Add Scientific Principle</h3>
          <input
            type="text"
            required
            value={principleDraft.title}
            onChange={(e) => setPrincipleDraft({ ...principleDraft, title: e.target.value })}
            placeholder="Principle name (e.g., Henry's Law & Gas Solubility)"
            className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
          />
          <textarea
            rows={3}
            value={principleDraft.explanation}
            onChange={(e) => setPrincipleDraft({ ...principleDraft, explanation: e.target.value })}
            placeholder="Explain why this principle governs the behavior of the project..."
            className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
            >
              Add Principle
            </button>
            <button
              type="button"
              onClick={() => setAddingPrinciple(false)}
              className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Core Principles */}
      {science.principles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {science.principles.map((p, idx) => (
            <article
              key={p.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-base font-semibold text-slate-100">
                    <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
                      P{String(idx + 1).padStart(2, '0')}
                    </span>
                    {p.title}
                  </h4>
                  <button
                    type="button"
                    onClick={() => deletePrinciple(p.id)}
                    aria-label={`Delete ${p.title}`}
                    className="p-1 text-slate-500 hover:text-red-400 rounded shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{p.explanation}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Process Mechanism Chain */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            Step-by-Step Process Mechanism
          </h3>
          <button
            type="button"
            onClick={() => setAddingMechanism((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Stage</span>
          </button>
        </div>

        {addingMechanism && (
          <form
            onSubmit={addMechanism}
            className="bg-slate-950 border border-slate-800 rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            <input
              type="text"
              required
              value={mechanismDraft.stage}
              onChange={(e) => setMechanismDraft({ ...mechanismDraft, stage: e.target.value })}
              placeholder="Stage (e.g., Ionization)"
              className="px-3 py-1.5 text-sm text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
            />
            <input
              type="text"
              value={mechanismDraft.mechanism}
              onChange={(e) => setMechanismDraft({ ...mechanismDraft, mechanism: e.target.value })}
              placeholder="What happens physically/chemically..."
              className="px-3 py-1.5 text-sm text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={mechanismDraft.effect}
                onChange={(e) => setMechanismDraft({ ...mechanismDraft, effect: e.target.value })}
                placeholder="Resulting effect..."
                className="flex-1 px-3 py-1.5 text-sm text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {science.mechanismChain.length === 0 ? (
          <p className="text-xs text-slate-500">
            No process stages documented yet. Add stages to map cause, mechanism, and outcome.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
            {science.mechanismChain.map((stage, idx) => (
              <div
                key={stage.id}
                className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-start text-sm"
              >
                <div className="md:col-span-3 flex items-baseline gap-2">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-semibold text-slate-100">{stage.stage}</span>
                </div>
                <div className="md:col-span-4 text-slate-300">{stage.mechanism}</div>
                <div className="md:col-span-4 flex items-start gap-2 text-slate-300">
                  <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{stage.effect}</span>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => deleteMechanism(stage.id)}
                    aria-label={`Delete ${stage.stage}`}
                    className="p-1 text-slate-500 hover:text-red-400 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Key Variables & Parameters Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            Key Variables, Ratios & Governing Parameters
          </h3>
          <button
            type="button"
            onClick={() => setAddingVariable((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Variable</span>
          </button>
        </div>

        {addingVariable && (
          <form
            onSubmit={addVariable}
            className="bg-slate-950 border border-slate-800 rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
          >
            <input
              type="text"
              value={variableDraft.symbol}
              onChange={(e) => setVariableDraft({ ...variableDraft, symbol: e.target.value })}
              placeholder="Symbol (e.g., ΔT)"
              className="px-3 py-1.5 text-sm font-mono text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
            />
            <input
              type="text"
              required
              value={variableDraft.name}
              onChange={(e) => setVariableDraft({ ...variableDraft, name: e.target.value })}
              placeholder="Parameter Name"
              className="px-3 py-1.5 text-sm text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
            />
            <input
              type="text"
              value={variableDraft.unit}
              onChange={(e) => setVariableDraft({ ...variableDraft, unit: e.target.value })}
              placeholder="Unit (e.g., °C)"
              className="px-3 py-1.5 text-sm font-mono text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={variableDraft.role}
                onChange={(e) => setVariableDraft({ ...variableDraft, role: e.target.value })}
                placeholder="Role in system..."
                className="flex-1 px-3 py-1.5 text-sm text-slate-100 bg-slate-900 border border-slate-800 rounded-md"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {science.keyVariables.length === 0 ? (
          <p className="text-xs text-slate-500">
            No governing parameters logged yet. Add key equations, units, or target thresholds.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400">
                  <th className="py-2 pr-4">Symbol</th>
                  <th className="py-2 pr-4">Parameter</th>
                  <th className="py-2 pr-4">Unit</th>
                  <th className="py-2 pr-4">Role in Process</th>
                  <th className="py-2 w-8">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {science.keyVariables.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 pr-4 font-mono tabular-nums font-semibold text-cyan-400 whitespace-nowrap">
                      {v.symbol}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-100 whitespace-nowrap">
                      {v.name}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap">
                      {v.unit}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">{v.role}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteVariable(v.id)}
                        aria-label={`Delete ${v.name}`}
                        className="p-1 text-slate-500 hover:text-red-400 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
