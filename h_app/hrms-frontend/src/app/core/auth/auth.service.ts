import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Role, User, AuthToken, LoginRequest, LoginResponse } from '../models/user.model';

const MOCK_USERS: { email: string; password: string; user: User }[] = [
  {
    email: 'admin@company.com', password: 'Admin123!',
    user: { id: 'U001', email: 'admin@company.com', firstName: 'System', lastName: 'Admin', role: Role.Admin }
  },
  {
    email: 'hr@company.com', password: 'Hr123!',
    user: { id: 'U002', email: 'hr@company.com', firstName: 'Sarah', lastName: 'Johnson', role: Role.HRManager, departmentId: 'D001' }
  },
  {
    email: 'manager@company.com', password: 'Manager123!',
    user: { id: 'U003', email: 'manager@company.com', firstName: 'Mike', lastName: 'Chen', role: Role.Manager, departmentId: 'D002' }
  },
  {
    email: 'employee@company.com', password: 'Employee123!',
    user: { id: 'U004', email: 'employee@company.com', firstName: 'Jane', lastName: 'Doe', role: Role.Employee, departmentId: 'D002' }
  }
];

const TOKEN_KEY = 'hrms_auth_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _token = signal<AuthToken | null>(this.loadToken());
  readonly currentUser = computed(() => this._token()?.user ?? null);
  readonly isAuthenticated = computed(() => !!this._token() && (this._token()!.expiresAt > Date.now()));
  readonly currentRole = computed(() => this.currentUser()?.role ?? null);

  constructor(private router: Router) {}

  login(req: LoginRequest): LoginResponse {
    const found = MOCK_USERS.find(u => u.email === req.email && u.password === req.password);
    if (!found) {
      return { success: false, error: 'Invalid email or password' };
    }
    const token: AuthToken = {
      accessToken: 'mock-jwt-' + btoa(JSON.stringify(found.user)),
      expiresAt: Date.now() + 8 * 60 * 60 * 1000,
      user: found.user
    };
    localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
    this._token.set(token);
    return { success: true, token };
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
    this.router.navigate(['/login']);
  }

  hasRole(...roles: Role[]): boolean {
    const current = this.currentRole();
    return current ? roles.includes(current) : false;
  }

  getToken(): string | null {
    return this._token()?.accessToken ?? null;
  }

  private loadToken(): AuthToken | null {
    try {
      const raw = localStorage.getItem(TOKEN_KEY);
      if (!raw) return null;
      const token: AuthToken = JSON.parse(raw);
      if (token.expiresAt < Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      return token;
    } catch {
      return null;
    }
  }
}
