import { PerformanceReview, OnboardingChecklist, Training, TrainingAssignment, Asset, BenefitPackage, BenefitEnrollment, Announcement, UserAccount, AuditLog } from '../shared/models/domain.model';

export const MOCK_PERFORMANCE_REVIEWS: PerformanceReview[] = [
  { id: 'PV001', employeeId: 'E001', employeeName: 'Jane Doe', reviewerId: 'E003', reviewerName: 'Mike Chen', period: 'Q1', year: 2026, selfRating: 4, managerRating: 4, finalRating: 4, selfComments: 'Met all project deadlines', managerComments: 'Consistent performer', goals: [{ id: 'G001', title: 'Complete API integration', description: 'Deliver API module', weight: 40, selfScore: 4, managerScore: 4, status: 'Completed' }, { id: 'G002', title: 'Improve code coverage', description: 'Achieve 80% test coverage', weight: 30, selfScore: 3, managerScore: 3, status: 'InProgress' }, { id: 'G003', title: 'Mentor junior devs', description: 'Guide two junior developers', weight: 30, selfScore: 5, managerScore: 4, status: 'Completed' }], status: 'Completed' },
  { id: 'PV002', employeeId: 'E002', employeeName: 'John Smith', reviewerId: 'E003', reviewerName: 'Mike Chen', period: 'Q1', year: 2026, selfRating: 3, goals: [{ id: 'G004', title: 'Launch marketing campaign', description: 'Q1 product launch', weight: 50, selfScore: 3, status: 'Completed' }, { id: 'G005', title: 'Social media growth', description: '20% follower increase', weight: 50, selfScore: 3, status: 'InProgress' }], status: 'ManagerReview' },
  { id: 'PV003', employeeId: 'E006', employeeName: 'Emily Davis', reviewerId: 'E003', reviewerName: 'Mike Chen', period: 'Q1', year: 2026, goals: [{ id: 'G006', title: 'Build dashboard', description: 'Admin analytics dashboard', weight: 60, status: 'InProgress' }, { id: 'G007', title: 'Documentation', description: 'Update system docs', weight: 40, status: 'NotStarted' }], status: 'SelfReview' },
];

export const MOCK_ONBOARDING: OnboardingChecklist[] = [
  { id: 'OB001', employeeId: 'E008', employeeName: 'Lisa Brown', departmentId: 'D005', startDate: '2026-04-01', status: 'InProgress', progress: 60, tasks: [
    { id: 'OT001', title: 'Setup workstation', assignedTo: 'IT', dueDate: '2026-04-02', completed: true, category: 'IT' },
    { id: 'OT002', title: 'Create email account', assignedTo: 'IT', dueDate: '2026-04-01', completed: true, category: 'IT' },
    { id: 'OT003', title: 'Sign employment contract', assignedTo: 'HR', dueDate: '2026-04-01', completed: true, category: 'HR' },
    { id: 'OT004', title: 'Complete orientation', assignedTo: 'HR', dueDate: '2026-04-05', completed: false, category: 'HR' },
    { id: 'OT005', title: 'Meet team members', assignedTo: 'Department', dueDate: '2026-04-03', completed: false, category: 'Department' },
  ]},
];

export const MOCK_TRAININGS: Training[] = [
  { id: 'T001', title: 'Angular Advanced Patterns', description: 'Deep dive into Angular signals, RxJS patterns, and performance', category: 'Technical', instructor: 'External Trainer', duration: '16 hours', startDate: '2026-05-01', endDate: '2026-05-02', status: 'Upcoming', maxParticipants: 20, enrolledCount: 12 },
  { id: 'T002', title: 'Leadership & Management', description: 'Effective leadership skills for new managers', category: 'Soft Skills', instructor: 'Sarah Johnson', duration: '8 hours', startDate: '2026-04-20', endDate: '2026-04-20', status: 'Upcoming', maxParticipants: 15, enrolledCount: 8 },
  { id: 'T003', title: 'Data Security Awareness', description: 'Annual security awareness training', category: 'Compliance', instructor: 'IT Team', duration: '4 hours', startDate: '2026-03-15', endDate: '2026-03-15', status: 'Completed', maxParticipants: 100, enrolledCount: 95 },
];

export const MOCK_TRAINING_ASSIGNMENTS: TrainingAssignment[] = [
  { id: 'TA001', trainingId: 'T001', employeeId: 'E001', employeeName: 'Jane Doe', status: 'Enrolled' },
  { id: 'TA002', trainingId: 'T001', employeeId: 'E006', employeeName: 'Emily Davis', status: 'Enrolled' },
  { id: 'TA003', trainingId: 'T003', employeeId: 'E001', employeeName: 'Jane Doe', status: 'Completed', completionDate: '2026-03-15', score: 92, certificateExpiry: '2027-03-15' },
  { id: 'TA004', trainingId: 'T003', employeeId: 'E002', employeeName: 'John Smith', status: 'Completed', completionDate: '2026-03-15', score: 88, certificateExpiry: '2027-03-15' },
];

export const MOCK_ASSETS: Asset[] = [
  { id: 'AS001', name: 'MacBook Pro 16"', category: 'Laptop', serialNumber: 'MBP-2024-001', purchaseDate: '2024-01-15', value: 2499, condition: 'Good', status: 'Assigned', assignedTo: 'E001', assignedToName: 'Jane Doe' },
  { id: 'AS002', name: 'Dell UltraSharp 27"', category: 'Monitor', serialNumber: 'DEL-MON-042', purchaseDate: '2023-06-20', value: 450, condition: 'Good', status: 'Assigned', assignedTo: 'E001', assignedToName: 'Jane Doe' },
  { id: 'AS003', name: 'ThinkPad X1 Carbon', category: 'Laptop', serialNumber: 'TP-2024-015', purchaseDate: '2024-03-01', value: 1899, condition: 'New', status: 'Assigned', assignedTo: 'E003', assignedToName: 'Mike Chen' },
  { id: 'AS004', name: 'iPhone 15 Pro', category: 'Phone', serialNumber: 'IPH-2024-007', purchaseDate: '2024-09-20', value: 999, condition: 'New', status: 'Assigned', assignedTo: 'E004', assignedToName: 'Sarah Johnson' },
  { id: 'AS005', name: 'Standing Desk', category: 'Desk', serialNumber: 'DSK-2023-022', purchaseDate: '2023-04-10', value: 650, condition: 'Good', status: 'Available' },
  { id: 'AS006', name: 'Dell Latitude 5540', category: 'Laptop', serialNumber: 'DL-2023-088', purchaseDate: '2023-08-15', value: 1200, condition: 'Fair', status: 'InRepair' },
];

export const MOCK_BENEFIT_PACKAGES: BenefitPackage[] = [
  { id: 'BP001', name: 'Premium Health Plan', description: 'Comprehensive health insurance with dental and vision', category: 'Health', provider: 'BlueCross', cost: 450, renewalDate: '2027-01-01', status: 'Active' },
  { id: 'BP002', name: 'Basic Dental Plan', description: 'Basic dental coverage', category: 'Dental', provider: 'DeltaDental', cost: 75, renewalDate: '2027-01-01', status: 'Active' },
  { id: 'BP003', name: '401(k) Retirement', description: 'Company matching up to 6%', category: 'Retirement', provider: 'Fidelity', cost: 0, renewalDate: '2027-01-01', status: 'Active' },
  { id: 'BP004', name: 'Life Insurance', description: '2x annual salary coverage', category: 'Life', provider: 'MetLife', cost: 25, renewalDate: '2027-01-01', status: 'Active' },
];

export const MOCK_BENEFIT_ENROLLMENTS: BenefitEnrollment[] = [
  { id: 'BE001', employeeId: 'E001', employeeName: 'Jane Doe', packageId: 'BP001', packageName: 'Premium Health Plan', enrollmentDate: '2020-03-01', status: 'Enrolled' },
  { id: 'BE002', employeeId: 'E001', employeeName: 'Jane Doe', packageId: 'BP003', packageName: '401(k) Retirement', enrollmentDate: '2020-03-01', status: 'Enrolled' },
  { id: 'BE003', employeeId: 'E002', employeeName: 'John Smith', packageId: 'BP001', packageName: 'Premium Health Plan', enrollmentDate: '2019-06-15', status: 'Enrolled' },
  { id: 'BE004', employeeId: 'E003', employeeName: 'Mike Chen', packageId: 'BP001', packageName: 'Premium Health Plan', enrollmentDate: '2017-01-10', status: 'Enrolled' },
  { id: 'BE005', employeeId: 'E003', employeeName: 'Mike Chen', packageId: 'BP003', packageName: '401(k) Retirement', enrollmentDate: '2017-01-10', status: 'Enrolled' },
  { id: 'BE006', employeeId: 'E003', employeeName: 'Mike Chen', packageId: 'BP004', packageName: 'Life Insurance', enrollmentDate: '2017-01-10', status: 'Enrolled' },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: 'AN001', title: 'Office Closed - Memorial Day', content: 'The office will be closed on Monday, May 25th in observance of Memorial Day. Regular business hours resume on Tuesday.', author: 'Sarah Johnson', publishDate: '2026-04-15', targetAudience: 'All', priority: 'High', status: 'Published', acknowledgedBy: ['E001', 'E002', 'E003'] },
  { id: 'AN002', title: 'New Health Benefits Provider', content: 'Starting next quarter, we are switching our health benefits provider. Please review the updated plans and enroll by the deadline.', author: 'Sarah Johnson', publishDate: '2026-04-10', targetAudience: 'All', priority: 'Urgent', status: 'Published', acknowledgedBy: ['E001'] },
  { id: 'AN003', title: 'Engineering Team Offsite', content: 'The engineering team offsite will be held on May 15-16. Please RSVP through the team channel.', author: 'Mike Chen', publishDate: '2026-04-08', targetAudience: 'Department', targetDepartmentId: 'D002', priority: 'Normal', status: 'Published', acknowledgedBy: [] },
  { id: 'AN004', title: 'Q2 Company Town Hall', content: 'Join us for the Q2 town hall on April 30th at 3pm. CEO will present company updates and take Q&A.', author: 'System Admin', publishDate: '2026-04-12', targetAudience: 'All', priority: 'Normal', status: 'Draft', acknowledgedBy: [] },
];

export const MOCK_USER_ACCOUNTS: UserAccount[] = [
  { id: 'U001', email: 'admin@company.com', firstName: 'System', lastName: 'Admin', role: 'Admin', status: 'Active', lastLogin: '2026-04-15T08:00:00', createdAt: '2020-01-01' },
  { id: 'U002', email: 'hr@company.com', firstName: 'Sarah', lastName: 'Johnson', role: 'HRManager', status: 'Active', lastLogin: '2026-04-15T08:30:00', createdAt: '2020-01-01' },
  { id: 'U003', email: 'manager@company.com', firstName: 'Mike', lastName: 'Chen', role: 'Manager', status: 'Active', lastLogin: '2026-04-14T17:00:00', createdAt: '2020-01-01' },
  { id: 'U004', email: 'employee@company.com', firstName: 'Jane', lastName: 'Doe', role: 'Employee', status: 'Active', lastLogin: '2026-04-15T09:00:00', createdAt: '2020-03-01' },
  { id: 'U005', email: 'john.smith@company.com', firstName: 'John', lastName: 'Smith', role: 'Employee', status: 'Active', lastLogin: '2026-04-13T10:00:00', createdAt: '2019-06-15' },
  { id: 'U006', email: 'disabled.user@company.com', firstName: 'Old', lastName: 'User', role: 'Employee', status: 'Inactive', createdAt: '2018-01-01' },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'AL001', userId: 'U001', userName: 'System Admin', action: 'Login', module: 'Auth', details: 'Successful login', timestamp: '2026-04-15T08:00:00', ipAddress: '192.168.1.100' },
  { id: 'AL002', userId: 'U002', userName: 'Sarah Johnson', action: 'Create', module: 'Employee', details: 'Created employee Lisa Brown (EMP008)', timestamp: '2026-04-14T10:30:00', ipAddress: '192.168.1.101' },
  { id: 'AL003', userId: 'U003', userName: 'Mike Chen', action: 'Approve', module: 'Leave', details: 'Approved leave request L002 for John Smith', timestamp: '2026-04-13T14:00:00', ipAddress: '192.168.1.102' },
  { id: 'AL004', userId: 'U002', userName: 'Sarah Johnson', action: 'Update', module: 'Payroll', details: 'Processed payroll run PR002 for April 2026', timestamp: '2026-04-10T16:00:00', ipAddress: '192.168.1.101' },
  { id: 'AL005', userId: 'U001', userName: 'System Admin', action: 'Create', module: 'User', details: 'Created user account for disabled.user@company.com', timestamp: '2026-04-09T09:00:00', ipAddress: '192.168.1.100' },
  { id: 'AL006', userId: 'U001', userName: 'System Admin', action: 'Update', module: 'Role', details: 'Updated role permissions for Manager role', timestamp: '2026-04-08T11:00:00', ipAddress: '192.168.1.100' },
];
