export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  departmentId: string;
  positionId: string;
  managerId?: string;
  hireDate: string;
  contractType: 'Permanent' | 'Contract' | 'Intern';
  contractEndDate?: string;
  status: 'Active' | 'OnLeave' | 'Terminated' | 'Resigned';
  address: string;
  city: string;
  baseSalary: number;
  avatarUrl?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  managerId?: string;
  parentDepartmentId?: string;
  description: string;
  headCount?: number;
}

export interface Position {
  id: string;
  title: string;
  departmentId: string;
  level: 'Junior' | 'Mid' | 'Senior' | 'Lead' | 'Manager' | 'Director';
  description: string;
}
