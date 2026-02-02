
export enum RiskLevel {
  SAFE = 'SAFE',
  MODERATE = 'MODERATE',
  HARMFUL = 'HARMFUL'
}

export interface Ingredient {
  name: string;
  risk: RiskLevel;
  explanation: string;
  concerns: string[];
}

export interface AnalysisResult {
  productName?: string;
  score: number;
  verdict: string;
  summary: string;
  ingredients: Ingredient[];
  detectedIndianSpecifics: string[];
}

export type InputMode = 'text' | 'image';
