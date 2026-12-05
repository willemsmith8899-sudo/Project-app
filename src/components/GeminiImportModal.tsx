import {
  AlertCircle,
  Check,
  FileCode2,
  Loader2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ProjectRecord } from '../types/project';
import {
  normalizeParsedGeminiProject,
  RawGeminiProjectPayload,
} from '../utils/projectStorage';

interface GeminiImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProject: ProjectRecord | null;
  initialMode?: 'create' | 'enrich';
  onSaveProject: (project: ProjectRecord, mode: 'create' | 'enrich') => void;
}

const SAMPLE_GEMINI_CHAT = `User: I want to build a vacuum degassing chamber for epoxy resin casting and silicone molds so my parts don't have microbubbles. How should I build it, what can go wrong, and what's the physics behind it?

Gemini: Great project! Here is how to build it safely, the pitfalls to watch out for, and the physics of vacuum degassing.

1. How to build it:
- Use a heavy-walled stainless steel vacuum pot (at least 1.5–2 mm wall thickness) with a 20 mm thick acrylic or tempered glass lid and a molded silicone O-ring gasket.
- Connect a 3.5–4.5 CFM two-stage rotary vane vacuum pump via steel-braided vacuum hose, a brass ball valve, a glycerin-filled compound pressure gauge (-30 inHg / -1 bar), and a bleed valve for slow air return.
- Phase 1: Clean the pot rim and lightly lubricate the silicone gasket with vacuum grease.
- Phase 2: Mix epoxy slowly at 1:1 or 2:1 by weight in a cup that is at least 4× larger than the liquid volume (to allow foam expansion).
- Phase 3: Pull vacuum down to -29 inHg (-98 kPa), hold for 3–5 minutes until the foam cap rises and collapses, then crack the bleed valve slowly to return to atmospheric pressure.

2. What can go wrong:
- Implosion of thin glass jars or under-rated acrylic lids: Mason jars or thin plastic containers can shatter violently under 14.7 psi external atmospheric load. Always inspect acrylic for crazing/hairline cracks near drilled gauge ports.
- Resin boil-over into the vacuum pump: Degassing expands entrained air 5× to 10×! If the cup is too small, foam gets sucked down the hose into the pump oil, seizing the vanes. Use a giant mixing bucket and keep one hand on the bleed valve to momentarily drop vacuum if foam nears the rim.
- Flash cure / exothermic runaway: Vacuum insulates heat and thick epoxy mixes heat up rapidly. Leaving resin under vacuum too long triggers exothermic boiling and ruined smoking resin. Keep degas cycles under 5–6 minutes and use slow-cure casting resin.
- Vacuum pump oil mist & back-streaming: Leaving the pump shut off under vacuum without closing the isolation ball valve lets atmospheric pressure push pump oil backward into your resin. Always close the isolation valve BEFORE turning off the pump.

3. The Science Behind It:
- Boyle's Law (P1·V1 = P2·V2): Dropping chamber pressure from 101.3 kPa down to ~2 kPa causes trapped microbubbles to expand ~50× in volume, increasing their buoyancy force dramatically so they race to the surface and pop.
- Henry's Law (C = k·P): Reducing partial pressure above the liquid lowers the equilibrium concentration of dissolved nitrogen and oxygen, forcing dissolved gases out of solution.
- Boiling Point Depression (Clausius-Clapeyron): At near-vacuum pressure, volatile solvents or moisture inside uncured resin or wood substrates boil at room temperature—which explains why prolonged vacuum causes "false boiling" even after air bubbles are gone.`;

export function GeminiImportModal({
  isOpen,
  onClose,
  activeProject,
  initialMode = 'create',
  onSaveProject,
}: GeminiImportModalProps) {
  const [mode, setMode] = useState<'create' | 'enrich'>(
    initialMode === 'enrich' && activeProject ? 'enrich' : 'create',
  );
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [previewPayload, setPreviewPayload] = useState<RawGeminiProjectPayload | null>(null);
  const [detectedFormat, setDetectedFormat] = useState<string>('Chat Transcript');
  const [excerpt, setExcerpt] = useState<string>('');
  const [previewTitle, setPreviewTitle] = useState('');
  const [previewCategory, setPreviewCategory] = useState('');
  const [includeSteps, setIncludeSteps] = useState(true);
  const [includeRisks, setIncludeRisks] = useState(true);
  const [includeScience, setIncludeScience] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode === 'enrich' && activeProject ? 'enrich' : 'create');
      setError(null);
    }
  }, [isOpen, initialMode, activeProject]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileUpload = async (file: File) => {
    setError(null);
    try {
      const content = await file.text();
      setRawText(content);
      setFileName(file.name);
      setPreviewPayload(null);
    } catch {
      setError('Could not read the selected file.');
    }
  };

  const handleParseChat = async () => {
    setError(null);
    if (!rawText.trim()) {
      setError('Paste a Gemini conversation or upload a .json / .txt / .md export first.');
      return;
    }

    setIsParsing(true);
    try {
      const res = await fetch('/api/import-gemini-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText,
          fileName: fileName ?? undefined,
          mode,
          existingProject: mode === 'enrich' ? activeProject : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse Gemini conversation.');
      }

      const parsed = data.project as RawGeminiProjectPayload;
      setPreviewPayload(parsed);
      setDetectedFormat(data.detectedFormat || 'Gemini Chat');
      setExcerpt(data.excerpt || '');
      setPreviewTitle(parsed.title || activeProject?.title || 'Imported Project');
      setPreviewCategory(parsed.category || activeProject?.category || 'General');
      setIncludeSteps(true);
      setIncludeRisks(true);
      setIncludeScience(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong parsing the chat.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirmSave = () => {
    if (!previewPayload) return;

    const filteredPayload: RawGeminiProjectPayload = {
      ...previewPayload,
      title: previewTitle.trim() || previewPayload.title,
      category: previewCategory.trim() || previewPayload.category,
      execution: includeSteps
        ? previewPayload.execution
        : { overview: '', materials: [], steps: [] },
      risks: includeRisks ? previewPayload.risks : { overview: '', items: [] },
      science: includeScience
        ? previewPayload.science
        : { overview: '', principles: [], mechanismChain: [], keyVariables: [] },
    };

    const projectRecord = normalizeParsedGeminiProject(filteredPayload, {
      detectedFormat,
      excerpt,
      existingProject: mode === 'enrich' ? activeProject : null,
      mode,
    });

    onSaveProject(projectRecord, mode);
    setRawText('');
    setFileName(null);
    setPreviewPayload(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-import-title"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <h2
                id="gemini-import-title"
                className="font-display text-lg font-semibold text-slate-50"
              >
                Import & Parse Gemini Chat Data
              </h2>
              <p className="text-xs text-slate-400">
                Paste a transcript or upload a JSON/text export to populate Steps, Risks, and Science.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close importer"
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Destination Mode Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('create');
                  setPreviewPayload(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'create'
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Create New Project
              </button>
              <button
                type="button"
                disabled={!activeProject}
                onClick={() => {
                  setMode('enrich');
                  setPreviewPayload(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  !activeProject
                    ? 'text-slate-600 cursor-not-allowed'
                    : mode === 'enrich'
                      ? 'bg-slate-800 text-slate-50'
                      : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Merge into Current Project
              </button>
            </div>

            {mode === 'enrich' && activeProject && (
              <p className="text-xs text-slate-400 truncate max-w-sm">
                Target: <span className="font-semibold text-slate-100">{activeProject.title}</span>
              </p>
            )}
          </div>

          {!previewPayload ? (
            <>
              {/* File Upload Dropzone + Sample */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2.5 px-4 py-3 border border-dashed border-slate-700 hover:border-blue-500 hover:bg-blue-950/30 rounded-xl text-sm font-medium text-slate-200 transition-colors"
                >
                  <Upload className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="truncate">
                    {fileName ? `Loaded: ${fileName}` : 'Upload .json, .txt, or .md Export'}
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.txt,.md,application/json,text/plain,text/markdown"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => {
                    setRawText(SAMPLE_GEMINI_CHAT);
                    setFileName('sample-vacuum-chamber-chat.txt');
                    setError(null);
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-sm font-medium text-slate-200 transition-colors"
                >
                  <FileCode2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Load Sample Gemini Conversation</span>
                </button>
              </div>

              {/* Raw Input Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="gemini-raw-input"
                    className="text-xs font-semibold text-slate-300"
                  >
                    Gemini Chat Transcript or JSON Data
                  </label>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {rawText.length.toLocaleString()} chars
                  </span>
                </div>
                <textarea
                  id="gemini-raw-input"
                  rows={11}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste your Gemini chat conversation here, or paste JSON exported from Google Takeout / Gemini..."
                  className="w-full px-3.5 py-3 text-xs font-mono leading-relaxed bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
            </>
          ) : (
            /* Preview Extracted Structure */
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3">
                <div className="text-xs text-slate-400">
                  Parsed from <span className="font-semibold text-slate-100">{detectedFormat}</span>
                  . Review extracted insights below before saving.
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewPayload(null)}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                >
                  Edit Source Input
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Project Title
                  </label>
                  <input
                    type="text"
                    value={previewTitle}
                    onChange={(e) => setPreviewTitle(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-slate-950 border border-slate-800 rounded-lg font-semibold text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
                  <input
                    type="text"
                    value={previewCategory}
                    onChange={(e) => setPreviewCategory(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              {previewPayload.summary && (
                <p className="text-sm text-slate-300 leading-relaxed">{previewPayload.summary}</p>
              )}

              {/* 3-Column Extracted Insights Preview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Steps Preview */}
                <div className="border border-slate-800 rounded-xl p-4 space-y-3 bg-slate-950">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-sm font-semibold text-slate-100">
                      01. Steps ({previewPayload.execution?.steps?.length ?? 0})
                    </span>
                    <input
                      type="checkbox"
                      checked={includeSteps}
                      onChange={(e) => setIncludeSteps(e.target.checked)}
                      className="w-4 h-4 accent-blue-500"
                    />
                  </label>
                  <p className="text-xs text-slate-400">
                    {(previewPayload.execution?.materials?.length ?? 0)} tools/materials extracted
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-2 max-h-52 overflow-y-auto">
                    {(previewPayload.execution?.steps ?? []).map((s, idx) => (
                      <li key={idx} className="leading-snug">
                        <span className="font-mono text-slate-500 mr-1.5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-medium text-slate-100">{s.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Risks Preview */}
                <div className="border border-slate-800 rounded-xl p-4 space-y-3 bg-slate-950">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-sm font-semibold text-slate-100">
                      02. Risks ({previewPayload.risks?.items?.length ?? 0})
                    </span>
                    <input
                      type="checkbox"
                      checked={includeRisks}
                      onChange={(e) => setIncludeRisks(e.target.checked)}
                      className="w-4 h-4 accent-blue-500"
                    />
                  </label>
                  <p className="text-xs text-slate-400">
                    Pitfalls, warning signs & fixes extracted
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-2 max-h-52 overflow-y-auto">
                    {(previewPayload.risks?.items ?? []).map((r, idx) => (
                      <li key={idx} className="leading-snug">
                        <span className="font-mono text-amber-400 mr-1.5">
                          [{r.severity || 'Risk'}]
                        </span>
                        <span className="font-medium text-slate-100">{r.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Science Preview */}
                <div className="border border-slate-800 rounded-xl p-4 space-y-3 bg-slate-950">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-sm font-semibold text-slate-100">
                      03. Science ({previewPayload.science?.principles?.length ?? 0})
                    </span>
                    <input
                      type="checkbox"
                      checked={includeScience}
                      onChange={(e) => setIncludeScience(e.target.checked)}
                      className="w-4 h-4 accent-blue-500"
                    />
                  </label>
                  <p className="text-xs text-slate-400">
                    {(previewPayload.science?.mechanismChain?.length ?? 0)} mechanisms ·{' '}
                    {(previewPayload.science?.keyVariables?.length ?? 0)} variables
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-2 max-h-52 overflow-y-auto">
                    {(previewPayload.science?.principles ?? []).map((p, idx) => (
                      <li key={idx} className="leading-snug">
                        <span className="font-mono text-slate-500 mr-1.5">
                          P{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-medium text-slate-100">{p.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 text-xs text-red-300 bg-red-950/60 border border-red-800/70 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-100"
          >
            Cancel
          </button>

          {!previewPayload ? (
            <button
              type="button"
              disabled={isParsing || !rawText.trim()}
              onClick={handleParseChat}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              {isParsing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Extracting Steps, Risks & Science...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Parse Gemini Chat</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmSave}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>
                {mode === 'enrich' ? 'Merge into Current Project' : 'Save to Project Tracker'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
