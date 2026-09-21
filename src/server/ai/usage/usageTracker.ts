import { getPrisma } from '../../db/prisma';

export interface AiLogRecord {
  id: string;
  userId?: string;
  userName?: string;
  userRole?: string;
  schoolId: string;
  feature: string;
  model: string;
  promptTokens: number;
  responseTokens: number;
  totalTokens: number;
  estimatedCost: number;
  durationMs: number;
  status: 'success' | 'error' | 'blocked_by_rbac';
  timestamp: string;
}

const inMemoryLogs: AiLogRecord[] = [
  {
    id: 'ai-log-1',
    userName: 'Alexander Wright',
    userRole: 'admin',
    schoolId: 'SCH-CENTRAL',
    feature: 'erp_chat',
    model: 'gemini-2.5-flash',
    promptTokens: 142,
    responseTokens: 215,
    totalTokens: 357,
    estimatedCost: 0.0003,
    durationMs: 420,
    status: 'success',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'ai-log-2',
    userName: 'Dr. Eleanor Vance',
    userRole: 'principal',
    schoolId: 'SCH-CENTRAL',
    feature: 'report_gen',
    model: 'gemini-2.5-flash',
    promptTokens: 480,
    responseTokens: 520,
    totalTokens: 1000,
    estimatedCost: 0.0009,
    durationMs: 780,
    status: 'success',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'ai-log-3',
    userName: 'Prof. Rajesh Nair',
    userRole: 'teacher',
    schoolId: 'SCH-CENTRAL',
    feature: 'question_gen',
    model: 'gemini-2.5-flash',
    promptTokens: 310,
    responseTokens: 450,
    totalTokens: 760,
    estimatedCost: 0.0006,
    durationMs: 640,
    status: 'success',
    timestamp: new Date(Date.now() - 10800000).toISOString(),
  },
];

export async function logAiUsage(record: Omit<AiLogRecord, 'id' | 'timestamp'>): Promise<void> {
  const fullRecord: AiLogRecord = {
    ...record,
    id: `ai-log-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };

  inMemoryLogs.unshift(fullRecord);
  if (inMemoryLogs.length > 500) inMemoryLogs.pop();

  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.aiUsageLog.create({
        data: {
          schoolId: record.schoolId,
          userId: record.userId,
          feature: record.feature,
          model: record.model,
          promptTokens: record.promptTokens,
          responseTokens: record.responseTokens,
          totalTokens: record.totalTokens,
          estimatedCost: record.estimatedCost,
          durationMs: record.durationMs,
          status: record.status,
        },
      });
    } catch {
      // Keep going with in-memory log
    }
  }
}

export function getAiUsageStats() {
  const totalTokens = inMemoryLogs.reduce((acc, l) => acc + l.totalTokens, 0);
  const totalCost = inMemoryLogs.reduce((acc, l) => acc + l.estimatedCost, 0);
  const totalRequests = inMemoryLogs.length;

  return {
    totalRequests,
    totalTokens,
    estimatedCost: totalCost.toFixed(4),
    recentLogs: inMemoryLogs.slice(0, 20),
    featureBreakdown: {
      erp_chat: inMemoryLogs.filter((l) => l.feature === 'erp_chat').length,
      search: inMemoryLogs.filter((l) => l.feature === 'search').length,
      student_insights: inMemoryLogs.filter((l) => l.feature === 'student_insights').length,
      report_gen: inMemoryLogs.filter((l) => l.feature === 'report_gen').length,
      question_gen: inMemoryLogs.filter((l) => l.feature === 'question_gen').length,
      summarize: inMemoryLogs.filter((l) => l.feature === 'summarize').length,
    },
  };
}
