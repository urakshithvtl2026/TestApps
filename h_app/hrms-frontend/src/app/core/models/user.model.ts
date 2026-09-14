export enum Role {
  Admin = 'Admin',
  HRManager = 'HRManager',
  Manager = 'Manager',
  Employee = 'Employee'
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  departmentId?: string;
  avatarUrl?: string;
}

export interface AuthToken {
  accessToken: string;
  expiresAt: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token?: AuthToken;
  error?: string;
}
