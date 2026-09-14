import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { BenefitsService } from './benefits.service';
import { NotificationService } from '../../core/services/notification.service';
import { BenefitPackage, BenefitEnrollment } from '../../shared/models/domain.model';

@Component({
  selector: 'app-benefits',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatTabsModule, MatProgressSpinnerModule, MatDialogModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Benefits" subtitle="Employee benefits packages and enrollment"></app-page-header>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <mat-tab-group>
        <mat-tab label="Benefit Packages">
          <div class="tab-content">
            <div class="packages-grid">
              @for (pkg of packages(); track pkg.id) {
                <mat-card class="package-card">
                  <div class="package-header">
                    <div class="package-icon" [class]="'cat-' + pkg.category.toLowerCase()">
                      <mat-icon>{{ getCategoryIcon(pkg.category) }}</mat-icon>
                    </div>
                    <app-status-badge [label]="pkg.status" [color]="pkg.status === 'Active' ? 'success' : 'neutral'"></app-status-badge>
                  </div>
                  <h3 class="package-name">{{ pkg.name }}</h3>
                  <p class="package-desc">{{ pkg.description }}</p>
                  <div class="package-details">
                    <div class="detail-row">
                      <span class="detail-label">Category</span>
                      <span>{{ pkg.category }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Provider</span>
                      <span>{{ pkg.provider }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Monthly Cost</span>
                      <span class="cost">{{ pkg.cost === 0 ? 'Free' : '$' + pkg.cost + '/mo' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Renewal</span>
                      <span>{{ pkg.renewalDate }}</span>
                    </div>
                  </div>
                  <div class="package-actions">
                    @if (pkg.status === 'Active') {
                      @if (isEnrolled(pkg.id)) {
                        <button mat-stroked-button color="warn" (click)="optOut(pkg)">
                          <mat-icon>cancel</mat-icon> Opt Out
                        </button>
                      } @else {
                        <button mat-raised-button color="primary" (click)="enroll(pkg)">
                          <mat-icon>how_to_reg</mat-icon> Enroll
                        </button>
                      }
                    }
                  </div>
                </mat-card>
              }
            </div>
          </div>
        </mat-tab>

        <mat-tab label="Enrollments">
          <div class="tab-content">
            <div class="table-container">
              <table mat-table [dataSource]="enrollmentDataSource" matSort class="full-width">
                <ng-container matColumnDef="employeeName">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Employee</th>
                  <td mat-cell *matCellDef="let row">{{ row.employeeName }}</td>
                </ng-container>
                <ng-container matColumnDef="packageName">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Package</th>
                  <td mat-cell *matCellDef="let row">{{ row.packageName }}</td>
                </ng-container>
                <ng-container matColumnDef="enrollmentDate">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Enrolled Since</th>
                  <td mat-cell *matCellDef="let row">{{ row.enrollmentDate }}</td>
                </ng-container>
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
                  <td mat-cell *matCellDef="let row">
                    <app-status-badge [label]="row.status" [color]="getEnrollmentStatusColor(row.status)"></app-status-badge>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="enrollmentColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: enrollmentColumns;"></tr>
              </table>
            </div>
            <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="10" showFirstLastButtons></mat-paginator>
          </div>
        </mat-tab>
      </mat-tab-group>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 40px; }
    .tab-content { padding: 16px 0; }
    .packages-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .package-card { padding: 20px; display: flex; flex-direction: column; }
    .package-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .package-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
    .package-icon mat-icon { color: white; }
    .cat-health { background: #e53935; }
    .cat-dental { background: #1e88e5; }
    .cat-vision { background: #43a047; }
    .cat-life { background: #8e24aa; }
    .cat-retirement { background: #f4511e; }
    .cat-other { background: #757575; }
    .package-name { margin: 0 0 8px; font-size: 1.1rem; }
    .package-desc { font-size: 0.85rem; color: #616161; margin: 0 0 16px; flex: 1; }
    .package-details { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
    .detail-row { display: flex; justify-content: space-between; font-size: 0.85rem; }
    .detail-label { color: #757575; }
    .cost { font-weight: 600; color: #1976d2; }
    .package-actions { display: flex; gap: 8px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    @media (max-width: 767px) { .packages-grid { grid-template-columns: 1fr; } }
  `]
})
export class BenefitsComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  loading = signal(true);
  packages = signal<BenefitPackage[]>([]);
  enrollments = signal<BenefitEnrollment[]>([]);
  enrollmentDataSource = new MatTableDataSource<BenefitEnrollment>();
  enrollmentColumns = ['employeeName', 'packageName', 'enrollmentDate', 'status'];

  constructor(private benefitsService: BenefitsService, private notify: NotificationService, private dialog: MatDialog) {}

  async ngOnInit() {
    await this.loadData();
  }

  ngAfterViewInit() {
    this.enrollmentDataSource.paginator = this.paginator;
    this.enrollmentDataSource.sort = this.sort;
  }

  async loadData() {
    this.loading.set(true);
    const pkgResult = await this.benefitsService.list({ pageSize: 100 });
    this.packages.set(pkgResult.data);
    const enrolls = await this.benefitsService.getEnrollments();
    this.enrollments.set(enrolls);
    this.enrollmentDataSource.data = enrolls;
    this.loading.set(false);
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = { Health: 'local_hospital', Dental: 'mood', Vision: 'visibility', Life: 'favorite', Retirement: 'savings', Other: 'card_giftcard' };
    return icons[category] ?? 'card_giftcard';
  }

  getEnrollmentStatusColor(status: string): 'success' | 'warning' | 'info' | 'neutral' {
    const map: Record<string, any> = { Enrolled: 'success', OptedOut: 'neutral', Pending: 'warning' };
    return map[status] ?? 'neutral';
  }

  isEnrolled(packageId: string): boolean {
    return this.enrollments().some(e => e.packageId === packageId && e.employeeId === 'E001' && e.status === 'Enrolled');
  }

  async enroll(pkg: BenefitPackage) {
    await this.benefitsService.enroll('E001', 'Jane Doe', pkg.id, pkg.name);
    this.notify.success(`Enrolled in ${pkg.name}`);
    await this.loadData();
  }

  async optOut(pkg: BenefitPackage) {
    const enrollment = this.enrollments().find(e => e.packageId === pkg.id && e.employeeId === 'E001' && e.status === 'Enrolled');
    if (!enrollment) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Opt Out', message: `Are you sure you want to opt out of ${pkg.name}?`, confirmText: 'Opt Out', color: 'warn' }
    });
    ref.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        await this.benefitsService.optOut(enrollment.id);
        this.notify.success(`Opted out of ${pkg.name}`);
        await this.loadData();
      }
    });
  }
}
