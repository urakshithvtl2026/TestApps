import { Injectable } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { OnboardingChecklist } from '../../shared/models/domain.model';
import { MOCK_ONBOARDING } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class OnboardingService extends BaseMockService<OnboardingChecklist> {
  constructor() {
    super('onboarding', MOCK_ONBOARDING);
  }

  async toggleTask(checklistId: string, taskId: string): Promise<OnboardingChecklist | null> {
    const checklist = await this.getById(checklistId);
    if (!checklist) return null;
    const tasks = checklist.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    const completed = tasks.filter(t => t.completed).length;
    const progress = Math.round((completed / tasks.length) * 100);
    const status = progress === 100 ? 'Completed' as const : 'InProgress' as const;
    return this.update(checklistId, { tasks, progress, status } as any);
  }
}
