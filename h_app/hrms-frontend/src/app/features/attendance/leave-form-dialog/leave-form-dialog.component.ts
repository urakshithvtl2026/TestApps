import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AttendanceService } from '../attendance.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-leave-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Request Leave</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-col">
        <mat-form-field appearance="outline">
          <mat-label>Leave Type</mat-label>
          <mat-select formControlName="leaveType">
            <mat-option value="Annual">Annual</mat-option>
            <mat-option value="Sick">Sick</mat-option>
            <mat-option value="Personal">Personal</mat-option>
            <mat-option value="Unpaid">Unpaid</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Start Date</mat-label>
          <input matInput type="date" formControlName="startDate">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>End Date</mat-label>
          <input matInput type="date" formControlName="endDate">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Reason</mat-label>
          <textarea matInput formControlName="reason" rows="3"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-raised-button color="primary" (click)="submit()" [disabled]="form.invalid">Submit</button>
    </mat-dialog-actions>
  `,
  styles: [`.form-col { display: flex; flex-direction: column; gap: 4px; min-width: 300px; }`]
})
export class LeaveFormDialogComponent {
  form: FormGroup;
  constructor(public dialogRef: MatDialogRef<LeaveFormDialogComponent>, private fb: FormBuilder, private attService: AttendanceService, private notify: NotificationService) {
    this.form = this.fb.group({
      leaveType: ['Annual', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      reason: ['', Validators.required],
    });
  }

  async submit() {
    if (this.form.invalid) return;
    const v = this.form.value;
    const start = new Date(v.startDate);
    const end = new Date(v.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    await this.attService.createLeaveRequest({
      employeeId: 'E001', employeeName: 'Jane Doe', leaveType: v.leaveType,
      startDate: v.startDate, endDate: v.endDate, days, reason: v.reason, status: 'Pending'
    });
    this.notify.success('Leave request submitted');
    this.dialogRef.close(true);
  }
}
