import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { Role } from './core/models/user.model';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./core/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'forbidden',
    loadComponent: () => import('./core/auth/forbidden/forbidden.component').then(m => m.ForbiddenComponent)
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'employees',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager, Role.Manager] },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/employee/employee-list/employee-list.component').then(m => m.EmployeeListComponent)
          },
          {
            path: 'new',
            loadComponent: () => import('./features/employee/employee-form/employee-form.component').then(m => m.EmployeeFormComponent)
          },
          {
            path: ':id',
            loadComponent: () => import('./features/employee/employee-detail/employee-detail.component').then(m => m.EmployeeDetailComponent)
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./features/employee/employee-form/employee-form.component').then(m => m.EmployeeFormComponent)
          }
        ]
      },
      {
        path: 'attendance',
        loadComponent: () => import('./features/attendance/attendance-list/attendance-list.component').then(m => m.AttendanceListComponent)
      },
      {
        path: 'leave',
        loadComponent: () => import('./features/attendance/leave-list/leave-list.component').then(m => m.LeaveListComponent)
      },
      {
        path: 'payroll',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager] },
        loadComponent: () => import('./features/payroll/payroll-list/payroll-list.component').then(m => m.PayrollListComponent)
      },
      {
        path: 'recruitment',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager] },
        loadComponent: () => import('./features/recruitment/recruitment-list/recruitment-list.component').then(m => m.RecruitmentListComponent)
      },
      {
        path: 'performance',
        loadComponent: () => import('./features/performance/performance-list/performance-list.component').then(m => m.PerformanceListComponent)
      },
      {
        path: 'organization',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager] },
        loadComponent: () => import('./features/organization/organization.component').then(m => m.OrganizationComponent)
      },
      {
        path: 'onboarding',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager] },
        loadComponent: () => import('./features/onboarding/onboarding.component').then(m => m.OnboardingComponent)
      },
      {
        path: 'training',
        loadComponent: () => import('./features/training/training.component').then(m => m.TrainingComponent)
      },
      {
        path: 'assets',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager] },
        loadComponent: () => import('./features/assets/assets.component').then(m => m.AssetsComponent)
      },
      {
        path: 'benefits',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager, Role.Employee] },
        loadComponent: () => import('./features/benefits/benefits.component').then(m => m.BenefitsComponent)
      },
      {
        path: 'announcements',
        loadComponent: () => import('./features/announcements/announcements.component').then(m => m.AnnouncementsComponent)
      },
      {
        path: 'users-roles',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin] },
        loadComponent: () => import('./features/users-roles/users-roles.component').then(m => m.UsersRolesComponent)
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { roles: [Role.Admin, Role.HRManager] },
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
