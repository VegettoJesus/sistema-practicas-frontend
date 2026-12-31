import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { PractitionerSidebarComponent } from '../practitioner-sidebar/practitioner-sidebar.component';
import { PractitionerNavbarComponent } from '../practitioner-navbar/practitioner-navbar.component';

@Component({
  selector: 'app-practitioner-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, PractitionerSidebarComponent, PractitionerNavbarComponent],
  templateUrl: './practitioner-layout.component.html',
  styleUrl: './practitioner-layout.component.scss'
})
export class PractitionerLayoutComponent {
  sidebarCollapsed = false;
  mobileSidebarOpen = false;

  onToggleSidebar(): void {
    if (window.innerWidth < 992) {
      this.mobileSidebarOpen = !this.mobileSidebarOpen;
    } else {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    }
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
  }
}