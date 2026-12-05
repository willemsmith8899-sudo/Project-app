import { STARTER_PROJECTS } from '../data/starterProjects';
import { ProjectRecord, RiskSeverity } from '../types/project';

const LOCAL_STORAGE_KEY = 'fieldbook_projects_v1';

export function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function loadInitialProjects(): Promise<ProjectRecord[]> {
  try {
    const res = await fetch('/api/projects');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.projects));
        return data.projects as ProjectRecord[];
      }
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as ProjectRecord[];
      }
    }
  } catch {
    // Fall back to starter projects
  }

  return STARTER_PROJECTS;
}

export async function persistProjects(projects: ProjectRecord[]): Promise<void> {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota issues
  }

  try {
    await fetch('/api/projects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projects }),
    });
  } catch {
    // LocalStorage already saved
  }
}

export function createBlankProject(input: {
  title: string;
  category: string;
  summary: string;
}): ProjectRecord {
  return {
    id: makeId('proj'),
    title: input.title.trim() || 'Untitled Project',
    category: input.category.trim() || 'General',
    summary: input.summary.trim() || 'Project plan, failure safeguards, and underlying scientific principles.',
    updatedAt: todayIsoDate(),
    sourceLabel: 'Manual Entry',
    execution: {
      overview: 'Outline the sequence of phases, tools, and actionable steps needed to complete this project.',
      materials: [],
      steps: [],
    },
    risks: {
      overview: 'Document critical failure modes, edge cases, early warning signs, and how to prevent or recover from them.',
      items: [],
    },
    science: {
      overview: 'Explain the physical, chemical, biological, or systems mechanisms that explain why and how this project works.',
      principles: [],
      mechanismChain: [],
      keyVariables: [],
    },
  };
}

function normalizeSeverity(val: unknown): RiskSeverity {
  if (val === 'High' || val === 'Moderate' || val === 'Watch Out') return val;
  const s = String(val ?? '').toLowerCase();
  if (s.includes('high') || s.includes('crit')) return 'High';
  if (s.includes('mod') || s.includes('med')) return 'Moderate';
  return 'Watch Out';
}

export interface RawGeminiProjectPayload {
  title?: string;
  category?: string;
  summary?: string;
  execution?: {
    overview?: string;
    materials?: string[];
    steps?: Array<{
      phase?: string;
      title?: string;
      duration?: string;
      details?: string;
    }>;
  };
  risks?: {
    overview?: string;
    items?: Array<{
      title?: string;
      severity?: string;
      whatGoesWrong?: string;
      earlyWarningSigns?: string;
      preventionAndFix?: string;
    }>;
  };
  science?: {
    overview?: string;
    principles?: Array<{ title?: string; explanation?: string }>;
    mechanismChain?: Array<{ stage?: string; mechanism?: string; effect?: string }>;
    keyVariables?: Array<{ symbol?: string; name?: string; unit?: string; role?: string }>;
  };
}

export function normalizeParsedGeminiProject(
  payload: RawGeminiProjectPayload,
  meta: {
    detectedFormat: string;
    excerpt?: string;
    existingProject?: ProjectRecord | null;
    mode: 'create' | 'enrich';
  },
): ProjectRecord {
  const newSteps = (payload.execution?.steps ?? []).map((s) => ({
    id: makeId('step'),
    phase: s.phase?.trim() || 'Execution',
    title: s.title?.trim() || 'Step',
    duration: s.duration?.trim() || 'Varies',
    details: s.details?.trim() || '',
    completed: false,
  }));

  const newRisks = (payload.risks?.items ?? []).map((r) => ({
    id: makeId('risk'),
    title: r.title?.trim() || 'Potential Pitfall',
    severity: normalizeSeverity(r.severity),
    whatGoesWrong: r.whatGoesWrong?.trim() || '',
    earlyWarningSigns: r.earlyWarningSigns?.trim() || '',
    preventionAndFix: r.preventionAndFix?.trim() || '',
  }));

  const newPrinciples = (payload.science?.principles ?? []).map((p) => ({
    id: makeId('prin'),
    title: p.title?.trim() || 'Underlying Principle',
    explanation: p.explanation?.trim() || '',
  }));

  const newMechanisms = (payload.science?.mechanismChain ?? []).map((m) => ({
    id: makeId('mech'),
    stage: m.stage?.trim() || 'Stage',
    mechanism: m.mechanism?.trim() || '',
    effect: m.effect?.trim() || '',
  }));

  const newVariables = (payload.science?.keyVariables ?? []).map((v) => ({
    id: makeId('var'),
    symbol: v.symbol?.trim() || 'x',
    name: v.name?.trim() || 'Parameter',
    unit: v.unit?.trim() || '—',
    role: v.role?.trim() || '',
  }));

  if (meta.mode === 'enrich' && meta.existingProject) {
    const base = meta.existingProject;
    const dedupeStrings = Array.from(
      new Set([...base.execution.materials, ...(payload.execution?.materials ?? [])]),
    );
    return {
      ...base,
      title: payload.title?.trim() || base.title,
      category: payload.category?.trim() || base.category,
      summary: payload.summary?.trim() || base.summary,
      updatedAt: todayIsoDate(),
      sourceLabel: `Enriched via ${meta.detectedFormat}`,
      sourceExcerpt: meta.excerpt || base.sourceExcerpt,
      execution: {
        overview: payload.execution?.overview?.trim() || base.execution.overview,
        materials: dedupeStrings,
        steps: [...base.execution.steps, ...newSteps],
      },
      risks: {
        overview: payload.risks?.overview?.trim() || base.risks.overview,
        items: [...base.risks.items, ...newRisks],
      },
      science: {
        overview: payload.science?.overview?.trim() || base.science.overview,
        principles: [...base.science.principles, ...newPrinciples],
        mechanismChain: [...base.science.mechanismChain, ...newMechanisms],
        keyVariables: [...base.science.keyVariables, ...newVariables],
      },
    };
  }

  return {
    id: makeId('proj'),
    title: payload.title?.trim() || 'Imported Gemini Project',
    category: payload.category?.trim() || 'Research & Build',
    summary: payload.summary?.trim() || '',
    updatedAt: todayIsoDate(),
    sourceLabel: `Imported from ${meta.detectedFormat}`,
    sourceExcerpt: meta.excerpt,
    execution: {
      overview: payload.execution?.overview?.trim() || '',
      materials: (payload.execution?.materials ?? []).map((m) => m.trim()).filter(Boolean),
      steps: newSteps,
    },
    risks: {
      overview: payload.risks?.overview?.trim() || '',
      items: newRisks,
    },
    science: {
      overview: payload.science?.overview?.trim() || '',
      principles: newPrinciples,
      mechanismChain: newMechanisms,
      keyVariables: newVariables,
    },
  };
}

export function downloadProjectsJson(projects: ProjectRecord[]) {
  const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `fieldbook-projects-${todayIsoDate()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
