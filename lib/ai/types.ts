export type AiFeature = "assistant" | "doctor" | "planner" | "budget";

export interface ChatMessageContentPart {
  type: "text" | "image_url";
  text?: string;
  image_url?: {
    url: string;
  };
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | ChatMessageContentPart[];
}

export interface CompletionOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  feature?: AiFeature;
  mockOverride?: string;
}

export interface AiCompletionResult {
  text: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostThb: number;
  isMock: boolean;
}

export interface DoctorDiagnosis {
  primaryDiagnosis: string;
  confidence: "high" | "medium" | "low";
  confidenceScore: number; // 0 - 100
  symptomsObserved: string[];
  likelyCauses: string[];
  recommendedActions: string[];
  requiresShopConsultation: boolean;
  cautionNotes?: string;
}

export interface SpacePlanPlacement {
  speciesNameTh: string;
  speciesSlug: string;
  suggestedZone: string;
  lightCompatibility: string;
  potRecommendation: string;
  stylingTip: string;
}

export interface SpacePlanResult {
  roomSummary: string;
  lightAssessment: string;
  humiditySuitability: string;
  placements: SpacePlanPlacement[];
  estimatedTotalBudgetThb: number;
}

export interface BudgetBundleItem {
  name: string;
  slug: string;
  type: "plant" | "pot" | "soil" | "fertilizer";
  priceThb: number;
  note: string;
}

export interface BudgetBundle {
  tierName: string;
  tagline: string;
  totalPriceThb: number;
  items: BudgetBundleItem[];
  highlight: string;
}
