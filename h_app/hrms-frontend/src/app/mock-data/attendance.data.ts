import { AttendanceRecord, LeaveRequest, LeaveBalance } from '../shared/models/domain.model';

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];
const daysAgo = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d); };

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: 'A001', employeeId: 'E001', date: daysAgo(0), clockIn: '09:00', clockOut: '17:30', status: 'Present', hoursWorked: 8.5 },
  { id: 'A002', employeeId: 'E001', date: daysAgo(1), clockIn: '09:15', clockOut: '17:00', status: 'Late', hoursWorked: 7.75, notes: 'Traffic delay' },
  { id: 'A003', employeeId: 'E001', date: daysAgo(2), clockIn: '08:55', clockOut: '17:45', status: 'Present', hoursWorked: 8.83 },
  { id: 'A004', employeeId: 'E002', date: daysAgo(0), clockIn: '08:30', clockOut: '17:00', status: 'Present', hoursWorked: 8.5 },
  { id: 'A005', employeeId: 'E002', date: daysAgo(1), clockIn: '08:45', status: 'Present', hoursWorked: 8 },
  { id: 'A006', employeeId: 'E003', date: daysAgo(0), clockIn: '08:00', clockOut: '18:00', status: 'Present', hoursWorked: 10 },
  { id: 'A007', employeeId: 'E005', date: daysAgo(0), status: 'Absent', clockIn: '' },
  { id: 'A008', employeeId: 'E006', date: daysAgo(0), clockIn: '09:05', clockOut: '15:30', status: 'EarlyLeave', hoursWorked: 6.4 },
  { id: 'A009', employeeId: 'E009', date: daysAgo(0), clockIn: '09:00', clockOut: '17:00', status: 'Present', hoursWorked: 8 },
  { id: 'A010', employeeId: 'E011', date: daysAgo(0), clockIn: '08:50', clockOut: '17:10', status: 'Present', hoursWorked: 8.3 },
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'L001', employeeId: 'E001', employeeName: 'Jane Doe', leaveType: 'Annual', startDate: '2026-04-20', endDate: '2026-04-24', days: 5, reason: 'Family vacation', status: 'Pending', createdAt: '2026-04-10' },
  { id: 'L002', employeeId: 'E002', employeeName: 'John Smith', leaveType: 'Sick', startDate: '2026-04-14', endDate: '2026-04-15', days: 2, reason: 'Not feeling well', status: 'Approved', approverId: 'E003', approverComment: 'Get well soon', createdAt: '2026-04-13' },
  { id: 'L003', employeeId: 'E006', employeeName: 'Emily Davis', leaveType: 'Personal', startDate: '2026-04-25', endDate: '2026-04-25', days: 1, reason: 'Personal appointment', status: 'Pending', createdAt: '2026-04-12' },
  { id: 'L004', employeeId: 'E009', employeeName: 'Robert Martinez', leaveType: 'Annual', startDate: '2026-05-01', endDate: '2026-05-05', days: 5, reason: 'Travel plans', status: 'Rejected', approverId: 'E003', approverComment: 'Critical project deadline', createdAt: '2026-04-08' },
  { id: 'L005', employeeId: 'E005', employeeName: 'Alex Turner', leaveType: 'Sick', startDate: '2026-04-15', endDate: '2026-04-15', days: 1, reason: 'Medical check-up', status: 'Approved', approverId: 'E003', createdAt: '2026-04-14' },
];

export const MOCK_LEAVE_BALANCES: LeaveBalance[] = [
  { employeeId: 'E001', annual: 20, sick: 10, personal: 5, annualUsed: 5, sickUsed: 2, personalUsed: 1 },
  { employeeId: 'E002', annual: 20, sick: 10, personal: 5, annualUsed: 8, sickUsed: 4, personalUsed: 0 },
  { employeeId: 'E003', annual: 25, sick: 10, personal: 5, annualUsed: 3, sickUsed: 1, personalUsed: 2 },
  { employeeId: 'E005', annual: 15, sick: 10, personal: 3, annualUsed: 2, sickUsed: 3, personalUsed: 0 },
  { employeeId: 'E006', annual: 20, sick: 10, personal: 5, annualUsed: 10, sickUsed: 1, personalUsed: 3 },
  { employeeId: 'E009', annual: 20, sick: 10, personal: 5, annualUsed: 6, sickUsed: 0, personalUsed: 1 },
];
