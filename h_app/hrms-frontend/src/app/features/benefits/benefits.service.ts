import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { BenefitPackage, BenefitEnrollment } from '../../shared/models/domain.model';
import { MOCK_BENEFIT_PACKAGES, MOCK_BENEFIT_ENROLLMENTS } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class BenefitsService extends BaseMockService<BenefitPackage> {
  private enrollments = signal<BenefitEnrollment[]>(MOCK_BENEFIT_ENROLLMENTS);

  constructor() {
    super('benefit_packages', MOCK_BENEFIT_PACKAGES);
  }

  async getEnrollments(employeeId?: string): Promise<BenefitEnrollment[]> {
    await this.delay();
    if (employeeId) return this.enrollments().filter(e => e.employeeId === employeeId);
    return [...this.enrollments()];
  }

  async enroll(employeeId: string, employeeName: string, packageId: string, packageName: string): Promise<BenefitEnrollment> {
    await this.delay();
    const enrollment: BenefitEnrollment = { id: this.generateId(), employeeId, employeeName, packageId, packageName, enrollmentDate: new Date().toISOString().split('T')[0], status: 'Enrolled' };
    this.enrollments.update(items => [...items, enrollment]);
    return enrollment;
  }

  async optOut(enrollmentId: string): Promise<BenefitEnrollment | null> {
    await this.delay();
    let updated: BenefitEnrollment | null = null;
    this.enrollments.update(items => items.map(e => {
      if (e.id === enrollmentId) { updated = { ...e, status: 'OptedOut' }; return updated!; }
      return e;
    }));
    return updated;
  }
}
