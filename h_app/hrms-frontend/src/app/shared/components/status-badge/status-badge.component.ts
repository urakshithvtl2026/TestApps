import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [ngClass]="colorClass">{{ label }}</span>`,
  styles: [`
    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 500;
      white-space: nowrap;
    }
    .success { background: #e8f5e9; color: #2e7d32; }
    .warning { background: #fff3e0; color: #ed6c02; }
    .danger { background: #ffebee; color: #d32f2f; }
    .info { background: #e1f5fe; color: #0288d1; }
    .neutral { background: #f5f5f5; color: #757575; }
    .primary { background: #e3f2fd; color: #1976d2; }
  `]
})
export class StatusBadgeComponent {
  @Input() label = '';
  @Input() color: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary' = 'neutral';
  get colorClass(): string { return this.color; }
}
