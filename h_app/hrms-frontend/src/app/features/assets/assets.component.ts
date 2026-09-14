import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { AssetsService } from './assets.service';
import { NotificationService } from '../../core/services/notification.service';
import { Asset } from '../../shared/models/domain.model';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatCardModule, MatMenuModule, MatDialogModule, MatProgressSpinnerModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Assets" subtitle="IT asset inventory and assignment management"></app-page-header>

    <div class="stats-row mb-lg">
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-blue">inventory_2</mat-icon>
        <span class="stat-val">{{ totalAssets() }}</span>
        <span class="stat-lbl">Total Assets</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-green">check_circle</mat-icon>
        <span class="stat-val">{{ availableCount() }}</span>
        <span class="stat-lbl">Available</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-purple">person</mat-icon>
        <span class="stat-val">{{ assignedCount() }}</span>
        <span class="stat-lbl">Assigned</span>
      </mat-card>
      <mat-card class="mini-stat">
        <mat-icon class="stat-icon-orange">build</mat-icon>
        <span class="stat-val">{{ repairCount() }}</span>
        <span class="stat-lbl">In Repair</span>
      </mat-card>
    </div>

    @if (loading()) {
      <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card">
        <div class="filters">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Search assets</mat-label>
            <input matInput [ngModel]="searchTerm()" (ngModelChange)="onSearch($event)" placeholder="Name, serial number...">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Category</mat-label>
            <mat-select [ngModel]="filterCategory()" (ngModelChange)="onFilterCategory($event)">
              <mat-option value="">All</mat-option>
              <mat-option value="Laptop">Laptop</mat-option>
              <mat-option value="Monitor">Monitor</mat-option>
              <mat-option value="Phone">Phone</mat-option>
              <mat-option value="Desk">Desk</mat-option>
              <mat-option value="Chair">Chair</mat-option>
              <mat-option value="Software">Software</mat-option>
              <mat-option value="Other">Other</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select [ngModel]="filterStatus()" (ngModelChange)="onFilterStatus($event)">
              <mat-option value="">All</mat-option>
              <mat-option value="Available">Available</mat-option>
              <mat-option value="Assigned">Assigned</mat-option>
              <mat-option value="InRepair">In Repair</mat-option>
              <mat-option value="Retired">Retired</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="table-container">
          <table mat-table [dataSource]="dataSource" matSort class="full-width">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
              <td mat-cell *matCellDef="let row">
                <div class="asset-name">
                  <mat-icon class="category-icon">{{ getCategoryIcon(row.category) }}</mat-icon>
                  {{ row.name }}
                </div>
              </td>
            </ng-container>
            <ng-container matColumnDef="category">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Category</th>
              <td mat-cell *matCellDef="let row">{{ row.category }}</td>
            </ng-container>
            <ng-container matColumnDef="serialNumber">
              <th mat-header-cell *matHeaderCellDef>Serial Number</th>
              <td mat-cell *matCellDef="let row"><code>{{ row.serialNumber }}</code></td>
            </ng-container>
            <ng-container matColumnDef="condition">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Condition</th>
              <td mat-cell *matCellDef="let row">
                <app-status-badge [label]="row.condition" [color]="getConditionColor(row.condition)"></app-status-badge>
              </td>
            </ng-container>
            <ng-container matColumnDef="value">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Value</th>
              <td mat-cell *matCellDef="let row">\${{ row.value | number }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
              <td mat-cell *matCellDef="let row">
                <app-status-badge [label]="row.status" [color]="getStatusColor(row.status)"></app-status-badge>
              </td>
            </ng-container>
            <ng-container matColumnDef="assignedToName">
              <th mat-header-cell *matHeaderCellDef>Assigned To</th>
              <td mat-cell *matCellDef="let row">{{ row.assignedToName || '-' }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let row">
                @if (row.status === 'Available') {
                  <button mat-icon-button color="primary" (click)="assignAsset(row); $event.stopPropagation()" matTooltip="Assign">
                    <mat-icon>person_add</mat-icon>
                  </button>
                }
                @if (row.status === 'Assigned') {
                  <button mat-icon-button color="warn" (click)="returnAsset(row); $event.stopPropagation()" matTooltip="Return">
                    <mat-icon>assignment_return</mat-icon>
                  </button>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
        <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="10" showFirstLastButtons></mat-paginator>
      </div>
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
    .stat-icon-purple { color: #7b1fa2; }
    .stat-icon-orange { color: #ed6c02; }
    .loading { display: flex; justify-content: center; padding: 40px; }
    .filters { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .search-field { flex: 1; min-width: 250px; }
    .table-container { overflow-x: auto; }
    table { width: 100%; }
    .asset-name { display: flex; align-items: center; gap: 8px; }
    .category-icon { font-size: 18px; width: 18px; height: 18px; color: #757575; }
    code { background: #f5f5f5; padding: 2px 6px; border-radius: 4px; font-size: 0.8rem; }
    @media (max-width: 767px) {
      .filters { flex-direction: column; }
      .search-field { min-width: 100%; }
    }
  `]
})
export class AssetsComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['name', 'category', 'serialNumber', 'condition', 'value', 'status', 'assignedToName', 'actions'];
  dataSource = new MatTableDataSource<Asset>();
  loading = signal(true);
  searchTerm = signal('');
  filterCategory = signal('');
  filterStatus = signal('');
  totalAssets = signal(0);
  availableCount = signal(0);
  assignedCount = signal(0);
  repairCount = signal(0);

  constructor(private assetsService: AssetsService, private notify: NotificationService, private dialog: MatDialog) {}

  async ngOnInit() {
    await this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.filterPredicate = (data, filter) => {
      const q = filter.toLowerCase();
      return `${data.name} ${data.serialNumber} ${data.category} ${data.assignedToName ?? ''}`.toLowerCase().includes(q);
    };
  }

  async loadData() {
    this.loading.set(true);
    const result = await this.assetsService.list({ pageSize: 100 });
    let data = result.data;
    if (this.filterCategory()) data = data.filter(a => a.category === this.filterCategory());
    if (this.filterStatus()) data = data.filter(a => a.status === this.filterStatus());
    this.dataSource.data = data;
    this.totalAssets.set(result.data.length);
    this.availableCount.set(result.data.filter(a => a.status === 'Available').length);
    this.assignedCount.set(result.data.filter(a => a.status === 'Assigned').length);
    this.repairCount.set(result.data.filter(a => a.status === 'InRepair').length);
    this.loading.set(false);
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
    this.dataSource.filter = term.trim();
  }

  async onFilterCategory(category: string) {
    this.filterCategory.set(category);
    await this.loadData();
  }

  async onFilterStatus(status: string) {
    this.filterStatus.set(status);
    await this.loadData();
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = { Laptop: 'laptop', Monitor: 'monitor', Phone: 'phone_iphone', Desk: 'desk', Chair: 'chair', Vehicle: 'directions_car', Software: 'apps', Other: 'devices_other' };
    return icons[category] ?? 'devices_other';
  }

  getConditionColor(condition: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const map: Record<string, any> = { New: 'success', Good: 'info', Fair: 'warning', Poor: 'danger' };
    return map[condition] ?? 'neutral';
  }

  getStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary' {
    const map: Record<string, any> = { Available: 'success', Assigned: 'primary', InRepair: 'warning', Retired: 'neutral' };
    return map[status] ?? 'neutral';
  }

  async assignAsset(asset: Asset) {
    await this.assetsService.assignAsset(asset.id, 'E001', 'Jane Doe');
    this.notify.success(`${asset.name} assigned to Jane Doe`);
    await this.loadData();
  }

  async returnAsset(asset: Asset) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Return Asset', message: `Return ${asset.name} from ${asset.assignedToName}?`, confirmText: 'Return', color: 'primary' }
    });
    ref.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        await this.assetsService.returnAsset(asset.id);
        this.notify.success(`${asset.name} returned`);
        await this.loadData();
      }
    });
  }
}
