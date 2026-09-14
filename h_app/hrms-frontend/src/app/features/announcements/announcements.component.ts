import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { AnnouncementsService } from './announcements.service';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Role } from '../../core/models/user.model';
import { Announcement } from '../../shared/models/domain.model';

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressSpinnerModule, MatDividerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Announcements" subtitle="Company announcements and communications">
      @if (isAdminOrHR) {
        <button mat-raised-button color="primary" (click)="showForm.set(!showForm())">
          <mat-icon>{{ showForm() ? 'close' : 'add' }}</mat-icon>
          {{ showForm() ? 'Cancel' : 'New Announcement' }}
        </button>
      }
    </app-page-header>

    @if (showForm()) {
      <mat-card class="form-card mb-lg">
        <h3>{{ editingId() ? 'Edit Announcement' : 'Create Announcement' }}</h3>
        <form [formGroup]="form" (ngSubmit)="saveAnnouncement()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title">
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Content</mat-label>
            <textarea matInput formControlName="content" rows="4"></textarea>
          </mat-form-field>
          <div class="form-row">
            <mat-form-field appearance="outline">
              <mat-label>Priority</mat-label>
              <mat-select formControlName="priority">
                <mat-option value="Low">Low</mat-option>
                <mat-option value="Normal">Normal</mat-option>
                <mat-option value="High">High</mat-option>
                <mat-option value="Urgent">Urgent</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Target Audience</mat-label>
              <mat-select formControlName="targetAudience">
                <mat-option value="All">All</mat-option>
                <mat-option value="Department">Department</mat-option>
                <mat-option value="Location">Location</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="Draft">Draft</mat-option>
                <mat-option value="Published">Published</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="form-actions">
            <button mat-button type="button" (click)="showForm.set(false)">Cancel</button>
            <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </mat-card>
    }

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="announcements-list">
        @for (ann of announcements(); track ann.id) {
          <mat-card class="announcement-card" [class.draft]="ann.status === 'Draft'">
            <div class="announcement-header">
              <div class="priority-bar" [class]="'priority-' + ann.priority.toLowerCase()"></div>
              <div class="announcement-meta">
                <div class="meta-left">
                  <app-status-badge [label]="ann.priority" [color]="getPriorityColor(ann.priority)"></app-status-badge>
                  <app-status-badge [label]="ann.status" [color]="ann.status === 'Published' ? 'success' : 'neutral'"></app-status-badge>
                  @if (ann.targetAudience !== 'All') {
                    <span class="audience-badge">
                      <mat-icon>{{ ann.targetAudience === 'Department' ? 'business' : 'location_on' }}</mat-icon>
                      {{ ann.targetAudience }}
                    </span>
                  }
                </div>
                <span class="date">{{ ann.publishDate }}</span>
              </div>
            </div>
            <h3 class="announcement-title">{{ ann.title }}</h3>
            <p class="announcement-content">{{ ann.content }}</p>
            <div class="announcement-footer">
              <span class="author">
                <mat-icon>person</mat-icon> {{ ann.author }}
              </span>
              <div class="footer-actions">
                <span class="ack-count">
                  <mat-icon>done_all</mat-icon> {{ ann.acknowledgedBy.length }} acknowledged
                </span>
                @if (ann.status === 'Published' && !hasAcknowledged(ann)) {
                  <button mat-stroked-button color="primary" (click)="acknowledge(ann)">
                    <mat-icon>thumb_up</mat-icon> Acknowledge
                  </button>
                } @else if (hasAcknowledged(ann)) {
                  <span class="acknowledged-label">
                    <mat-icon>check_circle</mat-icon> Acknowledged
                  </span>
                }
                @if (isAdminOrHR) {
                  <button mat-icon-button (click)="editAnnouncement(ann)"><mat-icon>edit</mat-icon></button>
                  <button mat-icon-button color="warn" (click)="deleteAnnouncement(ann)"><mat-icon>delete</mat-icon></button>
                }
              </div>
            </div>
          </mat-card>
        }
      </div>

      @if (announcements().length === 0) {
        <mat-card class="empty-card">
          <div class="empty-state">
            <mat-icon>campaign</mat-icon>
            <p>No announcements yet</p>
          </div>
        </mat-card>
      }
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 40px; }
    .mb-lg { margin-bottom: 24px; }
    .form-card { padding: 24px; max-width: 800px; }
    .form-card h3 { margin: 0 0 16px; }
    .full-width { width: 100%; }
    .form-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .form-row mat-form-field { flex: 1; min-width: 180px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; }
    .announcements-list { display: flex; flex-direction: column; gap: 16px; }
    .announcement-card { padding: 0; overflow: hidden; transition: box-shadow 0.2s; }
    .announcement-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .announcement-card.draft { opacity: 0.7; border-left: 4px solid #9e9e9e; }
    .announcement-header { padding: 16px 20px 0; }
    .priority-bar { height: 3px; margin: -16px -20px 12px; }
    .priority-low { background: #4caf50; }
    .priority-normal { background: #1976d2; }
    .priority-high { background: #ed6c02; }
    .priority-urgent { background: #d32f2f; }
    .announcement-meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
    .meta-left { display: flex; gap: 8px; align-items: center; }
    .audience-badge { display: flex; align-items: center; gap: 2px; font-size: 0.75rem; color: #757575; }
    .audience-badge mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .date { font-size: 0.8rem; color: #9e9e9e; }
    .announcement-title { margin: 12px 20px 8px; font-size: 1.1rem; }
    .announcement-content { margin: 0 20px 16px; font-size: 0.9rem; color: #616161; line-height: 1.5; }
    .announcement-footer { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background: #fafafa; border-top: 1px solid #f0f0f0; flex-wrap: wrap; gap: 8px; }
    .author { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: #757575; }
    .author mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .footer-actions { display: flex; align-items: center; gap: 8px; }
    .ack-count { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: #757575; }
    .ack-count mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .acknowledged-label { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; color: #2e7d32; font-weight: 500; }
    .acknowledged-label mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .empty-card { padding: 24px; }
    .empty-state { text-align: center; padding: 40px; color: #9e9e9e; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; }
  `]
})
export class AnnouncementsComponent implements OnInit {
  loading = signal(true);
  saving = signal(false);
  showForm = signal(false);
  editingId = signal<string | null>(null);
  announcements = signal<Announcement[]>([]);
  isAdminOrHR = false;
  form!: FormGroup;
  private currentUserId = '';

  constructor(
    private announcementsService: AnnouncementsService,
    private auth: AuthService,
    private fb: FormBuilder,
    private notify: NotificationService
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
      priority: ['Normal', Validators.required],
      targetAudience: ['All', Validators.required],
      status: ['Draft'],
    });
  }

  async ngOnInit() {
    this.isAdminOrHR = this.auth.hasRole(Role.Admin, Role.HRManager);
    this.currentUserId = this.auth.currentUser()?.id ?? '';
    await this.loadData();
  }

  async loadData() {
    this.loading.set(true);
    const result = await this.announcementsService.list({ pageSize: 100, sortBy: 'publishDate', sortDir: 'desc' });
    this.announcements.set(result.data);
    this.loading.set(false);
  }

  getPriorityColor(priority: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const map: Record<string, any> = { Low: 'success', Normal: 'info', High: 'warning', Urgent: 'danger' };
    return map[priority] ?? 'neutral';
  }

  hasAcknowledged(ann: Announcement): boolean {
    return ann.acknowledgedBy.includes(this.currentUserId);
  }

  async acknowledge(ann: Announcement) {
    await this.announcementsService.acknowledge(ann.id, this.currentUserId);
    this.notify.success('Announcement acknowledged');
    await this.loadData();
  }

  editAnnouncement(ann: Announcement) {
    this.editingId.set(ann.id);
    this.form.patchValue({
      title: ann.title,
      content: ann.content,
      priority: ann.priority,
      targetAudience: ann.targetAudience,
      status: ann.status,
    });
    this.showForm.set(true);
  }

  async saveAnnouncement() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const value = this.form.value;
    try {
      if (this.editingId()) {
        await this.announcementsService.update(this.editingId()!, value);
        this.notify.success('Announcement updated');
      } else {
        await this.announcementsService.create({
          ...value,
          author: this.auth.currentUser()?.firstName + ' ' + this.auth.currentUser()?.lastName,
          publishDate: new Date().toISOString().split('T')[0],
          acknowledgedBy: [],
        });
        this.notify.success('Announcement created');
      }
      this.showForm.set(false);
      this.editingId.set(null);
      this.form.reset({ priority: 'Normal', targetAudience: 'All', status: 'Draft' });
      await this.loadData();
    } catch {
      this.notify.error('Failed to save announcement');
    }
    this.saving.set(false);
  }

  async deleteAnnouncement(ann: Announcement) {
    await this.announcementsService.remove(ann.id);
    this.notify.success('Announcement deleted');
    await this.loadData();
  }
}
