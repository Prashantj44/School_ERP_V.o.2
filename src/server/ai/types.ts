export interface AiUserContext {
  userId: string;
  userName: string;
  role: string;
  schoolId: string;
  campusId?: string;
  linkedStudentIds?: string[]; // If parent or student
  permissions: string[];
}

export interface AiChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AiChatRequest {
  messages: AiChatMessage[];
  userContext: AiUserContext;
  temperature?: number;
}

export interface AiChatResponse {
  message: string;
  toolCallsExecuted?: string[];
  dataContextSummary?: string;
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
  durationMs: number;
}

export interface NaturalLanguageSearchParams {
  query: string;
  userContext: AiUserContext;
}

export interface StructuredSearchResult {
  category: string;
  filters: Record<string, any>;
  explanation: string;
  suggestedView: string;
}

export interface StudentInsightsParams {
  studentId: string;
  academicYear?: string;
  userContext: AiUserContext;
}

export interface StudentInsightsResult {
  studentName: string;
  admissionId: string;
  attendanceSummary: {
    rate: number;
    status: 'good' | 'average' | 'at_risk';
    trend: string;
  };
  academicSummary: {
    averageScore: number;
    strongSubjects: string[];
    weakSubjects: string[];
  };
  keyInsights: string[];
  positiveObservations: string[];
  areasForImprovement: string[];
  actionableRecommendations: string[];
  disclaimer: string;
}

export interface AttendanceInsightsParams {
  className?: string;
  section?: string;
  timeframe?: string;
  userContext: AiUserContext;
}

export interface AttendanceInsightsResult {
  overallRate: number;
  summary: string;
  chronicAbsenceRiskCount: number;
  weekdayPatterns: string;
  observedAnomalies: string[];
  suggestedInterventions: string[];
}

export interface QuestionGenParams {
  subject: string;
  gradeLevel: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionType: 'MCQ' | 'Short' | 'Long';
  count: number;
  marksPerQuestion: number;
  userContext: AiUserContext;
}

export interface GeneratedQuestionItem {
  id: string;
  question: string;
  type: string;
  options?: string[];
  correctAnswer?: string;
  explanation: string;
  marks: number;
}

export interface ReportSummaryParams {
  reportType: 'attendance' | 'finance' | 'academic' | 'transport' | 'inventory';
  period: string;
  userContext: AiUserContext;
}

export interface DocumentSummaryParams {
  documentTitle: string;
  content: string;
  userContext: AiUserContext;
}

export interface DocumentSummaryResult {
  title: string;
  executiveSummary: string;
  keyPoints: string[];
  actionItems: string[];
  criticalDates: string[];
}
