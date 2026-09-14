import { Injectable } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { PerformanceReview } from '../../shared/models/domain.model';
import { MOCK_PERFORMANCE_REVIEWS } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class PerformanceService extends BaseMockService<PerformanceReview> {
  constructor() {
    super('performance_reviews', MOCK_PERFORMANCE_REVIEWS);
  }

  async submitSelfReview(id: string, selfRating: number, selfComments: string, goalScores: Record<string, number>): Promise<PerformanceReview | null> {
    const review = await this.getById(id);
    if (!review) return null;
    const goals = review.goals.map(g => ({ ...g, selfScore: goalScores[g.id] ?? g.selfScore }));
    return this.update(id, { selfRating, selfComments, goals, status: 'ManagerReview' } as any);
  }

  async submitManagerReview(id: string, managerRating: number, managerComments: string, goalScores: Record<string, number>): Promise<PerformanceReview | null> {
    const review = await this.getById(id);
    if (!review) return null;
    const goals = review.goals.map(g => ({ ...g, managerScore: goalScores[g.id] ?? g.managerScore }));
    const finalRating = Math.round((managerRating + (review.selfRating ?? managerRating)) / 2 * 10) / 10;
    return this.update(id, { managerRating, managerComments, goals, finalRating, status: 'Completed' } as any);
  }
}
