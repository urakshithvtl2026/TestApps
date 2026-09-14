import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { UsersRolesService } from './users-roles.service';
import { NotificationService } from '../../core/services/notification.service';
import { UserAccount, AuditLog } from '../../shared/models/domain.model';

@Component({
  selector: 'app-users-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatCardModule, MatTabsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule, MatProgressSpinnerModule, MatMenuModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Users & Roles" subtitle="User account management and audit trail"></app-page-header>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="stats-row mb-lg">
        <mat-card class="mini-stat">
          <mat-icon class="stat-icon-blue">people</mat-icon>
          <span class="stat-val">{{ totalUsers() }}</span>
          <span class="stat-lbl">Total Users</span>
        </mat-card>
        <mat-card class="mini-stat">
          <mat-icon class="stat-icon-green">verified_user</mat-icon>
          <span class="stat-val">{{ activeUsers() }}</span>
          <span class="stat-lbl">Active</span>
        </mat-card>
        <mat-card class="mini-stat">
          <mat-icon class="stat-icon-orange">lock</mat-icon>
          <span class="stat-val">{{ inactiveUsers() }}</span>
          <span class="stat-lbl">Inactive/Locked</span>
        </mat-card>
      </div>

      <mat-tab-group>
        <mat-tab label="User Accounts">
          <div class="tab-content">
            <div class="filters">
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Search users</mat-label>
                <input matInput [ngModel]="userSearch()" (ngModelChange)="onUserSearch($event)" placeholder="Name, email...">
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Role</mat-label>
                <mat-select [ngModel]="roleFilter()" (ngModelChange)="onRoleFilter($event)">
                  <mat-option value="">All Roles</mat-option>
                  <mat-option value="Admin">Admin</mat-option>
                  <mat-option value="HRManager">HR Manager</mat-option>
                  <mat-option value="Manager">Manager</mat-option>
                  <mat-option value="Employee">Employee</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Status</mat-label>
                <mat-select [ngModel]="statusFilter()" (ngModelChange)="onStatusFilter($event)">
                  <mat-option value="">All</mat-option>
                  <mat-option value="Active">Active</mat-option>
                  <mat-option value="Inactive">Inactive</mat-option>
                  <mat-option value="Locked">Locked</mat-option>
                </mat-select>
              </mat-form-field>
            </div>

            <div class="table-container">
              <table mat-table [dataSource]="userDataSource" matSort class="full-width">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="user-name">
                      <div class="user-avatar">{{ row.firstName[0] }}{{ row.lastName[0] }}</div>
                      {{ row.firstName }} {{ row.lastName }}
                    </div>
                  </td>
                </ng-container>
                <ng-container matColumnDef="email">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
                  <td mat-cell *matCellDef="let row">{{ row.email }}</td>
                </ng-container>
                <ng-container matColumnDef="role">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Role</th>
                  <td mat-cell *matCellDef="let row">
                    <app-status-badge [label]="row.role" [color]="getRoleColor(row.role)"></app-status-badge>
                  </td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
                  <td mat-cell *matCellDef="let row">
                    <app-status-badge [label]="row.status" [color]="getUserStatusColor(row.status)"></app-status-badge>
                  </td>
                </ng-container>
                <ng-container matColumnDef="lastLogin">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Last Login</th>
                  <td mat-cell *matCellDef="let row">{{ row.lastLogin ? formatDateTime(row.lastLogin) : 'Never' }}</td>
                </ng-container>
                <ng-container matColumnDef="createdAt">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Created</th>
                  <td mat-cell *matCellDef="let row">{{ row.createdAt }}</td>
                </ng-container>
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let row">
                    <button mat-icon-button [matMenuTriggerFor]="userMenu">
                      <mat-icon>more_vert</mat-icon>
                    </button>
                    <mat-menu #userMenu="matMenu">
                      @if (row.status === 'Active') {
                        <button mat-menu-item (click)="toggleUserStatus(row, 'Inactive')">
                          <mat-icon>block</mat-icon> Deactivate
                        </button>
                      } @else {
                        <button mat-menu-item (click)="toggleUserStatus(row, 'Active')">
                          <mat-icon>check_circle</mat-icon> Activate
                        </button>
                      }
                    </mat-menu>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="userColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: userColumns;"></tr>
              </table>
            </div>
            <mat-paginator #userPaginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
          </div>
        </mat-tab>

        <mat-tab label="Audit Log">
          <div class="tab-content">
            <div class="table-container">
              <table mat-table [dataSource]="auditDataSource" matSort class="full-width">
                <ng-container matColumnDef="timestamp">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Timestamp</th>
                  <td mat-cell *matCellDef="let row">{{ formatDateTime(row.timestamp) }}</td>
                </ng-container>
                <ng-container matColumnDef="userName">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>User</th>
                  <td mat-cell *matCellDef="let row">{{ row.userName }}</td>
                </ng-container>
                <ng-container matColumnDef="action">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Action</th>
                  <td mat-cell *matCellDef="let row">
                    <app-status-badge [label]="row.action" [color]="getActionColor(row.action)"></app-status-badge>
                  </td>
                </ng-container>
                <ng-container matColumnDef="module">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Module</th>
                  <td mat-cell *matCellDef="let row">{{ row.module }}</td>
                </ng-container>
                <ng-container matColumnDef="details">
                  <th mat-header-cell *matHeaderCellDef>Details</th>
                  <td mat-cell *matCellDef="let row">{{ row.details }}</td>
                </ng-container>
                <ng-container matColumnDef="ipAddress">
                  <th mat-header-cell *matHeaderCellDef>IP Address</th>
                  <td mat-cell *matCellDef="let row"><code>{{ row.ipAddress }}</code></td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="auditColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: auditColumns;"></tr>
              </table>
            </div>
            <mat-paginator #auditPaginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="10" showFirstLastButtons></mat-paginator>
          </div>
        </mat-tab>
      </mat-tab-group>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 40px; }
    .stats-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .mb-lg { margin-bottom: 24px; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; gap: 4px; }
    .stat-val { font-size: 1.5rem; font-weight: 700; }
    .stat-lbl { font-size: 0.8rem; color: #757575; }
    .stat-icon-blue { color: #1976d2; }
    .stat-icon-green { color: #2e7d32; }
    .stat-icon-orange { color: #ed6c02; }
    .tab-content { padding: 16px 0; }
    .filters { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .search-field { flex: 1; min-width: 250px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .user-name { display: flex; align-items: center; gap: 8px; }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 50%; background: #1976d2; color: white;
      display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 600;
    }
    code { background: #f5f5f5; padding: 2px 6px; border-radius: 4px; font-size: 0.8rem; }
    @media (max-width: 767px) {
      .filters { flex-direction: column; }
      .search-field { min-width: 100%; }
    }
  `]
})
export class UsersRolesComponent implements OnInit {
  @ViewChild('userPaginator') userPaginator!: MatPaginator;
  @ViewChild('auditPaginator') auditPaginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  userColumns = ['name', 'email', 'role', 'status', 'lastLogin', 'createdAt', 'actions'];
  auditColumns = ['timestamp', 'userName', 'action', 'module', 'details', 'ipAddress'];
  userDataSource = new MatTableDataSource<UserAccount>();
  auditDataSource = new MatTableDataSource<AuditLog>();
  loading = signal(true);
  userSearch = signal('');
  roleFilter = signal('');
  statusFilter = signal('');
  totalUsers = signal(0);
  activeUsers = signal(0);
  inactiveUsers = signal(0);
  allUsers: UserAccount[] = [];

  constructor(private usersService: UsersRolesService, private notify: NotificationService) {}

  async ngOnInit() {
    const userResult = await this.usersService.list({ pageSize: 100 });
    this.allUsers = userResult.data;
    this.userDataSource.data = userResult.data;
    this.totalUsers.set(userResult.data.length);
    this.activeUsers.set(userResult.data.filter(u => u.status === 'Active').length);
    this.inactiveUsers.set(userResult.data.filter(u => u.status !== 'Active').length);

    const auditLogs = await this.usersService.getAuditLogs();
    this.auditDataSource.data = auditLogs;
    this.loading.set(false);
  }

  ngAfterViewInit() {
    this.userDataSource.paginator = this.userPaginator;
    this.userDataSource.sort = this.sort;
    this.userDataSource.filterPredicate = (data, filter) => {
      const q = filter.toLowerCase();
      return `${data.firstName} ${data.lastName} ${data.email}`.toLowerCase().includes(q);
    };
    this.auditDataSource.paginator = this.auditPaginator;
  }

  onUserSearch(term: string) {
    this.userSearch.set(term);
    this.applyFilters();
  }

  onRoleFilter(role: string) {
    this.roleFilter.set(role);
    this.applyFilters();
  }

  onStatusFilter(status: string) {
    this.statusFilter.set(status);
    this.applyFilters();
  }

  applyFilters() {
    let data = [...this.allUsers];
    if (this.roleFilter()) data = data.filter(u => u.role === this.roleFilter());
    if (this.statusFilter()) data = data.filter(u => u.status === this.statusFilter());
    this.userDataSource.data = data;
    if (this.userSearch()) {
      this.userDataSource.filter = this.userSearch().trim();
    } else {
      this.userDataSource.filter = '';
    }
  }

  getRoleColor(role: string): 'success' | 'warning' | 'info' | 'neutral' | 'primary' | 'danger' {
    const map: Record<string, any> = { Admin: 'danger', HRManager: 'warning', Manager: 'primary', Employee: 'info' };
    return map[role] ?? 'neutral';
  }

  getUserStatusColor(status: string): 'success' | 'warning' | 'danger' | 'neutral' {
    const map: Record<string, any> = { Active: 'success', Inactive: 'neutral', Locked: 'danger' };
    return map[status] ?? 'neutral';
  }

  getActionColor(action: string): 'success' | 'warning' | 'info' | 'neutral' | 'primary' | 'danger' {
    const map: Record<string, any> = { Login: 'info', Create: 'success', Update: 'primary', Delete: 'danger', Approve: 'warning' };
    return map[action] ?? 'neutral';
  }

  formatDateTime(dt: string): string {
    if (!dt) return '';
    const d = new Date(dt);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  async toggleUserStatus(user: UserAccount, newStatus: 'Active' | 'Inactive') {
    await this.usersService.update(user.id, { status: newStatus } as any);
    this.notify.success(`User ${user.firstName} ${newStatus === 'Active' ? 'activated' : 'deactivated'}`);
    const userResult = await this.usersService.list({ pageSize: 100 });
    this.allUsers = userResult.data;
    this.activeUsers.set(userResult.data.filter(u => u.status === 'Active').length);
    this.inactiveUsers.set(userResult.data.filter(u => u.status !== 'Active').length);
    this.applyFilters();
  }
}
