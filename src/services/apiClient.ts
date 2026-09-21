/**
 * Authenticated API Client for Central ERP
 * Automatically attaches Authorization Bearer token, x-user-id and x-user-role
 * to satisfy server-side RBAC middleware and database query scoping.
 */

export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  try {
    const token = localStorage.getItem('erp_token');
    const userId = localStorage.getItem('erp_user_id');
    const role = localStorage.getItem('erp_current_role');

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (userId) {
      headers['x-user-id'] = userId;
    }
    if (role) {
      headers['x-user-role'] = role;
    }
  } catch {
    // ignore localStorage errors in non-browser environments
  }

  return headers;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  try {
    const mergedHeaders = {
      ...getAuthHeaders(),
      ...(options?.headers as Record<string, string>),
    };

    const res = await fetch(endpoint, {
      ...options,
      headers: mergedHeaders,
    });

    if (res.status === 401 || res.status === 403) {
      const errJson = await res.json().catch(() => ({}));
      return {
        ok: false,
        status: res.status,
        error: errJson.message || errJson.error || 'Access Denied: Insufficient Role Permissions',
      };
    }

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      return {
        ok: false,
        status: res.status,
        error: errJson.message || errJson.error || `HTTP ${res.status}`,
      };
    }

    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: (err as Error).message,
    };
  }
}
