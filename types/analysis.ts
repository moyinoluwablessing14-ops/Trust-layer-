export type FindingSeverity = "low" | "medium" | "high" | "critical";

export type AnalysisFinding = {
  severity: FindingSeverity;
  description: string;
  lineNumber: number | null;
  suggestedFix: string;
};

export type AnalysisResult = {
  logicScore: number;
  securityScore: number;
  intentMatchScore: number | null;
  logicFindings: AnalysisFinding[];
  securityFindings: AnalysisFinding[];
};

export type AnalyzeApiResponse =
  | ({ analysisId: string } & AnalysisResult)
  | { error: string };
