import { AcademicClass, Subject, TimetableSlot, Assignment } from '../types';
import { INITIAL_CLASSES, INITIAL_SUBJECTS, INITIAL_TIMETABLE, INITIAL_ASSIGNMENTS } from './mockData';

let classesStore = [...INITIAL_CLASSES];
let subjectsStore = [...INITIAL_SUBJECTS];
let timetableStore = [...INITIAL_TIMETABLE];
let assignmentsStore = [...INITIAL_ASSIGNMENTS];

export const academicsService = {
  async getClasses(): Promise<AcademicClass[]> {
    return [...classesStore];
  },

  async getSubjects(): Promise<Subject[]> {
    return [...subjectsStore];
  },

  async getTimetable(className = 'Class 10', section = 'A'): Promise<TimetableSlot[]> {
    return timetableStore.filter((t) => t.className === className && t.section === section);
  },

  async getAssignments(filters?: { className?: string; section?: string; status?: string }): Promise<Assignment[]> {
    let result = [...assignmentsStore];
    if (filters?.className && filters.className !== 'All') {
      result = result.filter((a) => a.className === filters.className);
    }
    if (filters?.status && filters.status !== 'All') {
      result = result.filter((a) => a.status === filters.status);
    }
    return result;
  },

  async createAssignment(assignment: Omit<Assignment, 'id' | 'submissionsCount'>): Promise<Assignment> {
    const newAsg: Assignment = {
      ...assignment,
      id: `asg-${Date.now()}`,
      submissionsCount: 0,
    };
    assignmentsStore = [newAsg, ...assignmentsStore];
    return newAsg;
  },
};
