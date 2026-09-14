import { PayrollRun, Payslip } from '../shared/models/domain.model';

export const MOCK_PAYROLL_RUNS: PayrollRun[] = [
  { id: 'PR001', month: 'March', year: 2026, status: 'Paid', totalAmount: 498000, employeeCount: 10, processedDate: '2026-03-28', approvedBy: 'E004' },
  { id: 'PR002', month: 'April', year: 2026, status: 'PendingApproval', totalAmount: 502000, employeeCount: 10, processedDate: '2026-04-10' },
  { id: 'PR003', month: 'February', year: 2026, status: 'Paid', totalAmount: 495000, employeeCount: 10, processedDate: '2026-02-26', approvedBy: 'E004' },
];

export const MOCK_PAYSLIPS: Payslip[] = [
  { id: 'PS001', payrollRunId: 'PR002', employeeId: 'E001', employeeName: 'Jane Doe', month: 'April', year: 2026, baseSalary: 6250, allowances: [{ name: 'Housing', amount: 1000 }, { name: 'Transport', amount: 300 }], deductions: [{ name: 'Tax', amount: 1200 }, { name: 'Insurance', amount: 200 }], grossPay: 7550, netPay: 6150, status: 'Generated' },
  { id: 'PS002', payrollRunId: 'PR002', employeeId: 'E002', employeeName: 'John Smith', month: 'April', year: 2026, baseSalary: 6833, allowances: [{ name: 'Housing', amount: 1200 }, { name: 'Transport', amount: 300 }], deductions: [{ name: 'Tax', amount: 1400 }, { name: 'Insurance', amount: 200 }], grossPay: 8333, netPay: 6733, status: 'Generated' },
  { id: 'PS003', payrollRunId: 'PR002', employeeId: 'E003', employeeName: 'Mike Chen', month: 'April', year: 2026, baseSalary: 7917, allowances: [{ name: 'Housing', amount: 1500 }, { name: 'Transport', amount: 400 }, { name: 'Management', amount: 500 }], deductions: [{ name: 'Tax', amount: 1800 }, { name: 'Insurance', amount: 250 }], grossPay: 10317, netPay: 8267, status: 'Generated' },
];
