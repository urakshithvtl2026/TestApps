import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { UserAccount, AuditLog } from '../../shared/models/domain.model';
import { MOCK_USER_ACCOUNTS, MOCK_AUDIT_LOGS } from '../../mock-data/all-mock-data.data';

@Injectable({ providedIn: 'root' })
export class UsersRolesService extends BaseMockService<UserAccount> {
  private auditLogs = signal<AuditLog[]>(MOCK_AUDIT_LOGS);

  constructor() {
    super('user_accounts', MOCK_USER_ACCOUNTS);
  }

  async getAuditLogs(): Promise<AuditLog[]> {
    await this.delay();
    return [...this.auditLogs()].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
}
