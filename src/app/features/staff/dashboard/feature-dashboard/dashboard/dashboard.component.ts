import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  StatCardComponent, ChartCardComponent,
  ProgressRowComponent, ActivityItemComponent
} from '@shared/ui';

import { DashboardStore } from '../../data-access/dashboard-store.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    StatCardComponent,
    ChartCardComponent,
    ProgressRowComponent,
    ActivityItemComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  protected readonly store = inject(DashboardStore);

  ngOnInit(): void {
    this.store.load();
  }
}