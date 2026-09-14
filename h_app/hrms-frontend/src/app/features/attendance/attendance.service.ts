import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { AttendanceRecord, LeaveRequest, LeaveBalance } from '../../shared/models/domain.model';
import { MOCK_ATTENDANCE, MOCK_LEAVE_REQUESTS, MOCK_LEAVE_BALANCES } from '../../mock-data/attendance.data';

@Injectable({ providedIn: 'root' })
export class AttendanceService extends BaseMockService<AttendanceRecord> {
  private leaveRequests = signal<LeaveRequest[]>(this.loadFromStorage('hrms_mock_leave_requests', MOCK_LEAVE_REQUESTS));
  private leaveBalances = signal<LeaveBalance[]>(MOCK_LEAVE_BALANCES);

  constructor() {
    super('attendance', MOCK_ATTENDANCE);
  }

  private loadFromStorage<T>(key: string, defaults: T[]): T[] {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaults;
    } catch { return defaults; }
  }

  private persistLeaveRequests(): void {
    localStorage.setItem('hrms_mock_leave_requests', JSON.stringify(this.leaveRequests()));
  }

  async getLeaveRequests(filters?: { status?: string; employeeId?: string }): Promise<LeaveRequest[]> {
    await this.delay();
    let items = [...this.leaveRequests()];
    if (filters?.status) items = items.filter(l => l.status === filters.status);
    if (filters?.employeeId) items = items.filter(l => l.employeeId === filters.employeeId);
    return items;
  }

  async createLeaveRequest(req: Omit<LeaveRequest, 'id' | 'createdAt'>): Promise<LeaveRequest> {
    await this.delay();
    const newReq: LeaveRequest = { ...req, id: this.generateId(), createdAt: new Date().toISOString().split('T')[0] };
    this.leaveRequests.update(items => [...items, newReq]);
    this.persistLeaveRequests();
    return newReq;
  }

  async approveLeave(id: string, approverId: string, comment?: string): Promise<LeaveRequest | null> {
    await this.delay();
    let updated: LeaveRequest | null = null;
    this.leaveRequests.update(items => items.map(l => {
      if (l.id === id) { updated = { ...l, status: 'Approved', approverId, approverComment: comment }; return updated!; }
      return l;
    }));
    this.persistLeaveRequests();
    return updated;
  }

  async rejectLeave(id: string, approverId: string, comment?: string): Promise<LeaveRequest | null> {
    await this.delay();
    let updated: LeaveRequest | null = null;
    this.leaveRequests.update(items => items.map(l => {
      if (l.id === id) { updated = { ...l, status: 'Rejected', approverId, approverComment: comment }; return updated!; }
      return l;
    }));
    this.persistLeaveRequests();
    return updated;
  }

  async getLeaveBalance(employeeId: string): Promise<LeaveBalance | null> {
    await this.delay();
    return this.leaveBalances().find(b => b.employeeId === employeeId) ?? null;
  }
}
