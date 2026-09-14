import { Department, Position } from '../shared/models/employee.model';

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'D001', name: 'Human Resources', code: 'HR', managerId: 'E004', description: 'HR department handling recruitment, employee relations, and compliance', headCount: 3 },
  { id: 'D002', name: 'Engineering', code: 'ENG', managerId: 'E003', description: 'Software development and engineering', headCount: 5 },
  { id: 'D003', name: 'Marketing', code: 'MKT', managerId: 'E003', description: 'Marketing and brand management', headCount: 3 },
  { id: 'D004', name: 'Finance', code: 'FIN', managerId: 'E003', description: 'Financial operations and accounting', headCount: 2 },
  { id: 'D005', name: 'Operations', code: 'OPS', managerId: 'E004', description: 'Business operations and logistics', headCount: 1 },
];

export const MOCK_POSITIONS: Position[] = [
  { id: 'P001', title: 'HR Manager', departmentId: 'D001', level: 'Manager', description: 'Oversee HR operations' },
  { id: 'P002', title: 'Engineering Manager', departmentId: 'D002', level: 'Manager', description: 'Lead engineering teams' },
  { id: 'P003', title: 'Software Engineer', departmentId: 'D002', level: 'Mid', description: 'Develop and maintain software' },
  { id: 'P004', title: 'Senior Software Engineer', departmentId: 'D002', level: 'Senior', description: 'Senior development role' },
  { id: 'P005', title: 'Marketing Specialist', departmentId: 'D003', level: 'Mid', description: 'Marketing campaigns and content' },
  { id: 'P006', title: 'Financial Analyst', departmentId: 'D004', level: 'Mid', description: 'Financial analysis and reporting' },
  { id: 'P007', title: 'Operations Associate', departmentId: 'D005', level: 'Junior', description: 'Support operations activities' },
];
