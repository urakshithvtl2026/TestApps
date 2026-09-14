import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { AttendanceService } from '../attendance.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Role } from '../../../core/models/user.model';
import { LeaveRequest } from '../../../shared/models/domain.model';
import { NotificationService } from '../../../core/services/notification.service';
import { LeaveFormDialogComponent } from '../leave-form-dialog/leave-form-dialog.component';

@Component({
  selector: 'app-leave-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule, MatDialogModule, MatCardModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Leave Management" subtitle="Manage leave requests and approvals">
      <button mat-raised-button color="primary" (click)="openLeaveForm()">
        <mat-icon>add</mat-icon> Request Leave
      </button>
    </app-page-header>

    @if (isManagerOrHR) {
      <div class="stats-row mb-lg">
        <mat-card class="mini-stat"><span class="stat-val">{{ pendingCount() }}</span><span class="stat-lbl">Pending</span></mat-card>
        <mat-card class="mini-stat"><span class="stat-val">{{ approvedCount() }}</span><span class="stat-lbl">Approved</span></mat-card>
        <mat-card class="mini-stat"><span class="stat-val">{{ rejectedCount() }}</span><span class="stat-lbl">Rejected</span></mat-card>
      </div>
    }

    <div class="card">
      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="statusFilter" (ngModelChange)="loadData()">
            <mat-option value="">All</mat-option>
            <mat-option value="Pending">Pending</mat-option>
            <mat-option value="Approved">Approved</mat-option>
            <mat-option value="Rejected">Rejected</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      @if (loading()) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else {
        <div class="table-container">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">
            <ng-container matColumnDef="employeeName">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Employee</th>
              <td mat-cell *matCellDef="let row">{{ row.employeeName }}</td>
            </ng-container>
            <ng-container matColumnDef="leaveType">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Type</th>
              <td mat-cell *matCellDef="let row">{{ row.leaveType }}</td>
            </ng-container>
            <ng-container matColumnDef="startDate">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Start</th>
              <td mat-cell *matCellDef="let row">{{ row.startDate }}</td>
            </ng-container>
            <ng-container matColumnDef="endDate">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>End</th>
              <td mat-cell *matCellDef="let row">{{ row.endDate }}</td>
            </ng-container>
            <ng-container matColumnDef="days">
              <th mat-header-cell *matHeaderCellDef>Days</th>
              <td mat-cell *matCellDef="let row">{{ row.days }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <app-status-badge [label]="row.status" [color]="getColor(row.status)"></app-status-badge>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let row">
                @if (row.status === 'Pending' && isManagerOrHR) {
                  <button mat-icon-button color="primary" (click)="approve(row); $event.stopPropagation()"><mat-icon>check_circle</mat-icon></button>
                  <button mat-icon-button color="warn" (click)="reject(row); $event.stopPropagation()"><mat-icon>cancel</mat-icon></button>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      }
    </div>
  `,
  styles: [`
    .stats-row { display: flex; gap: 16px; }
    .mb-lg { margin-bottom: 24px; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; }
    .stat-val { font-size: 1.5rem; font-weight: 700; }
    .stat-lbl { font-size: 0.8rem; color: #757575; }
    .filters { margin-bottom: 8px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .loading { display: flex; justify-content: center; padding: 40px; }
  `]
})
export class LeaveListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['employeeName', 'leaveType', 'startDate', 'endDate', 'days', 'status', 'actions'];
  dataSource = new MatTableDataSource<LeaveRequest>();
  statusFilter = '';
  isManagerOrHR = false;
  loading = signal(true);

  pendingCount = signal(0);
  approvedCount = signal(0);
  rejectedCount = signal(0);

  constructor(private attService: AttendanceService, private auth: AuthService, private notify: NotificationService, private dialog: MatDialog) {}

  async ngOnInit() {
    this.isManagerOrHR = this.auth.hasRole(Role.Admin, Role.HRManager, Role.Manager);
    await this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  async loadData() {
    this.loading.set(true);
    const filters: any = {};
    if (this.statusFilter) filters.status = this.statusFilter;
    if (!this.isManagerOrHR) filters.employeeId = 'E001';
    const requests = await this.attService.getLeaveRequests(filters);
    this.dataSource.data = requests;
    const all = await this.attService.getLeaveRequests({});
    this.pendingCount.set(all.filter(l => l.status === 'Pending').length);
    this.approvedCount.set(all.filter(l => l.status === 'Approved').length);
    this.rejectedCount.set(all.filter(l => l.status === 'Rejected').length);
    this.loading.set(false);
  }

  getColor(status: string): 'success' | 'warning' | 'danger' | 'neutral' {
    return { Pending: 'warning' as const, Approved: 'success' as const, Rejected: 'danger' as const, Cancelled: 'neutral' as const }[status] ?? 'neutral';
  }

  async approve(row: LeaveRequest) {
    await this.attService.approveLeave(row.id, this.auth.currentUser()!.id);
    this.notify.success('Leave approved');
    await this.loadData();
  }

  async reject(row: LeaveRequest) {
    await this.attService.rejectLeave(row.id, this.auth.currentUser()!.id, 'Request rejected');
    this.notify.success('Leave rejected');
    await this.loadData();
  }

  openLeaveForm() {
    const ref = this.dialog.open(LeaveFormDialogComponent, { width: '500px' });
    ref.afterClosed().subscribe(async result => {
      if (result) await this.loadData();
    });
  }
}
