import { Component, Input, Output, EventEmitter, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../core/auth/auth.service';
import { Role } from '../../core/models/user.model';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: Role[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, MatListModule, MatTooltipModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <div class="sidebar-header">
        <mat-icon class="brand-icon">business</mat-icon>
        @if (!collapsed) {
          <span class="brand-text">HRMS</span>
        }
      </div>
      <nav class="nav-list">
        @for (item of visibleNavItems(); track item.route) {
          <a class="nav-item" [routerLink]="item.route" routerLinkActive="active"
             [matTooltip]="collapsed ? item.label : ''" matTooltipPosition="right">
            <mat-icon>{{ item.icon }}</mat-icon>
            @if (!collapsed) {
              <span class="nav-label">{{ item.label }}</span>
            }
          </a>
        }
      </nav>
      <div class="sidebar-footer">
        <button class="toggle-btn" (click)="toggle.emit()">
          <mat-icon>{{ collapsed ? 'chevron_right' : 'chevron_left' }}</mat-icon>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed; top: 0; left: 0; bottom: 0;
      width: 260px; background: white; border-right: 1px solid #eee;
      display: flex; flex-direction: column; z-index: 100;
      transition: width 0.3s ease; overflow: hidden;
    }
    .sidebar.collapsed { width: 64px; }
    .sidebar-header {
      display: flex; align-items: center; gap: 8px; padding: 16px;
      height: 64px; border-bottom: 1px solid #eee;
    }
    .brand-icon { color: #1976d2; font-size: 28px; width: 28px; height: 28px; }
    .brand-text { font-size: 1.25rem; font-weight: 700; color: #1976d2; white-space: nowrap; }
    .nav-list { flex: 1; overflow-y: auto; padding: 8px 0; }
    .nav-item {
      display: flex; align-items: center; gap: 16px; padding: 8px 16px;
      margin: 2px 8px; border-radius: 8px; color: #616161;
      cursor: pointer; text-decoration: none;
      transition: background-color 0.15s ease, color 0.15s ease; white-space: nowrap;
    }
    .nav-item:hover { background: #f5f5f5; color: #212121; }
    .nav-item.active { background: rgba(25,118,210,0.08); color: #1976d2; font-weight: 500; }
    .nav-item.active mat-icon { color: #1976d2; }
    .nav-label { font-size: 0.875rem; }
    .sidebar-footer { border-top: 1px solid #eee; padding: 8px; }
    .toggle-btn {
      width: 100%; display: flex; align-items: center; justify-content: center;
      padding: 8px; border: none; background: none; cursor: pointer;
      border-radius: 8px; color: #757575;
    }
    .toggle-btn:hover { background: #f5f5f5; }
    @media (max-width: 767px) { .sidebar { display: none; } }
  `]
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() toggle = new EventEmitter<void>();

  private allRoles = [Role.Admin, Role.HRManager, Role.Manager, Role.Employee];

  private navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard', roles: this.allRoles },
    { label: 'Employees', icon: 'people', route: '/employees', roles: [Role.Admin, Role.HRManager, Role.Manager] },
    { label: 'Attendance', icon: 'schedule', route: '/attendance', roles: this.allRoles },
    { label: 'Leave', icon: 'event_busy', route: '/leave', roles: this.allRoles },
    { label: 'Payroll', icon: 'payments', route: '/payroll', roles: [Role.Admin, Role.HRManager] },
    { label: 'Recruitment', icon: 'person_search', route: '/recruitment', roles: [Role.Admin, Role.HRManager] },
    { label: 'Performance', icon: 'trending_up', route: '/performance', roles: this.allRoles },
    { label: 'Organization', icon: 'account_tree', route: '/organization', roles: [Role.Admin, Role.HRManager] },
    { label: 'Onboarding', icon: 'flight_land', route: '/onboarding', roles: [Role.Admin, Role.HRManager] },
    { label: 'Training', icon: 'school', route: '/training', roles: this.allRoles },
    { label: 'Assets', icon: 'devices', route: '/assets', roles: [Role.Admin, Role.HRManager] },
    { label: 'Benefits', icon: 'health_and_safety', route: '/benefits', roles: [Role.Admin, Role.HRManager, Role.Employee] },
    { label: 'Announcements', icon: 'campaign', route: '/announcements', roles: this.allRoles },
    { label: 'Users & Roles', icon: 'admin_panel_settings', route: '/users-roles', roles: [Role.Admin] },
    { label: 'Reports', icon: 'assessment', route: '/reports', roles: [Role.Admin, Role.HRManager] },
  ];

  constructor(private auth: AuthService) {}

  visibleNavItems = computed(() => {
    const role = this.auth.currentRole();
    if (!role) return [];
    return this.navItems.filter(item => item.roles.includes(role));
  });
}
