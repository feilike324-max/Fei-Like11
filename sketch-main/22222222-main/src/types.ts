/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  sku: string;
  name: string;
  costPrice: number;
  currentPrice: number;
  stockLevel: number;
  category?: string;
  style?: string;
  season?: string;
  manufacturer?: string;

  // Additional fields required by logic
  recommendedPrice?: number;
  salesVelocity30d: number;
  profitMargin?: number;
  inventoryLevel?: number;
  safetyStock?: number;
}

export interface TaskStep {
  id: string;
  stepName?: string;
  status: "PENDING" | "pending" | "completed" | "failed" | "running" | "idle";
  actionType: string;
  parameters: {
    targetPriceMultiplier?: number;
    recommendedInventoryBatch?: number;
    channelOptimizedType?: string;
    suggestedMarkdownPct?: number;
    [key: string]: any;
  };
  title?: string;
  dependencies?: string[];
  assignedAgent?: string;
}

export interface ExecutionPlan {
  steps: TaskStep[];
}

export type AgentRole = "CEO" | "CFO" | "CMO" | "COO" | "Analyst" | "Critic" | "Pricing" | "Inventory" | "Strategist";

export interface AgentState {
  id?: string;
  name?: string;
  role: AgentRole;
  status: string;
  message?: string;
  messageLog?: any[];
  currentTask?: string;
}

export interface TraceEvent {
  id: string;
  timestamp: string | number;
  stage: "planner" | "reasoning" | "decision" | "execution" | "reflection" | "learning" | "memory" | "governance" | "cognitive-os" | "simulation" | "debate" | "evolution";
  agent?: string | null;
  message: string;
  data?: any | null;
}

export interface ExperiencePattern {
  id: string;
  outcomeType: "success" | "failure" | "UNKNOWN" | string;
  timestamp: string | number;
  actionTaken: string;
  lessonLearned: string;
  goalType?: string;
  contextSummary?: string;
  swot?: {
    strength: string;
    weakness: string;
    opportunity: string;
    threat: string;
  };
  competitors?: Array<{
    name: string;
    price: number;
    strategy: string;
  }>;
  decisionChain?: string[];
}

export interface DecisionProposal {
  actionId: string;
  description: string;
  estimatedROI: number;
  actionType?: string;
}

export interface OutcomeReview {
  actionId: string;
  success: boolean;
  actualVsEstimatedROI: number;
  failuresIdentified: string[];
  feedbackPrompt: string;
}

export interface SemanticMemoryItem {
  id: string;
  text: string;
  metadata: { category: string };
  timestamp: string;
}

export interface WorkingMemoryItem {
  id: string;
  agentId: string;
  content: string;
  timestamp: string;
}

export interface Goal {
  id: string;
  rawText: string;
  parsedObjective: string;
  targetMetrics: {
    marginIncrease?: number;
    revealIncrease?: number;
    sellThroughRate?: number;
    inventoryRotation?: number;
    [key: string]: number | undefined;
  };
  constraints: string[];
  priority: string;
}
