import { getAuthHeaders } from './apiClient';

export interface AiChatMessagePayload {
  role: 'user' | 'assistant';
  content: string;
}

function buildHeaders(userContext?: any): Record<string, string> {
  const headers: Record<string, string> = {
    ...getAuthHeaders(),
    'Content-Type': 'application/json',
  };
  if (userContext?.role) {
    headers['x-user-role'] = userContext.role;
  }
  if (userContext?.userId) {
    headers['x-user-id'] = userContext.userId;
  }
  return headers;
}

export const aiClient = {
  async chat(messages: AiChatMessagePayload[], userContext: any) {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: buildHeaders(userContext),
      body: JSON.stringify({ messages, userContext }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'AI request failed' }));
      throw new Error(err.error || 'AI request failed');
    }
    return await res.json();
  },

  async search(query: string, userContext: any) {
    const res = await fetch('/api/ai/search', {
      method: 'POST',
      headers: buildHeaders(userContext),
      body: JSON.stringify({ query, userContext }),
    });
    if (!res.ok) throw new Error('AI search failed');
    return await res.json();
  },

  async getStudentInsights(studentId: string, userContext: any) {
    const res = await fetch('/api/ai/student-insights', {
      method: 'POST',
      headers: buildHeaders(userContext),
      body: JSON.stringify({ studentId, userContext }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Forbidden' }));
      throw new Error(err.error || 'Failed to fetch student insights');
    }
    return await res.json();
  },

  async getAttendanceInsights(userContext: any, className?: string, section?: string) {
    const res = await fetch('/api/ai/attendance-insights', {
      method: 'POST',
      headers: buildHeaders(userContext),
      body: JSON.stringify({ className, section, userContext }),
    });
    if (!res.ok) throw new Error('Failed to fetch attendance insights');
    return await res.json();
  },

  async generateQuestions(params: {
    subject: string;
    gradeLevel: string;
    topic: string;
    difficulty: 'easy' | 'medium' | 'hard';
    questionType: 'MCQ' | 'Short' | 'Long';
    count: number;
    marksPerQuestion: number;
    userContext: any;
  }) {
    const res = await fetch('/api/ai/generate-questions', {
      method: 'POST',
      headers: buildHeaders(params.userContext),
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('Failed to generate questions');
    return await res.json();
  },

  async generateReport(reportType: string, period: string, userContext: any) {
    const res = await fetch('/api/ai/generate-report', {
      method: 'POST',
      headers: buildHeaders(userContext),
      body: JSON.stringify({ reportType, period, userContext }),
    });
    if (!res.ok) throw new Error('Failed to generate AI report');
    return await res.json();
  },

  async summarizeDocument(documentTitle: string, content: string, userContext: any) {
    const res = await fetch('/api/ai/summarize', {
      method: 'POST',
      headers: buildHeaders(userContext),
      body: JSON.stringify({ documentTitle, content, userContext }),
    });
    if (!res.ok) throw new Error('Failed to summarize document');
    return await res.json();
  },

  async getUsageStats() {
    const res = await fetch('/api/ai/usage', {
      headers: buildHeaders(),
    });
    if (!res.ok) throw new Error('Failed to get usage stats');
    return await res.json();
  },

  async getDatabaseStatus() {
    const res = await fetch('/api/db/status', {
      headers: buildHeaders(),
    });
    if (!res.ok) return { connected: false, message: 'Offline' };
    return await res.json();
  },
};
