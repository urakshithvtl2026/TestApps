import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { EmployeeService } from '../employee/employee.service';
import { AttendanceService } from '../attendance/attendance.service';
import { PayrollService } from '../payroll/payroll.service';
import { NotificationService } from '../../core/services/notification.service';

interface ReportCard {
  title: string;
  description: string;
  icon: string;
  color: string;
  category: string;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule, MatSelectModule, MatFormFieldModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Reports" subtitle="Analytics, reports, and data export"></app-page-header>

    <div class="kpi-grid mb-lg">
      <mat-card class="kpi-card">
        <div class="kpi-icon blue"><mat-icon>people</mat-icon></div>
        <div class="kpi-info">
          <span class="kpi-value">{{ employeeCount() }}</span>
          <span class="kpi-label">Total Employees</span>
        </div>
      </mat-card>
      <mat-card class="kpi-card">
        <div class="kpi-icon green"><mat-icon>check_circle</mat-icon></div>
        <div class="kpi-info">
          <span class="kpi-value">{{ attendanceRate() }}%</span>
          <span class="kpi-label">Attendance Rate</span>
        </div>
      </mat-card>
      <mat-card class="kpi-card">
        <div class="kpi-icon purple"><mat-icon>payments</mat-icon></div>
        <div class="kpi-info">
          <span class="kpi-value">\${{ payrollTotal() | number }}</span>
          <span class="kpi-label">Monthly Payroll</span>
        </div>
      </mat-card>
      <mat-card class="kpi-card">
        <div class="kpi-icon orange"><mat-icon>event_busy</mat-icon></div>
        <div class="kpi-info">
          <span class="kpi-value">{{ leaveCount() }}</span>
          <span class="kpi-label">Leave Requests</span>
        </div>
      </mat-card>
      <mat-card class="kpi-card">
        <div class="kpi-icon teal"><mat-icon>trending_up</mat-icon></div>
        <div class="kpi-info">
          <span class="kpi-value">8.3%</span>
          <span class="kpi-label">Turnover Rate</span>
        </div>
      </mat-card>
      <mat-card class="kpi-card">
        <div class="kpi-icon red"><mat-icon>work</mat-icon></div>
        <div class="kpi-info">
          <span class="kpi-value">2.1 yrs</span>
          <span class="kpi-label">Avg Tenure</span>
        </div>
      </mat-card>
    </div>

    <mat-divider class="section-divider"></mat-divider>

    <div class="reports-header">
      <h3>Available Reports</h3>
      <mat-form-field appearance="outline" class="category-filter">
        <mat-label>Category</mat-label>
        <mat-select [(ngModel)]="selectedCategory" (ngModelChange)="filterReports()">
          <mat-option value="">All Categories</mat-option>
          <mat-option value="HR">HR</mat-option>
          <mat-option value="Payroll">Payroll</mat-option>
          <mat-option value="Attendance">Attendance</mat-option>
          <mat-option value="Performance">Performance</mat-option>
          <mat-option value="Compliance">Compliance</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    <div class="reports-grid">
      @for (report of filteredReports(); track report.title) {
        <mat-card class="report-card" (click)="generateReport(report)">
          <div class="report-icon" [style.background]="report.color">
            <mat-icon>{{ report.icon }}</mat-icon>
          </div>
          <div class="report-info">
            <h4>{{ report.title }}</h4>
            <p>{{ report.description }}</p>
            <app-status-badge [label]="report.category" [color]="getCategoryColor(report.category)"></app-status-badge>
          </div>
          <div class="report-actions">
            <button mat-icon-button color="primary" (click)="generateReport(report); $event.stopPropagation()" matTooltip="Generate">
              <mat-icon>play_arrow</mat-icon>
            </button>
            <button mat-icon-button (click)="exportCSV(report); $event.stopPropagation()" matTooltip="Export CSV">
              <mat-icon>download</mat-icon>
            </button>
          </div>
        </mat-card>
      }
    </div>

    @if (generatingReport()) {
      <mat-card class="report-result mt-lg">
        <mat-card-header>
          <mat-card-title>{{ currentReport()?.title }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="loading"><mat-spinner diameter="30"></mat-spinner><span>Generating report...</span></div>
        </mat-card-content>
      </mat-card>
    }

    @if (reportGenerated()) {
      <mat-card class="report-result mt-lg">
        <mat-card-header>
          <mat-card-title>{{ currentReport()?.title }} - Generated</mat-card-title>
          <button mat-icon-button (click)="reportGenerated.set(false)"><mat-icon>close</mat-icon></button>
        </mat-card-header>
        <mat-card-content>
          <div class="report-summary">
            <div class="summary-item">
              <mat-icon>schedule</mat-icon>
              <span>Generated at {{ reportTimestamp() }}</span>
            </div>
            <div class="summary-item">
              <mat-icon>description</mat-icon>
              <span>{{ reportRowCount() }} records processed</span>
            </div>
          </div>
          <div class="report-preview">
            <table class="preview-table">
              <thead>
                <tr>
                  @for (col of previewColumns(); track col) {
                    <th>{{ col }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of previewData(); track $index) {
                  <tr>
                    @for (col of previewColumns(); track col) {
                      <td>{{ row[col] }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="report-footer">
            <button mat-raised-button color="primary" (click)="exportCSV(currentReport()!)">
              <mat-icon>download</mat-icon> Export Full Report (CSV)
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
    .mb-lg { margin-bottom: 24px; }
    .mt-lg { margin-top: 24px; }
    .kpi-card { display: flex; align-items: center; padding: 16px; gap: 12px; }
    .kpi-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
    .kpi-icon mat-icon { color: white; }
    .kpi-icon.blue { background: #1976d2; }
    .kpi-icon.green { background: #2e7d32; }
    .kpi-icon.purple { background: #7b1fa2; }
    .kpi-icon.orange { background: #ed6c02; }
    .kpi-icon.teal { background: #00897b; }
    .kpi-icon.red { background: #d32f2f; }
    .kpi-info { display: flex; flex-direction: column; }
    .kpi-value { font-size: 1.25rem; font-weight: 700; }
    .kpi-label { font-size: 0.75rem; color: #757575; }
    .section-divider { margin: 24px 0; }
    .reports-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .reports-header h3 { margin: 0; font-size: 1.1rem; font-weight: 600; }
    .category-filter { width: 200px; }
    .reports-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
    .report-card { display: flex; align-items: center; padding: 16px; cursor: pointer; transition: box-shadow 0.2s; gap: 16px; }
    .report-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .report-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .report-icon mat-icon { color: white; }
    .report-info { flex: 1; }
    .report-info h4 { margin: 0 0 4px; font-size: 0.95rem; }
    .report-info p { margin: 0 0 8px; font-size: 0.8rem; color: #757575; }
    .report-actions { display: flex; flex-direction: column; }
    .loading { display: flex; align-items: center; gap: 12px; padding: 24px; justify-content: center; }
    .report-result mat-card-header { display: flex; justify-content: space-between; align-items: center; }
    .report-summary { display: flex; gap: 24px; padding: 16px 0; }
    .summary-item { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: #616161; }
    .summary-item mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .report-preview { overflow-x: auto; margin: 16px 0; }
    .preview-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .preview-table th { background: #f5f5f5; padding: 8px 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e0e0e0; }
    .preview-table td { padding: 8px 12px; border-bottom: 1px solid #f0f0f0; }
    .preview-table tr:hover td { background: #fafafa; }
    .report-footer { display: flex; justify-content: flex-end; padding-top: 16px; }
    @media (max-width: 767px) {
      .reports-grid { grid-template-columns: 1fr; }
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class ReportsComponent implements OnInit {
  loading = signal(false);
  employeeCount = signal(0);
  attendanceRate = signal(0);
  payrollTotal = signal(0);
  leaveCount = signal(0);

  selectedCategory = '';
  allReports: ReportCard[] = [
    { title: 'Employee Directory', description: 'Complete list of all employees with details', icon: 'people', color: '#1976d2', category: 'HR' },
    { title: 'Headcount by Department', description: 'Employee distribution across departments', icon: 'business', color: '#7b1fa2', category: 'HR' },
    { title: 'New Hires Report', description: 'Recently hired employees and onboarding status', icon: 'person_add', color: '#00897b', category: 'HR' },
    { title: 'Turnover Analysis', description: 'Employee exits and turnover metrics', icon: 'trending_down', color: '#d32f2f', category: 'HR' },
    { title: 'Payroll Summary', description: 'Monthly payroll breakdown by department', icon: 'payments', color: '#2e7d32', category: 'Payroll' },
    { title: 'Salary Distribution', description: 'Salary ranges and compensation analysis', icon: 'bar_chart', color: '#1565c0', category: 'Payroll' },
    { title: 'Attendance Summary', description: 'Monthly attendance metrics and trends', icon: 'access_time', color: '#ed6c02', category: 'Attendance' },
    { title: 'Leave Utilization', description: 'Leave balance and usage across employees', icon: 'event_busy', color: '#c62828', category: 'Attendance' },
    { title: 'Performance Ratings', description: 'Performance review scores and trends', icon: 'star', color: '#f9a825', category: 'Performance' },
    { title: 'Training Completion', description: 'Training enrollment and completion rates', icon: 'school', color: '#6a1b9a', category: 'Performance' },
    { title: 'Equal Opportunity Report', description: 'Diversity and inclusion metrics', icon: 'diversity_3', color: '#0097a7', category: 'Compliance' },
    { title: 'Benefits Enrollment', description: 'Benefits participation and cost analysis', icon: 'health_and_safety', color: '#e65100', category: 'Compliance' },
  ];
  filteredReports = signal<ReportCard[]>([]);

  generatingReport = signal(false);
  reportGenerated = signal(false);
  currentReport = signal<ReportCard | null>(null);
  reportTimestamp = signal('');
  reportRowCount = signal(0);
  previewColumns = signal<string[]>([]);
  previewData = signal<Record<string, any>[]>([]);

  constructor(
    private empService: EmployeeService,
    private attService: AttendanceService,
    private payrollService: PayrollService,
    private notify: NotificationService
  ) {}

  async ngOnInit() {
    this.filteredReports.set(this.allReports);

    const empResult = await this.empService.list({ pageSize: 100 });
    this.employeeCount.set(empResult.total);

    const attResult = await this.attService.list({ pageSize: 100 });
    const presentCount = attResult.data.filter(a => a.status === 'Present' || a.status === 'Late').length;
    this.attendanceRate.set(attResult.total > 0 ? Math.round((presentCount / attResult.total) * 100) : 0);

    const payResult = await this.payrollService.list({ pageSize: 100 });
    const latestPaid = payResult.data.find(p => p.status === 'Paid');
    this.payrollTotal.set(latestPaid?.totalAmount ?? 0);

    const leaves = await this.attService.getLeaveRequests({});
    this.leaveCount.set(leaves.length);
  }

  filterReports() {
    if (!this.selectedCategory) {
      this.filteredReports.set(this.allReports);
    } else {
      this.filteredReports.set(this.allReports.filter(r => r.category === this.selectedCategory));
    }
  }

  getCategoryColor(category: string): 'success' | 'warning' | 'info' | 'neutral' | 'primary' | 'danger' {
    const map: Record<string, any> = { HR: 'primary', Payroll: 'success', Attendance: 'warning', Performance: 'info', Compliance: 'neutral' };
    return map[category] ?? 'neutral';
  }

  async generateReport(report: ReportCard) {
    this.currentReport.set(report);
    this.reportGenerated.set(false);
    this.generatingReport.set(true);

    await new Promise(resolve => setTimeout(resolve, 1500));

    this.generatingReport.set(false);
    this.reportTimestamp.set(new Date().toLocaleString());

    if (report.title === 'Employee Directory') {
      const result = await this.empService.list({ pageSize: 5 });
      this.previewColumns.set(['Employee Code', 'Name', 'Email', 'Department', 'Status']);
      this.previewData.set(result.data.map(e => ({
        'Employee Code': e.employeeCode,
        'Name': `${e.firstName} ${e.lastName}`,
        'Email': e.email,
        'Department': this.empService.getDepartmentName(e.departmentId),
        'Status': e.status,
      })));
      this.reportRowCount.set(result.total);
    } else if (report.title === 'Attendance Summary') {
      const result = await this.attService.list({ pageSize: 5 });
      this.previewColumns.set(['Date', 'Employee', 'Clock In', 'Clock Out', 'Status']);
      this.previewData.set(result.data.map(a => ({
        'Date': a.date,
        'Employee': a.employeeId,
        'Clock In': a.clockIn,
        'Clock Out': a.clockOut ?? '-',
        'Status': a.status,
      })));
      this.reportRowCount.set(result.total);
    } else if (report.title === 'Payroll Summary') {
      const result = await this.payrollService.list({ pageSize: 5 });
      this.previewColumns.set(['Month', 'Year', 'Employees', 'Total Amount', 'Status']);
      this.previewData.set(result.data.map(p => ({
        'Month': p.month,
        'Year': p.year.toString(),
        'Employees': p.employeeCount.toString(),
        'Total Amount': `$${p.totalAmount.toLocaleString()}`,
        'Status': p.status,
      })));
      this.reportRowCount.set(result.total);
    } else {
      this.previewColumns.set(['Metric', 'Value', 'Change', 'Period']);
      this.previewData.set([
        { 'Metric': 'Total Records', 'Value': '24', 'Change': '+3', 'Period': 'April 2026' },
        { 'Metric': 'Active', 'Value': '20', 'Change': '+2', 'Period': 'April 2026' },
        { 'Metric': 'Rate', 'Value': '83%', 'Change': '+5%', 'Period': 'April 2026' },
        { 'Metric': 'Average Score', 'Value': '4.1', 'Change': '+0.2', 'Period': 'Q1 2026' },
      ]);
      this.reportRowCount.set(24);
    }

    this.reportGenerated.set(true);
  }

  exportCSV(report: ReportCard) {
    const columns = this.previewColumns();
    const data = this.previewData();

    if (columns.length === 0 || data.length === 0) {
      this.notify.info('Generate the report first before exporting');
      return;
    }

    const csvHeader = columns.join(',');
    const csvRows = data.map(row => columns.map(col => `"${row[col] ?? ''}"`).join(','));
    const csvContent = [csvHeader, ...csvRows].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.notify.success('Report exported as CSV');
  }
}
