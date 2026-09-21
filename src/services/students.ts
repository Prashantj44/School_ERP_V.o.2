import { Student } from '../types';
import { INITIAL_STUDENTS } from './mockData';
import { getAuthHeaders } from './apiClient';

let fallbackStore: Student[] = [...INITIAL_STUDENTS];

export interface StudentFilters {
  search?: string;
  className?: string;
  section?: string;
  feeStatus?: string;
  status?: string;
}

export const studentsService = {
  async getStudents(filters?: StudentFilters): Promise<Student[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.className) params.append('className', filters.className);
      if (filters?.section) params.append('section', filters.section);
      if (filters?.feeStatus) params.append('feeStatus', filters.feeStatus);
      if (filters?.status) params.append('status', filters.status);

      const res = await fetch(`/api/students?${params.toString()}`, {
        headers: getAuthHeaders(),
      });

      if (res.status === 403) {
        console.warn('[RBAC Security] Access to students roster denied by server');
        return [];
      }

      if (res.ok) {
        const data = await res.json();
        return data;
      }
    } catch {
      // Fallback
    }

    // Scoped client fallback
    const role = (typeof localStorage !== 'undefined' && localStorage.getItem('erp_current_role')) || 'admin';
    let result = [...fallbackStore];

    if (role === 'student') {
      result = result.filter((s) => s.id === 'stu-001');
    } else if (role === 'parent') {
      result = result.filter((s) => ['stu-001', 'stu-006'].includes(s.id));
    } else if (role === 'teacher') {
      result = result.filter((s) => ['Class 10', 'Class 11'].includes(s.className));
    }

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.admissionId.toLowerCase().includes(q) ||
          s.parent.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q)
      );
    }
    if (filters?.className && filters.className !== 'All') {
      result = result.filter((s) => s.className === filters.className);
    }
    if (filters?.section && filters.section !== 'All') {
      result = result.filter((s) => s.section === filters.section);
    }
    if (filters?.feeStatus && filters.feeStatus !== 'All') {
      result = result.filter((s) => s.feeStatus === filters.feeStatus);
    }
    if (filters?.status && filters.status !== 'All') {
      result = result.filter((s) => s.status === filters.status);
    }
    return result;
  },

  async getStudentById(id: string): Promise<Student | undefined> {
    try {
      const res = await fetch(`/api/students/${id}`, {
        headers: getAuthHeaders(),
      });
      if (res.status === 403) {
        console.warn(`[RBAC Security] Access to student ${id} forbidden`);
        return undefined;
      }
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const role = (typeof localStorage !== 'undefined' && localStorage.getItem('erp_current_role')) || 'admin';
    if (role === 'student' && id !== 'stu-001' && id !== 'ADM-2023-0104') {
      return undefined;
    }
    if (role === 'parent' && !['stu-001', 'stu-006'].includes(id)) {
      return undefined;
    }

    return fallbackStore.find((s) => s.id === id || s.admissionId === id);
  },

  async addStudent(data: Omit<Student, 'id' | 'fullName'>): Promise<Student> {
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const nextIndex = fallbackStore.length + 1;
    const admissionId = `ADM-2026-${String(nextIndex).padStart(4, '0')}`;
    const newStudent: Student = {
      ...data,
      id: `stu-${String(nextIndex).padStart(3, '0')}`,
      admissionId,
      fullName: `${data.firstName} ${data.lastName}`,
    };
    fallbackStore = [newStudent, ...fallbackStore];
    return newStudent;
  },

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student | null> {
    const idx = fallbackStore.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    fallbackStore[idx] = { ...fallbackStore[idx], ...updates };
    return fallbackStore[idx];
  },

  async deleteStudent(id: string): Promise<boolean> {
    const initialLen = fallbackStore.length;
    fallbackStore = fallbackStore.filter((s) => s.id !== id);
    return fallbackStore.length < initialLen;
  },
};
