export type RiskSeverity = 'High' | 'Moderate' | 'Watch Out';

export interface ExecutionStep {
  id: string;
  phase: string;
  title: string;
  duration: string;
  details: string;
  completed: boolean;
}

export interface RiskItem {
  id: string;
  title: string;
  severity: RiskSeverity;
  whatGoesWrong: string;
  earlyWarningSigns: string;
  preventionAndFix: string;
}

export interface SciencePrinciple {
  id: string;
  title: string;
  explanation: string;
}

export interface MechanismStage {
  id: string;
  stage: string;
  mechanism: string;
  effect: string;
}

export interface KeyVariable {
  id: string;
  symbol: string;
  name: string;
  unit: string;
  role: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  category: string;
  summary: string;
  updatedAt: string;
  sourceLabel?: string;
  sourceExcerpt?: string;
  execution: {
    overview: string;
    materials: string[];
    steps: ExecutionStep[];
  };
  risks: {
    overview: string;
    items: RiskItem[];
  };
  science: {
    overview: string;
    principles: SciencePrinciple[];
    mechanismChain: MechanismStage[];
    keyVariables: KeyVariable[];
  };
}

export type ActiveSectionView = 'all' | 'execution' | 'risks' | 'science';
