import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { ToolbarComponent } from '../toolbar/toolbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, ToolbarComponent],
  template: `
    <div class="layout" [class.sidebar-collapsed]="sidebarCollapsed()">
      <app-sidebar [collapsed]="sidebarCollapsed()" (toggle)="sidebarCollapsed.set(!sidebarCollapsed())" />
      <div class="main-area">
        <app-toolbar (toggleSidebar)="sidebarCollapsed.set(!sidebarCollapsed())" />
        <main class="content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .main-area {
      flex: 1; margin-left: 260px; transition: margin-left 0.3s ease;
      display: flex; flex-direction: column;
    }
    .sidebar-collapsed .main-area { margin-left: 64px; }
    .content { flex: 1; padding: 24px; overflow-y: auto; background: #f5f5f5; }
    @media (max-width: 767px) { .main-area { margin-left: 0; } }
  `]
})
export class MainLayoutComponent {
  sidebarCollapsed = signal(false);
}
