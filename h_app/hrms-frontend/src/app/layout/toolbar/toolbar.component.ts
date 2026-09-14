import { Component, Output, EventEmitter, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatChipsModule],
  template: `
    <mat-toolbar class="toolbar">
      <button mat-icon-button (click)="toggleSidebar.emit()" class="menu-btn">
        <mat-icon>menu</mat-icon>
      </button>
      <span class="spacer"></span>
      <button mat-icon-button (click)="resetMockData()" matTooltip="Reset Mock Data">
        <mat-icon>restart_alt</mat-icon>
      </button>
      <div class="user-section" [matMenuTriggerFor]="userMenu">
        <div class="avatar">{{ initials() }}</div>
        <div class="user-info">
          <span class="user-name">{{ userName() }}</span>
          <span class="user-role">{{ userRole() }}</span>
        </div>
        <mat-icon>arrow_drop_down</mat-icon>
      </div>
      <mat-menu #userMenu="matMenu">
        <button mat-menu-item disabled>
          <mat-icon>person</mat-icon>
          <span>My Profile</span>
        </button>
        <button mat-menu-item (click)="logout()">
          <mat-icon>logout</mat-icon>
          <span>Logout</span>
        </button>
      </mat-menu>
    </mat-toolbar>
  `,
  styles: [`
    .toolbar {
      background: white; border-bottom: 1px solid #eee;
      height: 64px; position: sticky; top: 0; z-index: 50;
    }
    .menu-btn { display: none; }
    @media (max-width: 767px) { .menu-btn { display: inline-flex; } }
    .spacer { flex: 1; }
    .user-section {
      display: flex; align-items: center; gap: 8px; cursor: pointer;
      padding: 4px 8px; border-radius: 8px;
    }
    .user-section:hover { background: #f5f5f5; }
    .avatar {
      width: 36px; height: 36px; border-radius: 50%; background: #1976d2;
      color: white; display: flex; align-items: center; justify-content: center;
      font-weight: 600; font-size: 0.875rem;
    }
    .user-info { display: flex; flex-direction: column; }
    .user-name { font-size: 0.875rem; font-weight: 500; }
    .user-role { font-size: 0.75rem; color: #757575; }
  `]
})
export class ToolbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  constructor(private auth: AuthService) {}

  userName = computed(() => {
    const u = this.auth.currentUser();
    return u ? `${u.firstName} ${u.lastName}` : '';
  });

  userRole = computed(() => this.auth.currentRole() ?? '');

  initials = computed(() => {
    const u = this.auth.currentUser();
    return u ? (u.firstName[0] + u.lastName[0]).toUpperCase() : '';
  });

  logout(): void {
    this.auth.logout();
  }

  resetMockData(): void {
    const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('hrms_mock_'));
    keysToRemove.forEach(k => localStorage.removeItem(k));
    window.location.reload();
  }
}
