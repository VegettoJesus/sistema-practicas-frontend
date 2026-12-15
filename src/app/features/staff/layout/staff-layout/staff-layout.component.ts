import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-staff-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, NavbarComponent],
  templateUrl: './staff-layout.component.html',
  styleUrl: './staff-layout.component.scss'
})
export class StaffLayoutComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private routerSub?: Subscription;

  isMobile = false;
  isSidebarCollapsed = false;

  ngOnInit(): void {
    this.updateIsMobile();
    this.isSidebarCollapsed = this.isMobile;
    this.routerSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        if (this.isMobile) this.isSidebarCollapsed = true;
      });
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  @HostListener('window:resize')
  onResize() {
    const wasMobile = this.isMobile;
    this.updateIsMobile();

    if (wasMobile && !this.isMobile) {
      this.isSidebarCollapsed = false;
    }
    
    if (!wasMobile && this.isMobile) {
      this.isSidebarCollapsed = true;
    }
  }

  private updateIsMobile() {
    this.isMobile = window.matchMedia('(max-width: 991.98px)').matches;
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  closeSidebarOnMobile() {
    if (this.isMobile) this.isSidebarCollapsed = true;
  }
}