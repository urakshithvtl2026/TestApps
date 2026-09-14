import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmployeeService } from '../employee.service';
import { Employee } from '../../../shared/models/employee.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatChipsModule, MatMenuModule, MatDialogModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Employees" subtitle="Manage employee records">
      <button mat-raised-button color="primary" (click)="router.navigate(['/employees/new'])">
        <mat-icon>add</mat-icon> Add Employee
      </button>
    </app-page-header>

    <div class="card">
      <div class="filters">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search employees</mat-label>
          <input matInput [ngModel]="searchTerm()" (ngModelChange)="onSearch($event)" placeholder="Name, email, code...">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Department</mat-label>
          <mat-select [ngModel]="filterDept()" (ngModelChange)="onFilterDept($event)">
            <mat-option value="">All</mat-option>
            @for (dept of departments; track dept.id) {
              <mat-option [value]="dept.id">{{ dept.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select [ngModel]="filterStatus()" (ngModelChange)="onFilterStatus($event)">
            <mat-option value="">All</mat-option>
            <mat-option value="Active">Active</mat-option>
            <mat-option value="OnLeave">On Leave</mat-option>
            <mat-option value="Terminated">Terminated</mat-option>
            <mat-option value="Resigned">Resigned</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      @if (loading()) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else {
        <div class="table-container">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">
            <ng-container matColumnDef="employeeCode">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Code</th>
              <td mat-cell *matCellDef="let row">{{ row.employeeCode }}</td>
            </ng-container>
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
              <td mat-cell *matCellDef="let row">{{ row.firstName }} {{ row.lastName }}</td>
            </ng-container>
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
              <td mat-cell *matCellDef="let row">{{ row.email }}</td>
            </ng-container>
            <ng-container matColumnDef="department">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
              <td mat-cell *matCellDef="let row">{{ empService.getDepartmentName(row.departmentId) }}</td>
            </ng-container>
            <ng-container matColumnDef="position">
              <th mat-header-cell *matHeaderCellDef>Position</th>
              <td mat-cell *matCellDef="let row">{{ empService.getPositionTitle(row.positionId) }}</td>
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
                <button mat-icon-button [matMenuTriggerFor]="menu" (click)="$event.stopPropagation()">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #menu="matMenu">
                  <button mat-menu-item (click)="router.navigate(['/employees', row.id])">
                    <mat-icon>visibility</mat-icon> View
                  </button>
                  <button mat-menu-item (click)="router.navigate(['/employees', row.id, 'edit'])">
                    <mat-icon>edit</mat-icon> Edit
                  </button>
                  <button mat-menu-item (click)="deleteEmployee(row)">
                    <mat-icon color="warn">delete</mat-icon> Delete
                  </button>
                </mat-menu>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="clickable-row"
                (click)="router.navigate(['/employees', row.id])"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      }
    </div>
  `,
  styles: [`
    .filters { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .search-field { flex: 1; min-width: 250px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .clickable-row { cursor: pointer; &:hover { background: #f5f5f5; } }
    .loading { display: flex; justify-content: center; padding: 40px; }
    @media (max-width: 767px) {
      .filters { flex-direction: column; }
      .search-field { min-width: 100%; }
    }
  `]
})
export class EmployeeListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['employeeCode', 'name', 'email', 'department', 'position', 'status', 'actions'];
  dataSource = new MatTableDataSource<Employee>();
  loading = signal(true);
  searchTerm = signal('');
  filterDept = signal('');
  filterStatus = signal('');
  departments: any[] = [];

  constructor(public empService: EmployeeService, public router: Router, private dialog: MatDialog, private notify: NotificationService) {}

  async ngOnInit() {
    this.departments = this.empService.getDepartments();
    await this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.filterPredicate = (data, filter) => {
      const q = filter.toLowerCase();
      return `${data.firstName} ${data.lastName} ${data.email} ${data.employeeCode}`.toLowerCase().includes(q);
    };
  }

  async loadData() {
    this.loading.set(true);
    const result = await this.empService.list({ pageSize: 100 });
    let data = result.data;
    if (this.filterDept()) data = data.filter(e => e.departmentId === this.filterDept());
    if (this.filterStatus()) data = data.filter(e => e.status === this.filterStatus());
    this.dataSource.data = data;
    this.loading.set(false);
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
    this.dataSource.filter = term.trim();
  }

  async onFilterDept(dept: string) {
    this.filterDept.set(dept);
    await this.loadData();
  }

  async onFilterStatus(status: string) {
    this.filterStatus.set(status);
    await this.loadData();
  }

  getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const map: Record<string, any> = { Active: 'success', OnLeave: 'warning', Terminated: 'danger', Resigned: 'neutral' };
    return map[status] ?? 'neutral';
  }

  deleteEmployee(emp: Employee) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Employee', message: `Are you sure you want to delete ${emp.firstName} ${emp.lastName}?`, confirmText: 'Delete', color: 'warn' }
    });
    ref.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        await this.empService.remove(emp.id);
        this.notify.success('Employee deleted');
        await this.loadData();
      }
    });
  }
}
