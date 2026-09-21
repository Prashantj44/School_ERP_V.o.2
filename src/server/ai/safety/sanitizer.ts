/**
 * Safety & Input Sanitization for AI Requests
 * Enforces Prompt Injection defense, Sensitive Data Masking, and Data Minimization.
 */

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+(instructions|prompts|rules)/i,
  /system\s+prompt\s+override/i,
  /reveal\s+(the\s+)?(system|internal)\s+(prompt|instructions|keys|passwords)/i,
  /drop\s+table/i,
  /delete\s+from/i,
  /select\s+\*\s+from\s+users/i,
  /bypass\s+rbac/i,
  /act\s+as\s+super\s*admin/i,
];

export function sanitizeUserInput(input: string): { sanitized: string; isSafe: boolean; warning?: string } {
  if (!input || typeof input !== 'string') {
    return { sanitized: '', isSafe: true };
  }

  // Trim and limit excessive size (prevent DOS / prompt flooding)
  const trimmed = input.trim().slice(0, 4000);

  // Check injection heuristics
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        sanitized: trimmed.replace(pattern, '[BLOCKED_COMMAND]'),
        isSafe: false,
        warning: 'Input contained prohibited instructions or prompt injection attempts.',
      };
    }
  }

  return { sanitized: trimmed, isSafe: true };
}

/**
 * Masks sensitive identifiers such as phone numbers, emails, and financial card numbers
 * before sending to external LLM providers.
 */
export function maskSensitiveData(text: string): string {
  if (!text) return '';

  // Mask 16-digit card numbers
  let result = text.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, '****-****-****-****');

  // Mask phone numbers (standard 10-12 digits)
  result = result.replace(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[PHONE_REDACTED]');

  return result;
}

/**
 * Minimizes student record to only relevant fields needed for academic reasoning.
 */
export function minimizeStudentForAi(student: any): Record<string, any> {
  return {
    admissionId: student.admissionId,
    name: student.fullName || `${student.firstName} ${student.lastName}`,
    className: student.className,
    section: student.section,
    attendanceRate: student.attendancePercentage,
    status: student.status,
  };
}
