import { Injectable } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { Asset } from '../../shared/models/domain.model';
import { MOCK_ASSETS } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class AssetsService extends BaseMockService<Asset> {
  constructor() {
    super('assets', MOCK_ASSETS);
  }

  async assignAsset(assetId: string, employeeId: string, employeeName: string): Promise<Asset | null> {
    return this.update(assetId, { status: 'Assigned', assignedTo: employeeId, assignedToName: employeeName } as any);
  }

  async returnAsset(assetId: string): Promise<Asset | null> {
    return this.update(assetId, { status: 'Available', assignedTo: undefined, assignedToName: undefined } as any);
  }
}
