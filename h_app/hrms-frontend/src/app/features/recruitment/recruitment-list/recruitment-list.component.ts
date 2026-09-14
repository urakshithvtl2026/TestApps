import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { RecruitmentService } from '../recruitment.service';
import { EmployeeService } from '../../employee/employee.service';
import { NotificationService } from '../../../core/services/notification.service';
import { JobPosting, Applicant } from '../../../shared/models/domain.model';

@Component({
  selector: 'app-recruitment-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatSelectModule, MatMenuModule, MatProgressSpinnerModule, MatDividerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Recruitment" subtitle="Job postings and applicant tracking"></app-page-header>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="jobs-grid">
        @for (job of jobs(); track job.id) {
          <mat-card class="job-card" [class.selected]="selectedJobId() === job.id" (click)="selectJob(job)">
            <div class="job-header">
              <div>
                <h3 class="job-title">{{ job.title }}</h3>
                <p class="job-meta">{{ empService.getDepartmentName(job.departmentId) }} &middot; {{ job.location }}</p>
              </div>
              <app-status-badge [label]="job.status" [color]="getJobStatusColor(job.status)"></app-status-badge>
            </div>
            <div class="job-details">
              <div class="detail-chip">
                <mat-icon>work</mat-icon>
                <span>{{ job.type }}</span>
              </div>
              <div class="detail-chip">
                <mat-icon>people</mat-icon>
                <span>{{ job.openings }} openings</span>
              </div>
              <div class="detail-chip">
                <mat-icon>event</mat-icon>
                <span>{{ job.postedDate }}</span>
              </div>
              <div class="detail-chip">
                <mat-icon>trending_up</mat-icon>
                <span>{{ job.positionLevel }}</span>
              </div>
            </div>
            <div class="job-actions">
              <button mat-stroked-button color="primary" (click)="selectJob(job); $event.stopPropagation()">
                <mat-icon>people</mat-icon> View Applicants
              </button>
            </div>
          </mat-card>
        }
      </div>

      @if (selectedJobId()) {
        <mat-divider class="section-divider"></mat-divider>
        <h3 class="section-heading">Applicants for: {{ selectedJobTitle() }}</h3>

        <div class="kanban-board">
          @for (stage of stages; track stage) {
            <div class="kanban-column">
              <div class="kanban-header">
                <span class="kanban-title">{{ stage }}</span>
                <span class="kanban-count">{{ getApplicantsByStage(stage).length }}</span>
              </div>
              <div class="kanban-cards">
                @for (app of getApplicantsByStage(stage); track app.id) {
                  <mat-card class="applicant-card">
                    <div class="applicant-name">{{ app.firstName }} {{ app.lastName }}</div>
                    <div class="applicant-meta">{{ app.email }}</div>
                    <div class="applicant-meta">Applied: {{ app.appliedDate }}</div>
                    @if (app.rating) {
                      <div class="applicant-rating">
                        @for (star of [1,2,3,4,5]; track star) {
                          <mat-icon class="star" [class.filled]="star <= (app.rating || 0)">star</mat-icon>
                        }
                      </div>
                    }
                    <div class="applicant-actions">
                      @if (stage !== 'Hired' && stage !== 'Rejected') {
                        <button mat-icon-button [matMenuTriggerFor]="stageMenu" matTooltip="Move stage">
                          <mat-icon>swap_horiz</mat-icon>
                        </button>
                        <mat-menu #stageMenu="matMenu">
                          @for (s of stages; track s) {
                            @if (s !== stage) {
                              <button mat-menu-item (click)="moveStage(app, s)">{{ s }}</button>
                            }
                          }
                        </mat-menu>
                      }
                    </div>
                  </mat-card>
                }
                @if (getApplicantsByStage(stage).length === 0) {
                  <div class="empty-column">No applicants</div>
                }
              </div>
            </div>
          }
        </div>
      }
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 40px; }
    .jobs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .job-card { padding: 20px; cursor: pointer; transition: box-shadow 0.2s, border-color 0.2s; border: 2px solid transparent; }
    .job-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .job-card.selected { border-color: #1976d2; }
    .job-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .job-title { margin: 0; font-size: 1.1rem; font-weight: 600; }
    .job-meta { margin: 4px 0 0; color: #757575; font-size: 0.85rem; }
    .job-details { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
    .detail-chip { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: #616161; }
    .detail-chip mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .job-actions { display: flex; gap: 8px; }
    .section-divider { margin: 24px 0; }
    .section-heading { font-size: 1.1rem; font-weight: 600; margin-bottom: 16px; }
    .kanban-board { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 16px; }
    .kanban-column { min-width: 200px; flex: 1; background: #fafafa; border-radius: 8px; padding: 12px; }
    .kanban-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #e0e0e0; }
    .kanban-title { font-weight: 600; font-size: 0.85rem; }
    .kanban-count { background: #e0e0e0; border-radius: 12px; padding: 2px 8px; font-size: 0.75rem; font-weight: 600; }
    .kanban-cards { display: flex; flex-direction: column; gap: 8px; }
    .applicant-card { padding: 12px; }
    .applicant-name { font-weight: 600; font-size: 0.9rem; }
    .applicant-meta { font-size: 0.75rem; color: #757575; margin-top: 2px; }
    .applicant-rating { display: flex; margin-top: 4px; }
    .star { font-size: 16px; width: 16px; height: 16px; color: #e0e0e0; }
    .star.filled { color: #ffc107; }
    .applicant-actions { display: flex; justify-content: flex-end; margin-top: 4px; }
    .empty-column { text-align: center; padding: 16px; color: #bdbdbd; font-size: 0.8rem; }
    @media (max-width: 767px) {
      .jobs-grid { grid-template-columns: 1fr; }
      .kanban-board { flex-direction: column; }
      .kanban-column { min-width: 100%; }
    }
  `]
})
export class RecruitmentListComponent implements OnInit {
  loading = signal(true);
  jobs = signal<JobPosting[]>([]);
  applicants = signal<Applicant[]>([]);
  selectedJobId = signal<string | null>(null);
  selectedJobTitle = signal('');

  stages: Applicant['stage'][] = ['Applied', 'Screened', 'Interview', 'Offer', 'Hired', 'Rejected'];

  constructor(private recruitService: RecruitmentService, public empService: EmployeeService, private notify: NotificationService) {}

  async ngOnInit() {
    const result = await this.recruitService.list({ pageSize: 100 });
    this.jobs.set(result.data);
    this.loading.set(false);
  }

  getJobStatusColor(status: string): 'success' | 'warning' | 'danger' | 'neutral' {
    return { Open: 'success' as const, OnHold: 'warning' as const, Closed: 'neutral' as const }[status] ?? 'neutral';
  }

  async selectJob(job: JobPosting) {
    this.selectedJobId.set(job.id);
    this.selectedJobTitle.set(job.title);
    const apps = await this.recruitService.getApplicants(job.id);
    this.applicants.set(apps);
  }

  getApplicantsByStage(stage: string): Applicant[] {
    return this.applicants().filter(a => a.stage === stage);
  }

  async moveStage(applicant: Applicant, newStage: Applicant['stage']) {
    await this.recruitService.updateApplicantStage(applicant.id, newStage);
    this.notify.success(`${applicant.firstName} moved to ${newStage}`);
    if (this.selectedJobId()) {
      const apps = await this.recruitService.getApplicants(this.selectedJobId()!);
      this.applicants.set(apps);
    }
  }
}
