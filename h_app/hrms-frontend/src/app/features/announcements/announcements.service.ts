import { Injectable } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { Announcement } from '../../shared/models/domain.model';
import { MOCK_ANNOUNCEMENTS } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class AnnouncementsService extends BaseMockService<Announcement> {
  constructor() {
    super('announcements', MOCK_ANNOUNCEMENTS);
  }

  async acknowledge(announcementId: string, userId: string): Promise<Announcement | null> {
    const item = await this.getById(announcementId);
    if (!item) return null;
    if (item.acknowledgedBy.includes(userId)) return item;
    return this.update(announcementId, { acknowledgedBy: [...item.acknowledgedBy, userId] } as any);
  }
}
