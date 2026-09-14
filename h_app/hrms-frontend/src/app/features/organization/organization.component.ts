import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { OrganizationService } from './organization.service';
import { NotificationService } from '../../core/services/notification.service';
import { Department, Position } from '../../shared/models/employee.model';

@Component({
  selector: 'app-organization',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatCardModule, MatTabsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Organization" subtitle="Departments, positions and org structure"></app-page-header>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <mat-tab-group>
        <mat-tab label="Departments">
          <div class="tab-content">
            <div class="tab-actions">
              <button mat-raised-button color="primary" (click)="openDeptForm()">
                <mat-icon>add</mat-icon> Add Department
              </button>
            </div>
            <div class="table-container">
              <table mat-table [dataSource]="deptDataSource" matSort class="full-width">
                <ng-container matColumnDef="code">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Code</th>
                  <td mat-cell *matCellDef="let row">{{ row.code }}</td>
                </ng-container>
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
                  <td mat-cell *matCellDef="let row">{{ row.name }}</td>
                </ng-container>
                <ng-container matColumnDef="description">
                  <th mat-header-cell *matHeaderCellDef>Description</th>
                  <td mat-cell *matCellDef="let row">{{ row.description }}</td>
                </ng-container>
                <ng-container matColumnDef="headCount">
                  <th mat-header-cell *matHeaderCellDef mat-sort-header>Head Count</th>
                  <td mat-cell *matCellDef="let row">{{ row.headCount ?? 0 }}</td>
                </ng-container>
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let row">
                    <button mat-icon-button color="primary" (click)="editDept(row)"><mat-icon>edit</mat-icon></button>
                    <button mat-icon-button color="warn" (click)="deleteDept(row)"><mat-icon>delete</mat-icon></button>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="deptColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: deptColumns;"></tr>
              </table>
            </div>
            <mat-paginator #deptPaginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
          </div>
        </mat-tab>

        <mat-tab label="Positions">
          <div class="tab-content">
            <div class="tab-actions">
              <button mat-raised-button color="primary" (click)="openPosForm()">
                <mat-icon>add</mat-icon> Add Position
              </button>
            </div>
            <div class="table-container">
              <table mat-table [dataSource]="posDataSource" class="full-width">
                <ng-container matColumnDef="title">
                  <th mat-header-cell *matHeaderCellDef>Title</th>
                  <td mat-cell *matCellDef="let row">{{ row.title }}</td>
                </ng-container>
                <ng-container matColumnDef="department">
                  <th mat-header-cell *matHeaderCellDef>Department</th>
                  <td mat-cell *matCellDef="let row">{{ getDeptName(row.departmentId) }}</td>
                </ng-container>
                <ng-container matColumnDef="level">
                  <th mat-header-cell *matHeaderCellDef>Level</th>
                  <td mat-cell *matCellDef="let row">
                    <app-status-badge [label]="row.level" [color]="getLevelColor(row.level)"></app-status-badge>
                  </td>
                </ng-container>
                <ng-container matColumnDef="description">
                  <th mat-header-cell *matHeaderCellDef>Description</th>
                  <td mat-cell *matCellDef="let row">{{ row.description }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="posColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: posColumns;"></tr>
              </table>
            </div>
            <mat-paginator #posPaginator [pageSizeOptions]="[5, 10]" [pageSize]="10" showFirstLastButtons></mat-paginator>
          </div>
        </mat-tab>

        <mat-tab label="Org Chart">
          <div class="tab-content">
            <div class="org-chart">
              <div class="org-node root">
                <mat-card class="org-card root-card">
                  <mat-icon>business</mat-icon>
                  <strong>Company</strong>
                  <span class="org-meta">All Departments</span>
                </mat-card>
                <div class="org-children">
                  @for (dept of departments(); track dept.id) {
                    <div class="org-node">
                      <mat-card class="org-card dept-card">
                        <mat-icon>folder</mat-icon>
                        <strong>{{ dept.name }}</strong>
                        <span class="org-meta">{{ dept.headCount ?? 0 }} employees</span>
                        <span class="org-code">{{ dept.code }}</span>
                      </mat-card>
                      @if (getPositionsForDept(dept.id).length > 0) {
                        <div class="org-children">
                          @for (pos of getPositionsForDept(dept.id); track pos.id) {
                            <div class="org-node">
                              <mat-card class="org-card pos-card">
                                <mat-icon>person</mat-icon>
                                <strong>{{ pos.title }}</strong>
                                <span class="org-meta">{{ pos.level }}</span>
                              </mat-card>
                            </div>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>

      @if (showDeptForm()) {
        <div class="overlay" (click)="showDeptForm.set(false)">
          <mat-card class="form-dialog" (click)="$event.stopPropagation()">
            <h3>{{ editingDept() ? 'Edit Department' : 'Add Department' }}</h3>
            <form [formGroup]="deptForm" (ngSubmit)="saveDept()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Name</mat-label>
                <input matInput formControlName="name">
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Code</mat-label>
                <input matInput formControlName="code">
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="2"></textarea>
              </mat-form-field>
              <div class="form-actions">
                <button mat-button type="button" (click)="showDeptForm.set(false)">Cancel</button>
                <button mat-raised-button color="primary" type="submit" [disabled]="deptForm.invalid">Save</button>
              </div>
            </form>
          </mat-card>
        </div>
      }

      @if (showPosForm()) {
        <div class="overlay" (click)="showPosForm.set(false)">
          <mat-card class="form-dialog" (click)="$event.stopPropagation()">
            <h3>Add Position</h3>
            <form [formGroup]="posForm" (ngSubmit)="savePos()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Title</mat-label>
                <input matInput formControlName="title">
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Department</mat-label>
                <mat-select formControlName="departmentId">
                  @for (dept of departments(); track dept.id) {
                    <mat-option [value]="dept.id">{{ dept.name }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Level</mat-label>
                <mat-select formControlName="level">
                  <mat-option value="Junior">Junior</mat-option>
                  <mat-option value="Mid">Mid</mat-option>
                  <mat-option value="Senior">Senior</mat-option>
                  <mat-option value="Lead">Lead</mat-option>
                  <mat-option value="Manager">Manager</mat-option>
                  <mat-option value="Director">Director</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="2"></textarea>
              </mat-form-field>
              <div class="form-actions">
                <button mat-button type="button" (click)="showPosForm.set(false)">Cancel</button>
                <button mat-raised-button color="primary" type="submit" [disabled]="posForm.invalid">Save</button>
              </div>
            </form>
          </mat-card>
        </div>
      }
    }
  `,
  styles: [`
    .loading { display: flex; justify-content: center; padding: 40px; }
    .tab-content { padding: 16px 0; }
    .tab-actions { display: flex; justify-content: flex-end; margin-bottom: 16px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .org-chart { padding: 24px; overflow-x: auto; }
    .org-node { display: flex; flex-direction: column; align-items: center; }
    .org-card { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; text-align: center; min-width: 140px; }
    .org-card mat-icon { margin-bottom: 4px; }
    .org-meta { font-size: 0.75rem; color: #757575; margin-top: 2px; }
    .org-code { font-size: 0.7rem; color: #9e9e9e; }
    .root-card { background: #e3f2fd; }
    .dept-card { background: #f3e5f5; }
    .pos-card { background: #e8f5e9; }
    .org-children { display: flex; gap: 16px; margin-top: 16px; padding-top: 16px; border-top: 2px solid #e0e0e0; flex-wrap: wrap; justify-content: center; }
    .overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .form-dialog { padding: 24px; width: 400px; max-width: 90vw; }
    .form-dialog h3 { margin: 0 0 16px; }
    .full-width { width: 100%; }
    .form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
  `]
})
export class OrganizationComponent implements OnInit {
  @ViewChild('deptPaginator') deptPaginator!: MatPaginator;
  @ViewChild('posPaginator') posPaginator!: MatPaginator;

  deptColumns = ['code', 'name', 'description', 'headCount', 'actions'];
  posColumns = ['title', 'department', 'level', 'description'];
  deptDataSource = new MatTableDataSource<Department>();
  posDataSource = new MatTableDataSource<Position>();
  loading = signal(true);
  departments = signal<Department[]>([]);
  positions = signal<Position[]>([]);

  showDeptForm = signal(false);
  showPosForm = signal(false);
  editingDept = signal<Department | null>(null);
  deptForm!: FormGroup;
  posForm!: FormGroup;

  constructor(private orgService: OrganizationService, private fb: FormBuilder, private notify: NotificationService, private dialog: MatDialog) {
    this.deptForm = this.fb.group({
      name: ['', Validators.required],
      code: ['', Validators.required],
      description: [''],
    });
    this.posForm = this.fb.group({
      title: ['', Validators.required],
      departmentId: ['', Validators.required],
      level: ['Mid', Validators.required],
      description: [''],
    });
  }

  async ngOnInit() {
    await this.loadData();
  }

  ngAfterViewInit() {
    this.deptDataSource.paginator = this.deptPaginator;
    this.posDataSource.paginator = this.posPaginator;
  }

  async loadData() {
    this.loading.set(true);
    const deptResult = await this.orgService.list({ pageSize: 100 });
    this.departments.set(deptResult.data);
    this.deptDataSource.data = deptResult.data;
    const posResult = await this.orgService.getPositions();
    this.positions.set(posResult);
    this.posDataSource.data = posResult;
    this.loading.set(false);
  }

  getDeptName(id: string): string {
    return this.departments().find(d => d.id === id)?.name ?? 'Unknown';
  }

  getPositionsForDept(deptId: string): Position[] {
    return this.positions().filter(p => p.departmentId === deptId);
  }

  getLevelColor(level: string): 'success' | 'warning' | 'info' | 'neutral' | 'primary' {
    const map: Record<string, any> = { Junior: 'neutral', Mid: 'info', Senior: 'primary', Lead: 'warning', Manager: 'success', Director: 'success' };
    return map[level] ?? 'neutral';
  }

  openDeptForm(dept?: Department) {
    this.editingDept.set(dept ?? null);
    if (dept) {
      this.deptForm.patchValue(dept);
    } else {
      this.deptForm.reset();
    }
    this.showDeptForm.set(true);
  }

  editDept(dept: Department) {
    this.openDeptForm(dept);
  }

  async saveDept() {
    if (this.deptForm.invalid) return;
    const editing = this.editingDept();
    if (editing) {
      await this.orgService.update(editing.id, this.deptForm.value);
      this.notify.success('Department updated');
    } else {
      await this.orgService.create(this.deptForm.value);
      this.notify.success('Department created');
    }
    this.showDeptForm.set(false);
    await this.loadData();
  }

  deleteDept(dept: Department) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Department', message: `Delete ${dept.name}?`, confirmText: 'Delete', color: 'warn' }
    });
    ref.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        await this.orgService.remove(dept.id);
        this.notify.success('Department deleted');
        await this.loadData();
      }
    });
  }

  openPosForm() {
    this.posForm.reset({ level: 'Mid' });
    this.showPosForm.set(true);
  }

  async savePos() {
    if (this.posForm.invalid) return;
    await this.orgService.createPosition(this.posForm.value);
    this.notify.success('Position created');
    this.showPosForm.set(false);
    await this.loadData();
  }
}
