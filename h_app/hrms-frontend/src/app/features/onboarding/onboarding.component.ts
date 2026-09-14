import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { OnboardingService } from './onboarding.service';
import { NotificationService } from '../../core/services/notification.service';
import { OnboardingChecklist, OnboardingTask } from '../../shared/models/domain.model';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule, MatCheckboxModule, MatExpansionModule, MatChipsModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Onboarding" subtitle="Employee onboarding checklists and progress tracking"></app-page-header>

    <div class="stats-row mb-lg">
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-blue">assignment</mat-icon>
        <span class="stat-val">{{ totalChecklists() }}</span>
        <span class="stat-lbl">Total Checklists</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-orange">hourglass_empty</mat-icon>
        <span class="stat-val">{{ inProgressCount() }}</span>
        <span class="stat-lbl">In Progress</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-green">check_circle</mat-icon>
        <span class="stat-val">{{ completedCount() }}</span>
        <span class="stat-lbl">Completed</span>
      </mat-card>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else if (checklists().length === 0) {
      <mat-card class="empty-card">
        <div class="empty-state">
          <mat-icon>assignment_turned_in</mat-icon>
          <h3>No onboarding checklists</h3>
          <p>New employee checklists will appear here.</p>
        </div>
      </mat-card>
    } @else {
      <mat-accordion multi>
        @for (checklist of checklists(); track checklist.id) {
          <mat-expansion-panel>
            <mat-expansion-panel-header>
              <mat-panel-title>
                <div class="checklist-title-row">
                  <div class="checklist-avatar">{{ checklist.employeeName[0] }}</div>
                  <div>
                    <strong>{{ checklist.employeeName }}</strong>
                    <span class="checklist-date">Start: {{ checklist.startDate }}</span>
                  </div>
                </div>
              </mat-panel-title>
              <mat-panel-description>
                <div class="checklist-summary">
                  <app-status-badge [label]="checklist.status" [color]="getStatusColor(checklist.status)"></app-status-badge>
                  <span class="progress-text">{{ checklist.progress }}%</span>
                </div>
              </mat-panel-description>
            </mat-expansion-panel-header>

            <div class="checklist-content">
              <mat-progress-bar [value]="checklist.progress" [color]="checklist.progress === 100 ? 'primary' : 'accent'"></mat-progress-bar>
              <div class="progress-label">{{ getCompletedTaskCount(checklist) }} of {{ checklist.tasks.length }} tasks completed</div>

              <div class="tasks-by-category">
                @for (category of getCategories(checklist); track category) {
                  <div class="category-section">
                    <h4 class="category-title">
                      <mat-icon>{{ getCategoryIcon(category) }}</mat-icon>
                      {{ category }}
                    </h4>
                    @for (task of getTasksByCategory(checklist, category); track task.id) {
                      <div class="task-item" [class.completed]="task.completed">
                        <mat-checkbox [checked]="task.completed" (change)="toggleTask(checklist, task)" color="primary">
                          <span class="task-title">{{ task.title }}</span>
                        </mat-checkbox>
                        <div class="task-meta">
                          <span class="task-assigned">{{ task.assignedTo }}</span>
                          <span class="task-due" [class.overdue]="isOverdue(task)">Due: {{ task.dueDate }}</span>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          </mat-expansion-panel>
        }
      </mat-accordion>
    }
  `,
  styles: [`
    .stats-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .mb-lg { margin-bottom: 24px; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; gap: 4px; }
    .stat-val { font-size: 1.5rem; font-weight: 700; }
    .stat-lbl { font-size: 0.8rem; color: #757575; }
    .stat-icon-blue { color: #1976d2; }
    .stat-icon-orange { color: #ed6c02; }
    .stat-icon-green { color: #2e7d32; }
    .loading { display: flex; justify-content: center; padding: 40px; }
    .empty-card { padding: 24px; }
    .empty-state { text-align: center; padding: 40px; color: #9e9e9e; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .empty-state h3 { margin: 12px 0 4px; color: #616161; }
    .checklist-title-row { display: flex; align-items: center; gap: 12px; }
    .checklist-avatar {
      width: 36px; height: 36px; border-radius: 50%; background: #1976d2; color: white;
      display: flex; align-items: center; justify-content: center; font-weight: 600;
    }
    .checklist-date { display: block; font-size: 0.75rem; color: #757575; }
    .checklist-summary { display: flex; align-items: center; gap: 12px; }
    .progress-text { font-weight: 600; font-size: 0.85rem; }
    .checklist-content { padding: 16px 0; }
    .progress-label { font-size: 0.8rem; color: #757575; margin: 8px 0 16px; }
    .category-section { margin-bottom: 16px; }
    .category-title { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; font-weight: 600; color: #424242; margin: 0 0 8px; }
    .category-title mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .task-item { display: flex; flex-direction: column; padding: 8px 12px; border-radius: 6px; margin-bottom: 4px; transition: background 0.2s; }
    .task-item:hover { background: #f5f5f5; }
    .task-item.completed { opacity: 0.6; }
    .task-item.completed .task-title { text-decoration: line-through; }
    .task-meta { display: flex; gap: 16px; margin-left: 32px; font-size: 0.75rem; color: #9e9e9e; }
    .task-due.overdue { color: #d32f2f; font-weight: 600; }
  `]
})
export class OnboardingComponent implements OnInit {
  loading = signal(true);
  checklists = signal<OnboardingChecklist[]>([]);
  totalChecklists = signal(0);
  inProgressCount = signal(0);
  completedCount = signal(0);

  constructor(private onboardService: OnboardingService, private notify: NotificationService) {}

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    this.loading.set(true);
    const result = await this.onboardService.list({ pageSize: 100 });
    this.checklists.set(result.data);
    this.totalChecklists.set(result.data.length);
    this.inProgressCount.set(result.data.filter(c => c.status === 'InProgress').length);
    this.completedCount.set(result.data.filter(c => c.status === 'Completed').length);
    this.loading.set(false);
  }

  getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const map: Record<string, any> = { InProgress: 'info', Completed: 'success', Overdue: 'danger' };
    return map[status] ?? 'neutral';
  }

  getCompletedTaskCount(checklist: OnboardingChecklist): number {
    return checklist.tasks.filter(t => t.completed).length;
  }

  getCategories(checklist: OnboardingChecklist): string[] {
    return [...new Set(checklist.tasks.map(t => t.category))];
  }

  getTasksByCategory(checklist: OnboardingChecklist, category: string): OnboardingTask[] {
    return checklist.tasks.filter(t => t.category === category);
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = { IT: 'computer', HR: 'people', Department: 'business', Admin: 'admin_panel_settings' };
    return icons[category] ?? 'folder';
  }

  isOverdue(task: OnboardingTask): boolean {
    return !task.completed && new Date(task.dueDate) < new Date();
  }

  async toggleTask(checklist: OnboardingChecklist, task: OnboardingTask) {
    await this.onboardService.toggleTask(checklist.id, task.id);
    this.notify.success(task.completed ? 'Task unchecked' : 'Task completed');
    await this.loadData();
  }
}
