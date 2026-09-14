import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { AttendanceService } from '../attendance.service';
import { AttendanceRecord } from '../../../shared/models/domain.model';

@Component({
  selector: 'app-attendance-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, MatSortModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Attendance" subtitle="Daily attendance records"></app-page-header>

    <div class="stats-row mb-lg">
      <mat-card class="mini-stat"><mat-icon class="status-success">check_circle</mat-icon><span class="stat-val">{{ presentCount() }}</span><span class="stat-lbl">Present</span></mat-card>
      <mat-card class="mini-stat"><mat-icon class="status-warning">schedule</mat-icon><span class="stat-val">{{ lateCount() }}</span><span class="stat-lbl">Late</span></mat-card>
      <mat-card class="mini-stat"><mat-icon class="status-danger">cancel</mat-icon><span class="stat-val">{{ absentCount() }}</span><span class="stat-lbl">Absent</span></mat-card>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card">
        <div class="table-container">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">
            <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef mat-sort-header>Date</th><td mat-cell *matCellDef="let row">{{ row.date }}</td></ng-container>
            <ng-container matColumnDef="employeeId"><th mat-header-cell *matHeaderCellDef>Employee ID</th><td mat-cell *matCellDef="let row">{{ row.employeeId }}</td></ng-container>
            <ng-container matColumnDef="clockIn"><th mat-header-cell *matHeaderCellDef>Clock In</th><td mat-cell *matCellDef="let row">{{ row.clockIn || '-' }}</td></ng-container>
            <ng-container matColumnDef="clockOut"><th mat-header-cell *matHeaderCellDef>Clock Out</th><td mat-cell *matCellDef="let row">{{ row.clockOut || '-' }}</td></ng-container>
            <ng-container matColumnDef="hoursWorked"><th mat-header-cell *matHeaderCellDef>Hours</th><td mat-cell *matCellDef="let row">{{ row.hoursWorked || '-' }}</td></ng-container>
            <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th><td mat-cell *matCellDef="let row"><app-status-badge [label]="row.status" [color]="getColor(row.status)"></app-status-badge></td></ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      </div>
    }
  `,
  styles: [`
    .stats-row { display: flex; gap: 16px; }
    .mb-lg { margin-bottom: 24px; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; gap: 4px; }
    .stat-val { font-size: 1.5rem; font-weight: 700; }
    .stat-lbl { font-size: 0.8rem; color: #757575; }
    .status-success { color: #2e7d32; }
    .status-warning { color: #ed6c02; }
    .status-danger { color: #d32f2f; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .loading { display: flex; justify-content: center; padding: 40px; }
  `]
})
export class AttendanceListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  columns = ['date', 'employeeId', 'clockIn', 'clockOut', 'hoursWorked', 'status'];
  dataSource = new MatTableDataSource<AttendanceRecord>();
  loading = signal(true);
  presentCount = signal(0);
  lateCount = signal(0);
  absentCount = signal(0);

  constructor(private attService: AttendanceService) {}

  async ngOnInit() {
    const result = await this.attService.list({ pageSize: 100 });
    this.dataSource.data = result.data;
    this.presentCount.set(result.data.filter(a => a.status === 'Present').length);
    this.lateCount.set(result.data.filter(a => a.status === 'Late').length);
    this.absentCount.set(result.data.filter(a => a.status === 'Absent').length);
    this.loading.set(false);
  }

  ngAfterViewInit() { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; }

  getColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    return { Present: 'success' as const, Late: 'warning' as const, Absent: 'danger' as const, EarlyLeave: 'info' as const, Holiday: 'primary' as const }[status] as any ?? 'neutral';
  }
}
