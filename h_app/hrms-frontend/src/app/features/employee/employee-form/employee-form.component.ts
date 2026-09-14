import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmployeeService } from '../employee.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule, MatNativeDateModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, PageHeaderComponent],
  template: `
    <app-page-header [title]="isEdit ? 'Edit Employee' : 'Add Employee'" subtitle="Fill in the employee details">
      <button mat-button (click)="router.navigate(['/employees'])">
        <mat-icon>arrow_back</mat-icon> Back
      </button>
    </app-page-header>

    <mat-card class="form-card">
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <h3 class="section-title">Personal Information</h3>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>First Name</mat-label>
            <input matInput formControlName="firstName">
            @if (form.get('firstName')?.hasError('required') && form.get('firstName')?.touched) {
              <mat-error>First name is required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Last Name</mat-label>
            <input matInput formControlName="lastName">
            @if (form.get('lastName')?.hasError('required') && form.get('lastName')?.touched) {
              <mat-error>Last name is required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput formControlName="email" type="email">
            @if (form.get('email')?.hasError('email')) { <mat-error>Invalid email</mat-error> }
            @if (form.get('email')?.hasError('required') && form.get('email')?.touched) { <mat-error>Email is required</mat-error> }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Phone</mat-label>
            <input matInput formControlName="phone">
            @if (form.get('phone')?.hasError('pattern')) { <mat-error>Invalid phone format</mat-error> }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Date of Birth</mat-label>
            <input matInput formControlName="dateOfBirth" type="date">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Gender</mat-label>
            <mat-select formControlName="gender">
              <mat-option value="Male">Male</mat-option>
              <mat-option value="Female">Female</mat-option>
              <mat-option value="Other">Other</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" class="span-2">
            <mat-label>Address</mat-label>
            <input matInput formControlName="address">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>City</mat-label>
            <input matInput formControlName="city">
          </mat-form-field>
        </div>

        <h3 class="section-title">Employment Details</h3>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Employee Code</mat-label>
            <input matInput formControlName="employeeCode">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Department</mat-label>
            <mat-select formControlName="departmentId">
              @for (dept of departments; track dept.id) {
                <mat-option [value]="dept.id">{{ dept.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Position</mat-label>
            <mat-select formControlName="positionId">
              @for (pos of positions; track pos.id) {
                <mat-option [value]="pos.id">{{ pos.title }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Contract Type</mat-label>
            <mat-select formControlName="contractType">
              <mat-option value="Permanent">Permanent</mat-option>
              <mat-option value="Contract">Contract</mat-option>
              <mat-option value="Intern">Intern</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Hire Date</mat-label>
            <input matInput formControlName="hireDate" type="date">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Contract End Date</mat-label>
            <input matInput formControlName="contractEndDate" type="date">
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Base Salary</mat-label>
            <input matInput formControlName="baseSalary" type="number">
            <span matPrefix>$&nbsp;</span>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="Active">Active</mat-option>
              <mat-option value="OnLeave">On Leave</mat-option>
              <mat-option value="Terminated">Terminated</mat-option>
              <mat-option value="Resigned">Resigned</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-actions">
          <button mat-button type="button" (click)="router.navigate(['/employees'])">Cancel</button>
          <button mat-raised-button color="primary" type="submit" [disabled]="saving">
            {{ saving ? 'Saving...' : (isEdit ? 'Update' : 'Create') }}
          </button>
        </div>
      </form>
    </mat-card>
  `,
  styles: [`
    .form-card { padding: 24px; max-width: 900px; }
    .section-title { font-size: 1rem; font-weight: 600; margin: 16px 0 12px; color: #424242; border-bottom: 1px solid #e0e0e0; padding-bottom: 8px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
    .span-2 { grid-column: span 2; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    @media (max-width: 767px) { .form-grid { grid-template-columns: 1fr; } .span-2 { grid-column: span 1; } }
  `]
})
export class EmployeeFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  saving = false;
  departments: any[] = [];
  positions: any[] = [];
  private employeeId?: string;

  constructor(private fb: FormBuilder, private empService: EmployeeService, public router: Router, private route: ActivatedRoute, private notify: NotificationService) {}

  ngOnInit() {
    this.departments = this.empService.getDepartments();
    this.positions = this.empService.getPositions();
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.pattern(/^\+?[\d\s-]{7,15}$/)],
      dateOfBirth: [''],
      gender: ['Male'],
      address: [''],
      city: [''],
      employeeCode: ['', Validators.required],
      departmentId: ['', Validators.required],
      positionId: ['', Validators.required],
      contractType: ['Permanent'],
      hireDate: ['', Validators.required],
      contractEndDate: [''],
      baseSalary: [0, [Validators.required, Validators.min(0)]],
      status: ['Active'],
    });

    this.employeeId = this.route.snapshot.paramMap.get('id') ?? undefined;
    if (this.employeeId && this.employeeId !== 'new') {
      this.isEdit = true;
      this.loadEmployee();
    }
  }

  async loadEmployee() {
    const emp = await this.empService.getById(this.employeeId!);
    if (emp) this.form.patchValue(emp);
  }

  async onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    try {
      if (this.isEdit) {
        await this.empService.update(this.employeeId!, this.form.value);
        this.notify.success('Employee updated');
      } else {
        await this.empService.create(this.form.value);
        this.notify.success('Employee created');
      }
      this.router.navigate(['/employees']);
    } catch {
      this.notify.error('Failed to save employee');
    }
    this.saving = false;
  }
}
