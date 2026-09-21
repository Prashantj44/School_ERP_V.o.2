import { AdmissionCandidate, AdmissionStage } from '../types';
import { INITIAL_ADMISSIONS } from './mockData';

let admissionsStore = [...INITIAL_ADMISSIONS];

export const admissionsService = {
  async getCandidates(stage?: AdmissionStage | 'All'): Promise<AdmissionCandidate[]> {
    if (!stage || stage === 'All') return [...admissionsStore];
    return admissionsStore.filter((c) => c.stage === stage);
  },

  async updateStage(candidateId: string, newStage: AdmissionStage): Promise<AdmissionCandidate | null> {
    const candidate = admissionsStore.find((c) => c.id === candidateId);
    if (!candidate) return null;
    candidate.stage = newStage;
    return candidate;
  },

  async addInquiry(candidate: Omit<AdmissionCandidate, 'id' | 'applicationNumber' | 'submissionDate' | 'stage'>): Promise<AdmissionCandidate> {
    const num = `APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCand: AdmissionCandidate = {
      ...candidate,
      id: `adm-c${Date.now()}`,
      applicationNumber: num,
      submissionDate: new Date().toISOString().split('T')[0],
      stage: 'inquiry',
    };
    admissionsStore = [newCand, ...admissionsStore];
    return newCand;
  },

  async addCandidate(candidate: Omit<AdmissionCandidate, 'id' | 'applicationNumber'> & { submissionDate?: string }): Promise<AdmissionCandidate> {
    const num = `APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCand: AdmissionCandidate = {
      ...candidate,
      id: `adm-c${Date.now()}`,
      applicationNumber: num,
      submissionDate: candidate.submissionDate || new Date().toISOString().split('T')[0],
      stage: candidate.stage || 'inquiry',
    };
    admissionsStore = [newCand, ...admissionsStore];
    return newCand;
  },

  async getAdmissionsPipelineStats() {
    return {
      inquiry: admissionsStore.filter((c) => c.stage === 'inquiry').length + 24,
      application: admissionsStore.filter((c) => c.stage === 'application').length + 18,
      verification: admissionsStore.filter((c) => c.stage === 'verification').length + 12,
      interview_test: admissionsStore.filter((c) => c.stage === 'interview_test').length + 8,
      approval: admissionsStore.filter((c) => c.stage === 'approval').length + 5,
      admission: admissionsStore.filter((c) => c.stage === 'admission').length + 9,
      enrollment: admissionsStore.filter((c) => c.stage === 'enrollment').length + 42,
      conversionRate: 64.8,
      totalCapacityRemaining: 28,
    };
  },
};
