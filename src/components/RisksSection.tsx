import { AlertOctagon, AlertTriangle, Edit3, Eye, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ProjectRecord, RiskItem, RiskSeverity } from '../types/project';
import { makeId } from '../utils/projectStorage';

interface RisksSectionProps {
  project: ProjectRecord;
  onUpdateProject: (updated: ProjectRecord) => void;
}

function SeverityIndicator({ severity }: { severity: RiskSeverity }) {
  if (severity === 'High') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 whitespace-nowrap">
        <AlertOctagon className="w-3.5 h-3.5" />
        <span>High Risk</span>
      </span>
    );
  }
  if (severity === 'Moderate') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Moderate Risk</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 whitespace-nowrap">
      <Eye className="w-3.5 h-3.5" />
      <span>Watch Out</span>
    </span>
  );
}

export function RisksSection({ project, onUpdateProject }: RisksSectionProps) {
  const [editingOverview, setEditingOverview] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState(project.risks.overview);

  const [addingRisk, setAddingRisk] = useState(false);
  const [editingRiskId, setEditingRiskId] = useState<string | null>(null);
  const [riskDraft, setRiskDraft] = useState<{
    title: string;
    severity: RiskSeverity;
    whatGoesWrong: string;
    earlyWarningSigns: string;
    preventionAndFix: string;
  }>({
    title: '',
    severity: 'Moderate',
    whatGoesWrong: '',
    earlyWarningSigns: '',
    preventionAndFix: '',
  });

  const { risks } = project;

  const saveOverview = () => {
    onUpdateProject({
      ...project,
      risks: { ...risks, overview: overviewDraft.trim() },
    });
    setEditingOverview(false);
  };

  const startNewRisk = () => {
    setEditingRiskId(null);
    setRiskDraft({
      title: '',
      severity: 'Moderate',
      whatGoesWrong: '',
      earlyWarningSigns: '',
      preventionAndFix: '',
    });
    setAddingRisk(true);
  };

  const startEditRisk = (item: RiskItem) => {
    setAddingRisk(false);
    setEditingRiskId(item.id);
    setRiskDraft({
      title: item.title,
      severity: item.severity,
      whatGoesWrong: item.whatGoesWrong,
      earlyWarningSigns: item.earlyWarningSigns,
      preventionAndFix: item.preventionAndFix,
    });
  };

  const saveRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!riskDraft.title.trim()) return;

    if (editingRiskId) {
      onUpdateProject({
        ...project,
        risks: {
          ...risks,
          items: risks.items.map((item) =>
            item.id === editingRiskId
              ? {
                  ...item,
                  title: riskDraft.title.trim(),
                  severity: riskDraft.severity,
                  whatGoesWrong: riskDraft.whatGoesWrong.trim(),
                  earlyWarningSigns: riskDraft.earlyWarningSigns.trim(),
                  preventionAndFix: riskDraft.preventionAndFix.trim(),
                }
              : item,
          ),
        },
      });
      setEditingRiskId(null);
    } else {
      const nextItem: RiskItem = {
        id: makeId('risk'),
        title: riskDraft.title.trim(),
        severity: riskDraft.severity,
        whatGoesWrong: riskDraft.whatGoesWrong.trim(),
        earlyWarningSigns: riskDraft.earlyWarningSigns.trim(),
        preventionAndFix: riskDraft.preventionAndFix.trim(),
      };
      onUpdateProject({
        ...project,
        risks: {
          ...risks,
          items: [...risks.items, nextItem],
        },
      });
      setAddingRisk(false);
    }
  };

  const deleteRisk = (id: string) => {
    onUpdateProject({
      ...project,
      risks: {
        ...risks,
        items: risks.items.filter((item) => item.id !== id),
      },
    });
  };

  return (
    <section aria-labelledby="section-risks-heading" className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <p className="text-xs font-mono tabular-nums text-amber-400 font-medium">
            Section 02 · Failure Modes & Safeguards
          </p>
          <h2
            id="section-risks-heading"
            className="font-display text-2xl font-semibold text-slate-50 mt-1"
          >
            What to Look Out For That Can Go Wrong
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400 font-mono tabular-nums">
          <span>{risks.items.length} tracked failure modes</span>
          <button
            type="button"
            onClick={startNewRisk}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-sans text-xs font-semibold text-slate-100 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Add Risk</span>
          </button>
        </div>
      </div>

      {/* Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-xs font-semibold text-slate-400 mb-1.5">Risk Landscape</h3>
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
                      setOverviewDraft(risks.overview);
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
                {risks.overview || 'No risk overview documented yet.'}
              </p>
            )}
          </div>
          {!editingOverview && (
            <button
              type="button"
              onClick={() => {
                setOverviewDraft(risks.overview);
                setEditingOverview(true);
              }}
              aria-label="Edit risk overview"
              className="p-1.5 text-slate-500 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Add / Edit Risk Form */}
      {(addingRisk || editingRiskId) && (
        <form
          onSubmit={saveRisk}
          className="bg-slate-900 border border-amber-500/40 rounded-xl p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-100">
            {editingRiskId ? 'Edit Risk & Mitigation' : 'New Failure Mode / Risk'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Failure Mode Title
              </label>
              <input
                type="text"
                required
                value={riskDraft.title}
                onChange={(e) => setRiskDraft({ ...riskDraft, title: e.target.value })}
                placeholder="e.g., Thermal runaway or solder joint cracking"
                className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Severity</label>
              <select
                value={riskDraft.severity}
                onChange={(e) =>
                  setRiskDraft({ ...riskDraft, severity: e.target.value as RiskSeverity })
                }
                className="w-full px-3 py-1.5 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              >
                <option value="High">High Risk</option>
                <option value="Moderate">Moderate Risk</option>
                <option value="Watch Out">Watch Out</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                What Goes Wrong
              </label>
              <textarea
                rows={3}
                value={riskDraft.whatGoesWrong}
                onChange={(e) => setRiskDraft({ ...riskDraft, whatGoesWrong: e.target.value })}
                placeholder="Describe the failure mechanism..."
                className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Early Warning Signs
              </label>
              <textarea
                rows={3}
                value={riskDraft.earlyWarningSigns}
                onChange={(e) => setRiskDraft({ ...riskDraft, earlyWarningSigns: e.target.value })}
                placeholder="Symptoms to watch for before breakdown..."
                className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Prevention & Recovery Fix
              </label>
              <textarea
                rows={3}
                value={riskDraft.preventionAndFix}
                onChange={(e) => setRiskDraft({ ...riskDraft, preventionAndFix: e.target.value })}
                placeholder="How to prevent it or recover safely..."
                className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-950 border border-slate-800 rounded-md"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md"
            >
              {editingRiskId ? 'Save Changes' : 'Add Risk'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingRisk(false);
                setEditingRiskId(null);
              }}
              className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Risk List */}
      {risks.items.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-400">No failure modes or pitfalls documented yet.</p>
          <button
            type="button"
            onClick={startNewRisk}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add First Risk</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {risks.items.map((item, idx) => (
            <article
              key={item.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    R{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-base font-semibold text-slate-100">{item.title}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <SeverityIndicator severity={item.severity} />
                  <button
                    type="button"
                    onClick={() => startEditRisk(item)}
                    aria-label={`Edit ${item.title}`}
                    className="p-1 text-slate-500 hover:text-slate-200 rounded"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRisk(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1 text-slate-500 hover:text-red-400 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 mb-1.5">What Goes Wrong</h4>
                  <p className="text-slate-300 leading-relaxed">
                    {item.whatGoesWrong || 'Not specified.'}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 mb-1.5">
                    Early Warning Signs
                  </h4>
                  <p className="text-slate-300 leading-relaxed">
                    {item.earlyWarningSigns || 'Not specified.'}
                  </p>
                </div>
                <div>
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Prevention & Fix</span>
                  </h4>
                  <p className="text-slate-300 leading-relaxed">
                    {item.preventionAndFix || 'Not specified.'}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
