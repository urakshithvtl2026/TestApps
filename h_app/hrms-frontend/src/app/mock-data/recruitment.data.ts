import { JobPosting, Applicant } from '../shared/models/domain.model';

export const MOCK_JOB_POSTINGS: JobPosting[] = [
  { id: 'J001', title: 'Senior Frontend Developer', departmentId: 'D002', positionLevel: 'Senior', description: 'We are looking for an experienced frontend developer...', requirements: 'Angular, TypeScript, 5+ years experience', location: 'San Francisco', type: 'FullTime', status: 'Open', openings: 2, postedDate: '2026-03-15', closingDate: '2026-05-15' },
  { id: 'J002', title: 'Marketing Coordinator', departmentId: 'D003', positionLevel: 'Mid', description: 'Coordinate marketing campaigns and events...', requirements: 'Marketing experience, communication skills', location: 'New York', type: 'FullTime', status: 'Open', openings: 1, postedDate: '2026-04-01', closingDate: '2026-05-01' },
  { id: 'J003', title: 'Financial Analyst Intern', departmentId: 'D004', positionLevel: 'Junior', description: 'Support financial analysis and reporting...', requirements: 'Finance degree, Excel skills', location: 'Remote', type: 'Contract', status: 'Open', openings: 3, postedDate: '2026-04-05' },
  { id: 'J004', title: 'DevOps Engineer', departmentId: 'D002', positionLevel: 'Mid', description: 'Manage CI/CD pipelines and infrastructure...', requirements: 'AWS, Docker, Kubernetes, 3+ years', location: 'Austin', type: 'FullTime', status: 'Closed', openings: 1, postedDate: '2026-01-10', closingDate: '2026-03-10' },
];

export const MOCK_APPLICANTS: Applicant[] = [
  { id: 'AP001', jobPostingId: 'J001', firstName: 'Tom', lastName: 'Hardy', email: 'tom.h@email.com', phone: '+1-555-0201', stage: 'Interview', appliedDate: '2026-03-20', rating: 4, interviewDate: '2026-04-18', notes: 'Strong Angular skills' },
  { id: 'AP002', jobPostingId: 'J001', firstName: 'Nina', lastName: 'Patel', email: 'nina.p@email.com', phone: '+1-555-0202', stage: 'Screened', appliedDate: '2026-03-22', rating: 3 },
  { id: 'AP003', jobPostingId: 'J001', firstName: 'Carlos', lastName: 'Rivera', email: 'carlos.r@email.com', phone: '+1-555-0203', stage: 'Applied', appliedDate: '2026-04-01' },
  { id: 'AP004', jobPostingId: 'J001', firstName: 'Yuki', lastName: 'Tanaka', email: 'yuki.t@email.com', phone: '+1-555-0204', stage: 'Offer', appliedDate: '2026-03-18', rating: 5, notes: 'Excellent candidate' },
  { id: 'AP005', jobPostingId: 'J002', firstName: 'Emma', lastName: 'Wilson', email: 'emma.w@email.com', phone: '+1-555-0205', stage: 'Applied', appliedDate: '2026-04-05' },
  { id: 'AP006', jobPostingId: 'J002', firstName: 'Liam', lastName: 'Brown', email: 'liam.b@email.com', phone: '+1-555-0206', stage: 'Rejected', appliedDate: '2026-04-02', notes: 'Insufficient experience' },
  { id: 'AP007', jobPostingId: 'J003', firstName: 'Sophie', lastName: 'Chen', email: 'sophie.c@email.com', phone: '+1-555-0207', stage: 'Hired', appliedDate: '2026-04-06', rating: 4 },
];
