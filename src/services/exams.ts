import { Exam, MarkEntry } from '../types';
import { INITIAL_EXAMS, INITIAL_MARKS } from './mockData';
import { getAuthHeaders } from './apiClient';

let examsStore = [...INITIAL_EXAMS];
let marksStore = [...INITIAL_MARKS];

export const examsService = {
  async getExams(): Promise<Exam[]> {
    try {
      const res = await fetch('/api/exams', {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return [...examsStore];
  },

  async getMarksForExam(examId: string, subject: string): Promise<MarkEntry[]> {
    try {
      const res = await fetch(`/api/exams/marks?examId=${examId}&subject=${encodeURIComponent(subject)}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const all = await res.json();
        return all.filter((m: any) => m.examId === examId && m.subject === subject);
      }
    } catch {
      // Fallback
    }
    return marksStore.filter((m) => m.examId === examId && m.subject === subject);
  },

  async updateMark(
    studentId: string,
    examId: string,
    subject: string,
    marksObtained: number,
    remarks = ''
  ): Promise<MarkEntry> {
    const idx = marksStore.findIndex((m) => m.studentId === studentId && m.examId === examId && m.subject === subject);
    const grade = marksObtained >= 90 ? 'A1' : marksObtained >= 80 ? 'A2' : marksObtained >= 70 ? 'B1' : marksObtained >= 60 ? 'B2' : 'C1';

    if (idx !== -1) {
      marksStore[idx] = {
        ...marksStore[idx],
        marksObtained,
        grade,
        remarks: remarks || marksStore[idx].remarks,
      };
      return marksStore[idx];
    } else {
      const newEntry: MarkEntry = {
        studentId,
        admissionId: 'ADM-2026',
        studentName: 'Student',
        rollNo: '10A-XX',
        subject,
        examId,
        maxMarks: 100,
        marksObtained,
        isAbsent: false,
        grade,
        remarks,
      };
      marksStore.push(newEntry);
      return newEntry;
    }
  },

  async getStudentReportCard(studentId: string, examId: string) {
    try {
      const res = await fetch(`/api/exams/report-card/${studentId}?examId=${examId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          exam: examsStore.find((e) => e.id === examId) || examsStore[0],
          marks: data.subjects || [],
          totalMax: data.totalMarks || 400,
          totalObtained: data.obtainedMarks || 356,
          percentage: data.percentage || 89.0,
          overallGrade: `${data.overallGrade} (Outstanding)`,
          rankInClass: data.rankInClass || 2,
          attendanceRate: data.attendanceRate || 95.8,
          teacherRemarks: data.principalRemarks || 'Excellent performance throughout.',
        };
      }
    } catch {
      // Fallback
    }

    const studentMarks = marksStore.filter((m) => m.studentId === studentId && m.examId === examId);
    const totalMax = studentMarks.reduce((acc, m) => acc + m.maxMarks, 0);
    const totalObtained = studentMarks.reduce((acc, m) => acc + m.marksObtained, 0);
    const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

    return {
      exam: examsStore.find((e) => e.id === examId) || examsStore[0],
      marks: studentMarks,
      totalMax,
      totalObtained,
      percentage: Number(percentage.toFixed(1)),
      overallGrade: percentage >= 90 ? 'A1 (Outstanding)' : percentage >= 80 ? 'A2 (Excellent)' : 'B1 (Very Good)',
      rankInClass: 3,
      attendanceRate: 96.2,
      teacherRemarks: 'Consistent effort, remarkable conceptual grasp in science and math.',
    };
  },
};
