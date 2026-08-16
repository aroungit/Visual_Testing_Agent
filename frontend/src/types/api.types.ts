// API Types for Visual QA AI Agent System

export interface ChecklistItem {
  category: string;
  criteria: string;
}

export interface Finding {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  confidence: number;
  metadata?: {
    mismatchPercentage?: number;
    diffImagePath?: string;
  };
}

export interface ScoreBreakdown {
  total: number;
  breakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

export interface PixelDiffResult {
  mismatchPercentage: number;
  diffImagePath: string | null;
  passed: boolean;
  analysisTime: number;
  dimensionDifference: {
    width: number;
    height: number;
  } | null;
}

export interface AnalysisResult {
  mode: 'current-sprint' | 'regression';
  regressionMode?: 'pixel' | 'text' | 'hybrid';
  findings: Finding[];
  score: ScoreBreakdown;
  metadata: {
    visionModel?: string;
    checklistItems?: number;
    severityWeights?: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    pixelDiffResult?: PixelDiffResult;
  };
  timestamp: string;
}

export interface UploadResponse {
  uploadId: string;
  mode: 'current-sprint' | 'regression';
  files: {
    currentImage: string;
    baselineImage?: string;
  };
  timestamp: string;
}
