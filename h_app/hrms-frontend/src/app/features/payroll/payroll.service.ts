import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { PayrollRun, Payslip } from '../../shared/models/domain.model';
import { MOCK_PAYROLL_RUNS, MOCK_PAYSLIPS } from '../../mock-data/payroll.data';

@Injectable({ providedIn: 'root' })
export class PayrollService extends BaseMockService<PayrollRun> {
  private payslips = signal<Payslip[]>(MOCK_PAYSLIPS);

  constructor() {
    super('payroll_runs', MOCK_PAYROLL_RUNS);
  }

  async getPayslips(payrollRunId: string): Promise<Payslip[]> {
    await this.delay();
    return this.payslips().filter(p => p.payrollRunId === payrollRunId);
  }

  async getPayslipByEmployee(employeeId: string): Promise<Payslip[]> {
    await this.delay();
    return this.payslips().filter(p => p.employeeId === employeeId);
  }

  async approvePayroll(id: string, approvedBy: string): Promise<PayrollRun | null> {
    return this.update(id, { status: 'Approved', approvedBy } as any);
  }
}
