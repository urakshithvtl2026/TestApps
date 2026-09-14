import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { JobPosting, Applicant } from '../../shared/models/domain.model';
import { MOCK_JOB_POSTINGS, MOCK_APPLICANTS } from '../../mock-data/recruitment.data';

@Injectable({ providedIn: 'root' })
export class RecruitmentService extends BaseMockService<JobPosting> {
  private applicants = signal<Applicant[]>(this.loadApplicants());

  constructor() {
    super('job_postings', MOCK_JOB_POSTINGS);
  }

  private loadApplicants(): Applicant[] {
    try {
      const stored = localStorage.getItem('hrms_mock_applicants');
      return stored ? JSON.parse(stored) : MOCK_APPLICANTS;
    } catch { return MOCK_APPLICANTS; }
  }

  private persistApplicants(): void {
    localStorage.setItem('hrms_mock_applicants', JSON.stringify(this.applicants()));
  }

  async getApplicants(jobPostingId?: string): Promise<Applicant[]> {
    await this.delay();
    if (jobPostingId) return this.applicants().filter(a => a.jobPostingId === jobPostingId);
    return [...this.applicants()];
  }

  async updateApplicantStage(id: string, stage: Applicant['stage']): Promise<Applicant | null> {
    await this.delay();
    let updated: Applicant | null = null;
    this.applicants.update(items => items.map(a => {
      if (a.id === id) { updated = { ...a, stage }; return updated!; }
      return a;
    }));
    this.persistApplicants();
    return updated;
  }

  async createApplicant(payload: Omit<Applicant, 'id'>): Promise<Applicant> {
    await this.delay();
    const newItem: Applicant = { ...payload, id: this.generateId() };
    this.applicants.update(items => [...items, newItem]);
    this.persistApplicants();
    return newItem;
  }
}
