import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="forbidden-container">
      <mat-icon class="icon">lock</mat-icon>
      <h1>403 - Access Denied</h1>
      <p>You don't have permission to access this page.</p>
      <a mat-raised-button color="primary" routerLink="/">Go to Dashboard</a>
    </div>
  `,
  styles: [`
    .forbidden-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      text-align: center;
      padding: 24px;
    }
    .icon { font-size: 72px; width: 72px; height: 72px; color: #d32f2f; margin-bottom: 16px; }
    h1 { margin-bottom: 8px; }
    p { color: #757575; margin-bottom: 24px; }
  `]
})
export class ForbiddenComponent {}
