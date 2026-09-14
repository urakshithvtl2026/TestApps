import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PayrollService } from '../payroll.service';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PayrollRun, Payslip } from '../../../shared/models/domain.model';

@Component({
  selector: 'app-payroll-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatCardModule, MatDialogModule, MatListModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Payroll" subtitle="Manage payroll runs and payslips"></app-page-header>

    <div class="stats-row mb-lg">
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-blue">payments</mat-icon>
        <span class="stat-val">\${{ totalPayroll() | number }}</span>
        <span class="stat-lbl">Total Payroll</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-green">check_circle</mat-icon>
        <span class="stat-val">{{ paidCount() }}</span>
        <span class="stat-lbl">Paid Runs</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-orange">pending</mat-icon>
        <span class="stat-val">{{ pendingCount() }}</span>
        <span class="stat-lbl">Pending Approval</span>
      </mat-card>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card">
        <div class="table-container">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">
            <ng-container matColumnDef="month">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Month</th>
              <td mat-cell *matCellDef="let row">{{ row.month }} {{ row.year }}</td>
            </ng-container>
            <ng-container matColumnDef="employeeCount">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Employees</th>
              <td mat-cell *matCellDef="let row">{{ row.employeeCount }}</td>
            </ng-container>
            <ng-container matColumnDef="totalAmount">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Total Amount</th>
              <td mat-cell *matCellDef="let row">\${{ row.totalAmount | number }}</td>
            </ng-container>
            <ng-container matColumnDef="processedDate">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Processed</th>
              <td mat-cell *matCellDef="let row">{{ row.processedDate || 'Not processed' }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <app-status-badge [label]="row.status" [color]="getStatusColor(row.status)"></app-status-badge>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let row">
                <button mat-icon-button color="primary" (click)="viewPayslips(row); $event.stopPropagation()" matTooltip="View Payslips">
                  <mat-icon>receipt_long</mat-icon>
                </button>
                @if (row.status === 'PendingApproval') {
                  <button mat-icon-button color="primary" (click)="approvePayroll(row); $event.stopPropagation()" matTooltip="Approve">
                    <mat-icon>check_circle</mat-icon>
                  </button>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      </div>

      @if (showPayslips()) {
        <mat-card class="payslips-section">
          <mat-card-header>
            <mat-card-title>Payslips - {{ selectedRun()?.month }} {{ selectedRun()?.year }}</mat-card-title>
            <button mat-icon-button (click)="showPayslips.set(false)"><mat-icon>close</mat-icon></button>
          </mat-card-header>
          <mat-card-content>
            @if (payslipsLoading()) {
              <div class="loading"><mat-spinner diameter="30"></mat-spinner></div>
            } @else if (payslips().length === 0) {
              <p class="empty-text">No payslips found for this payroll run.</p>
            } @else {
              <div class="payslip-list">
                @for (slip of payslips(); track slip.id) {
                  <div class="payslip-card">
                    <div class="payslip-header">
                      <strong>{{ slip.employeeName }}</strong>
                      <app-status-badge [label]="slip.status" [color]="slip.status === 'Paid' ? 'success' : 'info'"></app-status-badge>
                    </div>
                    <div class="payslip-details">
                      <div class="detail-row"><span>Base Salary</span><span>\${{ slip.baseSalary | number }}</span></div>
                      @for (a of slip.allowances; track a.name) {
                        <div class="detail-row allowance"><span>+ {{ a.name }}</span><span>\${{ a.amount | number }}</span></div>
                      }
                      @for (d of slip.deductions; track d.name) {
                        <div class="detail-row deduction"><span>- {{ d.name }}</span><span>\${{ d.amount | number }}</span></div>
                      }
                      <div class="detail-row total"><span>Gross Pay</span><span>\${{ slip.grossPay | number }}</span></div>
                      <div class="detail-row net"><span>Net Pay</span><span>\${{ slip.netPay | number }}</span></div>
                    </div>
                  </div>
                }
              </div>
            }
          </mat-card-content>
        </mat-card>
      }
    }
  `,
  styles: [`
    .stats-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .mb-lg { margin-bottom: 24px; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; gap: 4px; }
    .stat-val { font-size: 1.5rem; font-weight: 700; }
    .stat-lbl { font-size: 0.8rem; color: #757575; }
    .stat-icon-blue { color: #1976d2; }
    .stat-icon-green { color: #2e7d32; }
    .stat-icon-orange { color: #ed6c02; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .loading { display: flex; justify-content: center; padding: 40px; }
    .payslips-section { margin-top: 24px; }
    .payslips-section mat-card-header { display: flex; justify-content: space-between; align-items: center; }
    .payslip-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; padding: 16px 0; }
    .payslip-card { border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; }
    .payslip-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #f0f0f0; }
    .detail-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 0.875rem; }
    .allowance { color: #2e7d32; }
    .deduction { color: #d32f2f; }
    .total { border-top: 1px solid #e0e0e0; margin-top: 8px; padding-top: 8px; font-weight: 600; }
    .net { font-weight: 700; font-size: 1rem; color: #1976d2; }
    .empty-text { text-align: center; color: #9e9e9e; padding: 24px; }
  `]
})
export class PayrollListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['month', 'employeeCount', 'totalAmount', 'processedDate', 'status', 'actions'];
  dataSource = new MatTableDataSource<PayrollRun>();
  loading = signal(true);
  totalPayroll = signal(0);
  paidCount = signal(0);
  pendingCount = signal(0);

  showPayslips = signal(false);
  selectedRun = signal<PayrollRun | null>(null);
  payslips = signal<Payslip[]>([]);
  payslipsLoading = signal(false);

  constructor(private payrollService: PayrollService, private auth: AuthService, private notify: NotificationService) {}

  async ngOnInit() {
    const result = await this.payrollService.list({ pageSize: 100 });
    this.dataSource.data = result.data;
    this.totalPayroll.set(result.data.reduce((sum, r) => sum + r.totalAmount, 0));
    this.paidCount.set(result.data.filter(r => r.status === 'Paid').length);
    this.pendingCount.set(result.data.filter(r => r.status === 'PendingApproval').length);
    this.loading.set(false);
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary' {
    const map: Record<string, any> = { Draft: 'neutral', Processing: 'info', PendingApproval: 'warning', Approved: 'primary', Paid: 'success' };
    return map[status] ?? 'neutral';
  }

  async viewPayslips(run: PayrollRun) {
    this.selectedRun.set(run);
    this.showPayslips.set(true);
    this.payslipsLoading.set(true);
    const slips = await this.payrollService.getPayslips(run.id);
    this.payslips.set(slips);
    this.payslipsLoading.set(false);
  }

  async approvePayroll(run: PayrollRun) {
    await this.payrollService.approvePayroll(run.id, this.auth.currentUser()!.id);
    this.notify.success('Payroll approved');
    const result = await this.payrollService.list({ pageSize: 100 });
    this.dataSource.data = result.data;
    this.pendingCount.set(result.data.filter(r => r.status === 'PendingApproval').length);
  }
}
