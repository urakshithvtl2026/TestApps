// Attendance & Leave
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  clockIn: string;
  clockOut?: string;
  status: 'Present' | 'Late' | 'EarlyLeave' | 'Absent' | 'Holiday';
  hoursWorked?: number;
  notes?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity' | 'Unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  approverId?: string;
  approverComment?: string;
  createdAt: string;
}

export interface LeaveBalance {
  employeeId: string;
  annual: number;
  sick: number;
  personal: number;
  annualUsed: number;
  sickUsed: number;
  personalUsed: number;
}

// Payroll
export interface PayrollRun {
  id: string;
  month: string;
  year: number;
  status: 'Draft' | 'Processing' | 'PendingApproval' | 'Approved' | 'Paid';
  totalAmount: number;
  employeeCount: number;
  processedDate?: string;
  approvedBy?: string;
}

export interface Payslip {
  id: string;
  payrollRunId: string;
  employeeId: string;
  employeeName: string;
  month: string;
  year: number;
  baseSalary: number;
  allowances: { name: string; amount: number }[];
  deductions: { name: string; amount: number }[];
  grossPay: number;
  netPay: number;
  status: 'Generated' | 'Approved' | 'Paid';
}

// Recruitment
export interface JobPosting {
  id: string;
  title: string;
  departmentId: string;
  positionLevel: string;
  description: string;
  requirements: string;
  location: string;
  type: 'FullTime' | 'PartTime' | 'Contract' | 'Remote';
  status: 'Open' | 'Closed' | 'OnHold';
  openings: number;
  postedDate: string;
  closingDate?: string;
}

export interface Applicant {
  id: string;
  jobPostingId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  resumeUrl?: string;
  stage: 'Applied' | 'Screened' | 'Interview' | 'Offer' | 'Hired' | 'Rejected';
  appliedDate: string;
  rating?: number;
  notes?: string;
  interviewDate?: string;
}

// Performance
export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewerId: string;
  reviewerName: string;
  period: string;
  year: number;
  selfRating?: number;
  managerRating?: number;
  finalRating?: number;
  selfComments?: string;
  managerComments?: string;
  goals: PerformanceGoal[];
  status: 'Draft' | 'SelfReview' | 'ManagerReview' | 'Completed';
}

export interface PerformanceGoal {
  id: string;
  title: string;
  description: string;
  weight: number;
  selfScore?: number;
  managerScore?: number;
  status: 'NotStarted' | 'InProgress' | 'Completed';
}

// Onboarding
export interface OnboardingChecklist {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentId: string;
  startDate: string;
  status: 'InProgress' | 'Completed' | 'Overdue';
  tasks: OnboardingTask[];
  progress: number;
}

export interface OnboardingTask {
  id: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  completed: boolean;
  category: 'IT' | 'HR' | 'Department' | 'Admin';
}

// Training
export interface Training {
  id: string;
  title: string;
  description: string;
  category: string;
  instructor: string;
  duration: string;
  startDate: string;
  endDate: string;
  status: 'Upcoming' | 'InProgress' | 'Completed' | 'Cancelled';
  maxParticipants: number;
  enrolledCount: number;
}

export interface TrainingAssignment {
  id: string;
  trainingId: string;
  employeeId: string;
  employeeName: string;
  status: 'Enrolled' | 'InProgress' | 'Completed' | 'Failed';
  completionDate?: string;
  score?: number;
  certificateExpiry?: string;
}

// Assets
export interface Asset {
  id: string;
  name: string;
  category: 'Laptop' | 'Monitor' | 'Phone' | 'Desk' | 'Chair' | 'Vehicle' | 'Software' | 'Other';
  serialNumber: string;
  purchaseDate: string;
  value: number;
  condition: 'New' | 'Good' | 'Fair' | 'Poor';
  status: 'Available' | 'Assigned' | 'InRepair' | 'Retired';
  assignedTo?: string;
  assignedToName?: string;
}

// Benefits
export interface BenefitPackage {
  id: string;
  name: string;
  description: string;
  category: 'Health' | 'Dental' | 'Vision' | 'Life' | 'Retirement' | 'Other';
  provider: string;
  cost: number;
  renewalDate: string;
  status: 'Active' | 'Inactive';
}

export interface BenefitEnrollment {
  id: string;
  employeeId: string;
  employeeName: string;
  packageId: string;
  packageName: string;
  enrollmentDate: string;
  status: 'Enrolled' | 'OptedOut' | 'Pending';
}

// Announcements
export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  publishDate: string;
  targetAudience: 'All' | 'Department' | 'Location';
  targetDepartmentId?: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Draft' | 'Published' | 'Archived';
  acknowledgedBy: string[];
}

// Users & Roles & Audit
export interface UserAccount {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: 'Active' | 'Inactive' | 'Locked';
  lastLogin?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}
