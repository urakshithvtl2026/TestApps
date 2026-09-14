import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>
            <div class="logo-section">
              <mat-icon class="logo-icon">business</mat-icon>
              <h1>HRMS</h1>
            </div>
            <p class="subtitle">Human Resource Management System</p>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (errorMsg()) {
            <div class="error-banner">{{ errorMsg() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" placeholder="Enter your email">
              <mat-icon matSuffix>email</mat-icon>
              @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                <mat-error>Email is required</mat-error>
              }
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <mat-error>Invalid email format</mat-error>
              }
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput formControlName="password" [type]="hidePassword() ? 'password' : 'text'">
              <button mat-icon-button matSuffix type="button" (click)="hidePassword.set(!hidePassword())">
                <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <mat-error>Password is required</mat-error>
              }
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" class="full-width login-btn" [disabled]="loading()">
              @if (loading()) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Sign In
              }
            </button>
          </form>
          <div class="demo-accounts">
            <p class="demo-title">Demo Accounts</p>
            <div class="demo-grid">
              @for (account of demoAccounts; track account.email) {
                <button mat-stroked-button class="demo-btn" (click)="fillDemo(account)">
                  <span class="demo-role">{{ account.role }}</span>
                  <span class="demo-email">{{ account.email }}</span>
                </button>
              }
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #1565c0 0%, #1976d2 50%, #42a5f5 100%);
      padding: 16px;
    }
    .login-card { width: 100%; max-width: 440px; padding: 32px 24px; }
    .logo-section { display: flex; align-items: center; gap: 8px; justify-content: center; margin-bottom: 4px; }
    .logo-icon { font-size: 36px; width: 36px; height: 36px; color: #1976d2; }
    h1 { font-size: 1.875rem; font-weight: 700; color: #1976d2; margin: 0; }
    .subtitle { text-align: center; color: #757575; font-size: 0.875rem; margin: 0 0 24px; }
    mat-card-header { display: block; text-align: center; margin-bottom: 16px; }
    .full-width { width: 100%; }
    .login-btn { height: 48px; font-size: 1rem; margin-top: 8px; }
    .error-banner {
      background: #ffebee; color: #d32f2f; padding: 8px 16px;
      border-radius: 4px; margin-bottom: 16px; font-size: 0.875rem;
    }
    .demo-accounts { margin-top: 24px; padding-top: 16px; border-top: 1px solid #eee; }
    .demo-title { font-size: 0.875rem; color: #757575; text-align: center; margin-bottom: 8px; }
    .demo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .demo-btn { display: flex; flex-direction: column; align-items: center; padding: 8px; font-size: 0.75rem; }
    .demo-role { font-weight: 600; }
    .demo-email { color: #757575; font-size: 11px; }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = signal(false);
  errorMsg = signal('');
  hidePassword = signal(true);

  demoAccounts = [
    { email: 'admin@company.com', password: 'Admin123!', role: 'Admin' },
    { email: 'hr@company.com', password: 'Hr123!', role: 'HR Manager' },
    { email: 'manager@company.com', password: 'Manager123!', role: 'Manager' },
    { email: 'employee@company.com', password: 'Employee123!', role: 'Employee' }
  ];

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  fillDemo(account: { email: string; password: string }): void {
    this.form.patchValue(account);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errorMsg.set('');
    setTimeout(() => {
      const result = this.auth.login(this.form.value);
      this.loading.set(false);
      if (result.success) {
        this.router.navigate(['/']);
      } else {
        this.errorMsg.set(result.error ?? 'Login failed');
      }
    }, 500);
  }
}
