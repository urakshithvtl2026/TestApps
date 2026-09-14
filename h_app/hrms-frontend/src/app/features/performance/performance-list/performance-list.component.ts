import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PerformanceService } from '../performance.service';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PerformanceReview } from '../../../shared/models/domain.model';
import { Role } from '../../../core/models/user.model';

@Component({
  selector: 'app-performance-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatCardModule, MatDialogModule, MatProgressSpinnerModule, MatMenuModule, MatExpansionModule, MatProgressBarModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Performance Reviews" subtitle="Manage employee performance reviews and goals"></app-page-header>

    <div class="stats-row mb-lg">
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-blue">assessment</mat-icon>
        <span class="stat-val">{{ totalReviews() }}</span>
        <span class="stat-lbl">Total Reviews</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-green">check_circle</mat-icon>
        <span class="stat-val">{{ completedCount() }}</span>
        <span class="stat-lbl">Completed</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-orange">pending</mat-icon>
        <span class="stat-val">{{ pendingCount() }}</span>
        <span class="stat-lbl">In Progress</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-purple">star</mat-icon>
        <span class="stat-val">{{ avgRating() }}</span>
        <span class="stat-lbl">Avg Rating</span>
      </mat-card>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card">
        <div class="table-container">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">
            <ng-container matColumnDef="employeeName">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Employee</th>
              <td mat-cell *matCellDef="let row">{{ row.employeeName }}</td>
            </ng-container>
            <ng-container matColumnDef="reviewerName">
              <th mat-header-cell *matHeaderCellDef>Reviewer</th>
              <td mat-cell *matCellDef="let row">{{ row.reviewerName }}</td>
            </ng-container>
            <ng-container matColumnDef="period">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Period</th>
              <td mat-cell *matCellDef="let row">{{ row.period }} {{ row.year }}</td>
            </ng-container>
            <ng-container matColumnDef="selfRating">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Self Rating</th>
              <td mat-cell *matCellDef="let row">
                @if (row.selfRating) {
                  <div class="rating-stars">
                    @for (star of [1,2,3,4,5]; track star) {
                      <mat-icon class="star-icon" [class.filled]="star <= row.selfRating">star</mat-icon>
                    }
                    <span class="rating-text">{{ row.selfRating }}/5</span>
                  </div>
                } @else {
                  <span class="no-rating">-</span>
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="managerRating">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Manager Rating</th>
              <td mat-cell *matCellDef="let row">
                @if (row.managerRating) {
                  <div class="rating-stars">
                    @for (star of [1,2,3,4,5]; track star) {
                      <mat-icon class="star-icon" [class.filled]="star <= row.managerRating">star</mat-icon>
                    }
                    <span class="rating-text">{{ row.managerRating }}/5</span>
                  </div>
                } @else {
                  <span class="no-rating">-</span>
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="finalRating">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Final</th>
              <td mat-cell *matCellDef="let row">
                @if (row.finalRating) {
                  <span class="final-rating" [class]="getRatingClass(row.finalRating)">{{ row.finalRating }}/5</span>
                } @else {
                  <span class="no-rating">-</span>
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <app-status-badge [label]="row.status" [color]="getStatusColor(row.status)"></app-status-badge>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let row">
                <button mat-icon-button (click)="toggleDetails(row); $event.stopPropagation()">
                  <mat-icon>{{ expandedId() === row.id ? 'expand_less' : 'expand_more' }}</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" (click)="toggleDetails(row)" class="clickable-row"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      </div>

      @if (expandedReview()) {
        <mat-card class="review-detail">
          <mat-card-header>
            <mat-card-title>{{ expandedReview()!.employeeName }} - {{ expandedReview()!.period }} {{ expandedReview()!.year }} Goals</mat-card-title>
            <button mat-icon-button (click)="expandedId.set(null)"><mat-icon>close</mat-icon></button>
          </mat-card-header>
          <mat-card-content>
            @if (expandedReview()!.selfComments) {
              <div class="comment-section">
                <strong>Self Comments:</strong>
                <p>{{ expandedReview()!.selfComments }}</p>
              </div>
            }
            @if (expandedReview()!.managerComments) {
              <div class="comment-section">
                <strong>Manager Comments:</strong>
                <p>{{ expandedReview()!.managerComments }}</p>
              </div>
            }
            <div class="goals-list">
              @for (goal of expandedReview()!.goals; track goal.id) {
                <div class="goal-item">
                  <div class="goal-header">
                    <div>
                      <strong>{{ goal.title }}</strong>
                      <span class="goal-weight">({{ goal.weight }}%)</span>
                    </div>
                    <app-status-badge [label]="goal.status" [color]="getGoalStatusColor(goal.status)"></app-status-badge>
                  </div>
                  <p class="goal-desc">{{ goal.description }}</p>
                  <div class="goal-scores">
                    @if (goal.selfScore) { <span>Self: {{ goal.selfScore }}/5</span> }
                    @if (goal.managerScore) { <span>Manager: {{ goal.managerScore }}/5</span> }
                  </div>
                </div>
              }
            </div>
          </mat-card-content>
        </mat-card>
      }
    }
  `,
  styles: [`
    .stats-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .mb-lg { margin-bottom: 24px; }
    .mini-stat { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; gap: 4px; }
    .stat-val { font-size: 1.5rem; font-weight: 700; }
    .stat-lbl { font-size: 0.8rem; color: #757575; }
    .stat-icon-blue { color: #1976d2; }
    .stat-icon-green { color: #2e7d32; }
    .stat-icon-orange { color: #ed6c02; }
    .stat-icon-purple { color: #7b1fa2; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .clickable-row { cursor: pointer; &:hover { background: #f5f5f5; } }
    .loading { display: flex; justify-content: center; padding: 40px; }
    .rating-stars { display: flex; align-items: center; gap: 0; }
    .star-icon { font-size: 16px; width: 16px; height: 16px; color: #e0e0e0; }
    .star-icon.filled { color: #ffc107; }
    .rating-text { margin-left: 4px; font-size: 0.8rem; color: #757575; }
    .no-rating { color: #bdbdbd; }
    .final-rating { font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .final-rating.excellent { background: #e8f5e9; color: #2e7d32; }
    .final-rating.good { background: #e3f2fd; color: #1976d2; }
    .final-rating.average { background: #fff3e0; color: #ed6c02; }
    .final-rating.poor { background: #ffebee; color: #d32f2f; }
    .review-detail { margin-top: 24px; }
    .review-detail mat-card-header { display: flex; justify-content: space-between; align-items: center; }
    .comment-section { margin: 12px 0; padding: 12px; background: #fafafa; border-radius: 8px; }
    .comment-section p { margin: 4px 0 0; color: #616161; }
    .goals-list { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
    .goal-item { padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px; }
    .goal-header { display: flex; justify-content: space-between; align-items: center; }
    .goal-weight { color: #757575; font-size: 0.85rem; margin-left: 8px; }
    .goal-desc { margin: 4px 0 8px; font-size: 0.85rem; color: #616161; }
    .goal-scores { display: flex; gap: 16px; font-size: 0.85rem; color: #424242; }
  `]
})
export class PerformanceListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['employeeName', 'reviewerName', 'period', 'selfRating', 'managerRating', 'finalRating', 'status', 'actions'];
  dataSource = new MatTableDataSource<PerformanceReview>();
  loading = signal(true);
  totalReviews = signal(0);
  completedCount = signal(0);
  pendingCount = signal(0);
  avgRating = signal('0');
  expandedId = signal<string | null>(null);
  expandedReview = signal<PerformanceReview | null>(null);

  constructor(private perfService: PerformanceService, private auth: AuthService, private notify: NotificationService) {}

  async ngOnInit() {
    const result = await this.perfService.list({ pageSize: 100 });
    this.dataSource.data = result.data;
    this.totalReviews.set(result.data.length);
    this.completedCount.set(result.data.filter(r => r.status === 'Completed').length);
    this.pendingCount.set(result.data.filter(r => r.status !== 'Completed').length);
    const rated = result.data.filter(r => r.finalRating);
    if (rated.length > 0) {
      const avg = rated.reduce((sum, r) => sum + (r.finalRating ?? 0), 0) / rated.length;
      this.avgRating.set(avg.toFixed(1));
    }
    this.loading.set(false);
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const map: Record<string, any> = { Draft: 'neutral', SelfReview: 'info', ManagerReview: 'warning', Completed: 'success' };
    return map[status] ?? 'neutral';
  }

  getGoalStatusColor(status: string): 'success' | 'warning' | 'info' | 'neutral' {
    const map: Record<string, any> = { NotStarted: 'neutral', InProgress: 'info', Completed: 'success' };
    return map[status] ?? 'neutral';
  }

  getRatingClass(rating: number): string {
    if (rating >= 4.5) return 'excellent';
    if (rating >= 3.5) return 'good';
    if (rating >= 2.5) return 'average';
    return 'poor';
  }

  toggleDetails(review: PerformanceReview) {
    if (this.expandedId() === review.id) {
      this.expandedId.set(null);
      this.expandedReview.set(null);
    } else {
      this.expandedId.set(review.id);
      this.expandedReview.set(review);
    }
  }
}
