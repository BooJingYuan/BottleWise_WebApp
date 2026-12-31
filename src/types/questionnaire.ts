import type {
  BudgetBand,
  DesignPreference,
  Priority,
  Usage,
} from './product';

export interface QuestionnaireAnswers {
  budget: BudgetBand | null;
  design: DesignPreference | null;
  usage: Usage[];
  priorities: Priority[];
}

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
  image?: string;
  imageAlt?: string;
}

export interface QuestionDefinition {
  id: 'budget' | 'design' | 'usage' | 'priorities';
  step: number;
  title: string;
  helper: string;
  type: 'single' | 'multi';
  options: QuestionOption[];
}
