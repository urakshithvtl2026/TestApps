import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { TrainingService } from './training.service';
import { NotificationService } from '../../core/services/notification.service';
import { Training as TrainingModel, TrainingAssignment } from '../../shared/models/domain.model';
import { ViewChild } from '@angular/core';

@Component({
  selector: 'app-training',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatProgressBarModule, MatProgressSpinnerModule, MatTabsModule, MatTableModule, MatPaginatorModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Training" subtitle="Training catalog and enrollment management"></app-page-header>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <mat-tab-group>
        <mat-tab label="Training Catalog">
          <div class="tab-content">
            <div class="training-grid">
              @for (training of trainings(); track training.id) {
                <mat-card class="training-card">
                  <div class="training-header">
                    <div class="training-category" [class]="'cat-' + training.category.toLowerCase()">
                      <mat-icon>{{ getCategoryIcon(training.category) }}</mat-icon>
                      {{ training.category }}
                    </div>
                    <app-status-badge [label]="training.status" [color]="getStatusColor(training.status)"></app-status-badge>
                  </div>
                  <h3 class="training-title">{{ training.title }}</h3>
                  <p class="training-desc">{{ training.description }}</p>
                  <div class="training-details">
                    <div class="detail-item">
                      <mat-icon>person</mat-icon>
                      <span>{{ training.instructor }}</span>
                    </div>
                    <div class="detail-item">
                      <mat-icon>schedule</mat-icon>
                      <span>{{ training.duration }}</span>
                    </div>
                    <div class="detail-item">
                      <mat-icon>event</mat-icon>
                      <span>{{ training.startDate }} - {{ training.endDate }}</span>
                    </div>
                  </div>
                  <div class="enrollment-info">
                    <div class="enrollment-bar">
                      <mat-progress-bar [value]="getEnrollmentPercent(training)" [color]="getEnrollmentPercent(training) >= 90 ? 'warn' : 'primary'"></mat-progress-bar>
                    </div>
                    <span class="enrollment-text">{{ training.enrolledCount }}/{{ training.maxParticipants }} enrolled</span>
                  </div>
                  <div class="training-actions">
                    @if (training.status === 'Upcoming' && training.enrolledCount < training.maxParticipants) {
                      <button mat-raised-button color="primary" (click)="enroll(training)">
                        <mat-icon>how_to_reg</mat-icon> Enroll
                      </button>
                    } @else if (training.status === 'Upcoming') {
                      <button mat-stroked-button disabled>Full</button>
                    } @else if (training.status === 'Completed') {
                      <button mat-stroked-button disabled>
                        <mat-icon>check</mat-icon> Completed
                      </button>
                    } @else {
                      <button mat-stroked-button color="accent">
                        <mat-icon>play_arrow</mat-icon> In Progress
                      </button>
                    }
                    <button mat-icon-button (click)="viewParticipants(training)">
                      <mat-icon>people</mat-icon>
                    </button>
                  </div>
                </mat-card>
              }
            </div>
          </div>
        </mat-tab>

        <mat-tab label="My Assignments">
          <div class="tab-content">
            @if (assignments().length === 0) {
              <mat-card class="empty-card">
                <div class="empty-state">
                  <mat-icon>school</mat-icon>
                  <p>No training assignments yet. Enroll in a training from the catalog.</p>
                </div>
              </mat-card>
            } @else {
              <div class="table-container">
                <table mat-table [dataSource]="assignmentDataSource" class="full-width">
                  <ng-container matColumnDef="employeeName">
                    <th mat-header-cell *matHeaderCellDef>Employee</th>
                    <td mat-cell *matCellDef="let row">{{ row.employeeName }}</td>
                  </ng-container>
                  <ng-container matColumnDef="trainingTitle">
                    <th mat-header-cell *matHeaderCellDef>Training</th>
                    <td mat-cell *matCellDef="let row">{{ getTrainingTitle(row.trainingId) }}</td>
                  </ng-container>
                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef>Status</th>
                    <td mat-cell *matCellDef="let row">
                      <app-status-badge [label]="row.status" [color]="getAssignmentStatusColor(row.status)"></app-status-badge>
                    </td>
                  </ng-container>
                  <ng-container matColumnDef="score">
                    <th mat-header-cell *matHeaderCellDef>Score</th>
                    <td mat-cell *matCellDef="let row">{{ row.score ?? '-' }}</td>
                  </ng-container>
                  <ng-container matColumnDef="completionDate">
                    <th mat-header-cell *matHeaderCellDef>Completed</th>
                    <td mat-cell *matCellDef="let row">{{ row.completionDate ?? '-' }}</td>
                  </ng-container>
                  <ng-container matColumnDef="certificateExpiry">
                    <th mat-header-cell *matHeaderCellDef>Certificate Expires</th>
                    <td mat-cell *matCellDef="let row">{{ row.certificateExpiry ?? '-' }}</td>
                  </ng-container>
                  <tr mat-header-row *matHeaderRowDef="assignmentColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: assignmentColumns;"></tr>
                </table>
              </div>
              <mat-paginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
            }
          </div>
        </mat-tab>
      </mat-tab-group>
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 40px; }
    .tab-content { padding: 16px 0; }
    .training-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
    .training-card { padding: 20px; display: flex; flex-direction: column; }
    .training-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .training-category { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; font-weight: 600; padding: 4px 10px; border-radius: 4px; }
    .training-category mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .cat-technical { background: #e3f2fd; color: #1565c0; }
    .cat-compliance { background: #fce4ec; color: #c62828; }
    .cat-soft.skills, .cat-soft { background: #f3e5f5; color: #7b1fa2; }
    .training-title { margin: 0 0 8px; font-size: 1.1rem; }
    .training-desc { font-size: 0.85rem; color: #616161; margin: 0 0 16px; flex: 1; }
    .training-details { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .detail-item { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #757575; }
    .detail-item mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .enrollment-info { margin-bottom: 12px; }
    .enrollment-bar { margin-bottom: 4px; }
    .enrollment-text { font-size: 0.75rem; color: #757575; }
    .training-actions { display: flex; gap: 8px; align-items: center; }
    .empty-card { padding: 24px; }
    .empty-state { text-align: center; padding: 40px; color: #9e9e9e; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    @media (max-width: 767px) { .training-grid { grid-template-columns: 1fr; } }
  `]
})
export class TrainingComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  loading = signal(true);
  trainings = signal<TrainingModel[]>([]);
  assignments = signal<TrainingAssignment[]>([]);
  assignmentDataSource = new MatTableDataSource<TrainingAssignment>();
  assignmentColumns = ['employeeName', 'trainingTitle', 'status', 'score', 'completionDate', 'certificateExpiry'];

  constructor(private trainingService: TrainingService, private notify: NotificationService) {}

  async ngOnInit() {
    const result = await this.trainingService.list({ pageSize: 100 });
    this.trainings.set(result.data);
    const allAssignments = await this.trainingService.getAssignments();
    this.assignments.set(allAssignments);
    this.assignmentDataSource.data = allAssignments;
    this.loading.set(false);
  }

  ngAfterViewInit() {
    this.assignmentDataSource.paginator = this.paginator;
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = { Technical: 'code', Compliance: 'security', 'Soft Skills': 'psychology' };
    return icons[category] ?? 'school';
  }

  getStatusColor(status: string): 'success' | 'warning' | 'info' | 'neutral' | 'danger' {
    const map: Record<string, any> = { Upcoming: 'info', InProgress: 'warning', Completed: 'success', Cancelled: 'danger' };
    return map[status] ?? 'neutral';
  }

  getAssignmentStatusColor(status: string): 'success' | 'warning' | 'info' | 'neutral' | 'danger' {
    const map: Record<string, any> = { Enrolled: 'info', InProgress: 'warning', Completed: 'success', Failed: 'danger' };
    return map[status] ?? 'neutral';
  }

  getEnrollmentPercent(training: TrainingModel): number {
    return Math.round((training.enrolledCount / training.maxParticipants) * 100);
  }

  getTrainingTitle(trainingId: string): string {
    return this.trainings().find(t => t.id === trainingId)?.title ?? 'Unknown';
  }

  async enroll(training: TrainingModel) {
    await this.trainingService.enrollEmployee(training.id, 'E001', 'Jane Doe');
    this.notify.success(`Enrolled in ${training.title}`);
    const result = await this.trainingService.list({ pageSize: 100 });
    this.trainings.set(result.data);
    const allAssignments = await this.trainingService.getAssignments();
    this.assignments.set(allAssignments);
    this.assignmentDataSource.data = allAssignments;
  }

  async viewParticipants(training: TrainingModel) {
    const participants = await this.trainingService.getAssignments(training.id);
    const names = participants.map(p => p.employeeName).join(', ');
    this.notify.info(names ? `Participants: ${names}` : 'No participants yet');
  }
}
