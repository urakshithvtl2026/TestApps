import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { EmployeeService } from '../employee.service';
import { Employee } from '../../../shared/models/employee.model';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTabsModule, MatButtonModule, MatIconModule, MatListModule, MatChipsModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    @if (loading()) {
      <div class="loading"><mat-spinner></mat-spinner></div>
    } @else if (employee()) {
      <app-page-header [title]="employee()!.firstName + ' ' + employee()!.lastName" [subtitle]="employee()!.employeeCode">
        <button mat-button (click)="router.navigate(['/employees'])"><mat-icon>arrow_back</mat-icon> Back</button>
        <button mat-raised-button color="primary" (click)="router.navigate(['/employees', employee()!.id, 'edit'])"><mat-icon>edit</mat-icon> Edit</button>
      </app-page-header>

      <mat-card>
        <div class="profile-header">
          <div class="avatar-large">{{ employee()!.firstName[0] }}{{ employee()!.lastName[0] }}</div>
          <div>
            <h2>{{ employee()!.firstName }} {{ employee()!.lastName }}</h2>
            <p class="text-muted">{{ empService.getPositionTitle(employee()!.positionId) }} - {{ empService.getDepartmentName(employee()!.departmentId) }}</p>
            <app-status-badge [label]="employee()!.status" [color]="employee()!.status === 'Active' ? 'success' : 'warning'"></app-status-badge>
          </div>
        </div>

        <mat-tab-group>
          <mat-tab label="Personal Info">
            <div class="tab-content">
              <div class="info-grid">
                <div class="info-item"><span class="info-label">Email</span><span>{{ employee()!.email }}</span></div>
                <div class="info-item"><span class="info-label">Phone</span><span>{{ employee()!.phone }}</span></div>
                <div class="info-item"><span class="info-label">Date of Birth</span><span>{{ employee()!.dateOfBirth }}</span></div>
                <div class="info-item"><span class="info-label">Gender</span><span>{{ employee()!.gender }}</span></div>
                <div class="info-item"><span class="info-label">Address</span><span>{{ employee()!.address }}, {{ employee()!.city }}</span></div>
              </div>
            </div>
          </mat-tab>
          <mat-tab label="Employment">
            <div class="tab-content">
              <div class="info-grid">
                <div class="info-item"><span class="info-label">Department</span><span>{{ empService.getDepartmentName(employee()!.departmentId) }}</span></div>
                <div class="info-item"><span class="info-label">Position</span><span>{{ empService.getPositionTitle(employee()!.positionId) }}</span></div>
                <div class="info-item"><span class="info-label">Contract Type</span><span>{{ employee()!.contractType }}</span></div>
                <div class="info-item"><span class="info-label">Hire Date</span><span>{{ employee()!.hireDate }}</span></div>
                <div class="info-item"><span class="info-label">Base Salary</span><span>\${{ employee()!.baseSalary | number }}</span></div>
                @if (employee()!.contractEndDate) {
                  <div class="info-item"><span class="info-label">Contract End</span><span>{{ employee()!.contractEndDate }}</span></div>
                }
              </div>
            </div>
          </mat-tab>
          <mat-tab label="Documents">
            <div class="tab-content">
              <div class="empty-state">
                <mat-icon>description</mat-icon>
                <p>No documents uploaded yet</p>
                <button mat-stroked-button><mat-icon>upload</mat-icon> Upload Document</button>
              </div>
            </div>
          </mat-tab>
          <mat-tab label="Salary History">
            <div class="tab-content">
              <div class="empty-state">
                <mat-icon>history</mat-icon>
                <p>Salary history will appear here</p>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 60px; }
    .profile-header { display: flex; align-items: center; gap: 20px; padding: 24px; border-bottom: 1px solid #e0e0e0; }
    .avatar-large {
      width: 72px; height: 72px; border-radius: 50%; background: #1976d2; color: white;
      display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 600;
    }
    h2 { margin: 0; }
    .text-muted { color: #757575; margin: 4px 0; }
    .tab-content { padding: 24px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .info-item { display: flex; flex-direction: column; }
    .info-label { font-size: 0.8rem; color: #757575; margin-bottom: 4px; }
    .empty-state { text-align: center; padding: 40px; color: #9e9e9e; mat-icon { font-size: 48px; width: 48px; height: 48px; } }
    @media (max-width: 767px) { .info-grid { grid-template-columns: 1fr; } }
  `]
})
export class EmployeeDetailComponent implements OnInit {
  employee = signal<Employee | null>(null);
  loading = signal(true);

  constructor(public empService: EmployeeService, private route: ActivatedRoute, public router: Router) {}

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    const emp = await this.empService.getById(id);
    this.employee.set(emp);
    this.loading.set(false);
  }
}
