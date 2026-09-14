import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgxEchartsDirective } from 'ngx-echarts';
import { AuthService } from '../../core/auth/auth.service';
import { Role } from '../../core/models/user.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, NgxEchartsDirective, PageHeaderComponent],
  template: `
    <app-page-header title="Dashboard" [subtitle]="'Welcome back, ' + userName()"></app-page-header>

    <div class="stats-grid">
      @for (card of statsCards(); track card.title) {
        <mat-card class="stat-card" (click)="navigate(card.route)">
          <div class="stat-icon" [style.background]="card.bgColor">
            <mat-icon>{{ card.icon }}</mat-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ card.value }}</span>
            <span class="stat-label">{{ card.title }}</span>
          </div>
        </mat-card>
      }
    </div>

    <div class="charts-grid">
      <mat-card class="chart-card">
        <mat-card-header><mat-card-title>Employee Headcount Trend</mat-card-title></mat-card-header>
        <mat-card-content>
          <div echarts [options]="headcountChartOptions" class="chart"></div>
        </mat-card-content>
      </mat-card>
      <mat-card class="chart-card">
        <mat-card-header><mat-card-title>Department Distribution</mat-card-title></mat-card-header>
        <mat-card-content>
          <div echarts [options]="departmentChartOptions" class="chart"></div>
        </mat-card-content>
      </mat-card>
    </div>

    <div class="charts-grid">
      <mat-card class="chart-card">
        <mat-card-header><mat-card-title>Leave Statistics</mat-card-title></mat-card-header>
        <mat-card-content>
          <div echarts [options]="leaveChartOptions" class="chart"></div>
        </mat-card-content>
      </mat-card>
      <mat-card class="chart-card">
        <mat-card-header><mat-card-title>Monthly Payroll</mat-card-title></mat-card-header>
        <mat-card-content>
          <div echarts [options]="payrollChartOptions" class="chart"></div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      cursor: pointer;
      transition: box-shadow 0.2s;
      &:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    }
    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      mat-icon { color: white; }
    }
    .stat-info {
      display: flex;
      flex-direction: column;
    }
    .stat-value { font-size: 1.5rem; font-weight: 700; }
    .stat-label { font-size: 0.8rem; color: #757575; margin-top: 2px; }
    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .chart-card { padding: 16px; }
    .chart { height: 300px; width: 100%; }
    @media (max-width: 767px) {
      .charts-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  constructor(private auth: AuthService, private router: Router) {}

  userName = computed(() => this.auth.currentUser()?.firstName ?? '');

  statsCards = signal<{ title: string; value: string | number; icon: string; bgColor: string; route: string }[]>([]);

  headcountChartOptions: any = {};
  departmentChartOptions: any = {};
  leaveChartOptions: any = {};
  payrollChartOptions: any = {};

  ngOnInit() {
    const role = this.auth.currentRole();
    if (role === Role.Admin || role === Role.HRManager) {
      this.statsCards.set([
        { title: 'Total Employees', value: 12, icon: 'people', bgColor: '#1976d2', route: '/employees' },
        { title: 'Open Positions', value: 3, icon: 'person_search', bgColor: '#7b1fa2', route: '/recruitment' },
        { title: 'Pending Leaves', value: 2, icon: 'event_busy', bgColor: '#ed6c02', route: '/leave' },
        { title: 'Payroll Status', value: 'Pending', icon: 'payments', bgColor: '#2e7d32', route: '/payroll' },
      ]);
    } else if (role === Role.Manager) {
      this.statsCards.set([
        { title: 'Team Members', value: 6, icon: 'group', bgColor: '#1976d2', route: '/employees' },
        { title: 'Pending Approvals', value: 2, icon: 'pending_actions', bgColor: '#ed6c02', route: '/leave' },
        { title: 'Team Performance', value: '4.1/5', icon: 'trending_up', bgColor: '#2e7d32', route: '/performance' },
        { title: 'Upcoming Training', value: 1, icon: 'school', bgColor: '#7b1fa2', route: '/training' },
      ]);
    } else {
      this.statsCards.set([
        { title: 'Days Present', value: 18, icon: 'check_circle', bgColor: '#2e7d32', route: '/attendance' },
        { title: 'Leave Balance', value: 15, icon: 'event_available', bgColor: '#1976d2', route: '/leave' },
        { title: 'My Rating', value: '4.0/5', icon: 'star', bgColor: '#ed6c02', route: '/performance' },
        { title: 'Next Training', value: 'May 1', icon: 'school', bgColor: '#7b1fa2', route: '/training' },
      ]);
    }

    this.headcountChartOptions = {
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'] },
      yAxis: { type: 'value', min: 0 },
      series: [{ data: [8, 9, 9, 10, 11, 11, 12], type: 'line', smooth: true, areaStyle: { opacity: 0.1 }, color: '#1976d2' }]
    };

    this.departmentChartOptions = {
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie', radius: ['40%', '70%'],
        data: [
          { value: 5, name: 'Engineering' },
          { value: 3, name: 'Marketing' },
          { value: 3, name: 'HR' },
          { value: 2, name: 'Finance' },
          { value: 1, name: 'Operations' }
        ],
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
      }]
    };

    this.leaveChartOptions = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['Approved', 'Pending', 'Rejected'] },
      xAxis: { type: 'category', data: ['Jan', 'Feb', 'Mar', 'Apr'] },
      yAxis: { type: 'value' },
      series: [
        { name: 'Approved', type: 'bar', stack: 'total', data: [5, 3, 4, 2], color: '#2e7d32' },
        { name: 'Pending', type: 'bar', stack: 'total', data: [1, 2, 1, 2], color: '#ed6c02' },
        { name: 'Rejected', type: 'bar', stack: 'total', data: [0, 1, 0, 1], color: '#d32f2f' }
      ]
    };

    this.payrollChartOptions = {
      tooltip: { trigger: 'axis', formatter: (params: any) => `${params[0].name}: $${params[0].value.toLocaleString()}` },
      xAxis: { type: 'category', data: ['Jan', 'Feb', 'Mar', 'Apr'] },
      yAxis: { type: 'value' },
      series: [{ data: [490000, 495000, 498000, 502000], type: 'bar', color: '#1976d2', barWidth: '40%' }]
    };
  }

  navigate(route: string) {
    this.router.navigate([route]);
  }
}
