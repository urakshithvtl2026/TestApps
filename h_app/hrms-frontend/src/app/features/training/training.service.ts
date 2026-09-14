import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { Training, TrainingAssignment } from '../../shared/models/domain.model';
import { MOCK_TRAININGS, MOCK_TRAINING_ASSIGNMENTS } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class TrainingService extends BaseMockService<Training> {
  private assignments = signal<TrainingAssignment[]>(MOCK_TRAINING_ASSIGNMENTS);

  constructor() {
    super('trainings', MOCK_TRAININGS);
  }

  async getAssignments(trainingId?: string): Promise<TrainingAssignment[]> {
    await this.delay();
    if (trainingId) return this.assignments().filter(a => a.trainingId === trainingId);
    return [...this.assignments()];
  }

  async enrollEmployee(trainingId: string, employeeId: string, employeeName: string): Promise<TrainingAssignment> {
    await this.delay();
    const assignment: TrainingAssignment = { id: this.generateId(), trainingId, employeeId, employeeName, status: 'Enrolled' };
    this.assignments.update(items => [...items, assignment]);
    return assignment;
  }
}
