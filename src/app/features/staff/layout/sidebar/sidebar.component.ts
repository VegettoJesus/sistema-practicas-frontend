import { Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../../core/services/auth.service';

interface MenuChild {
  label: string;
  icon: string;
  route: string;
  roles?: string[];        
}

interface MenuEntry {
  id?: string;
  label: string;
  icon: string;
  route?: string;
  roles?: string[];        
  children?: MenuChild[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Input() isMobile = false;
  @Output() close = new EventEmitter<void>();

  private router = inject(Router);
  private authService = inject(AuthService);

  expandedGroups = signal<Set<string>>(new Set());
  currentUrl = signal('');

  private userRoles = signal<string[]>(this.authService.getRoles());
  private readonly fullMenu: MenuEntry[] = [
    {
      label: 'Dashboard',
      icon: 'bi-speedometer2',
      route: '/staff/dashboard'
    },
    {
      label: 'Objetivos',
      icon: 'bi-flag',
      route: '/staff/objectives',
      roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR']
    },
    {
      id: 'practitioners',
      label: 'Practicantes',
      icon: 'bi-people',
      roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'],
      children: [
        { label: 'Practicantes',  icon: 'bi-people',        route: '/staff/practitioners',         roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        { label: 'Documentos',    icon: 'bi-folder2-open',  route: '/staff/practitioner-documents', roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        { label: 'Asistencias',   icon: 'bi-calendar-check',route: '/staff/attendances',            roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] }
      ]
    },
    {
      id: 'evaluations',
      label: 'Evaluaciones',
      icon: 'bi-clipboard-check',
      roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'],
      children: [
        { label: 'Criterios',    icon: 'bi-list-check',      route: '/staff/evaluation-criteria', roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        { label: 'Evaluaciones', icon: 'bi-clipboard-check', route: '/staff/evaluations',          roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] }
      ]
    },
    {
      id: 'catalogs',
      label: 'Catálogos',
      icon: 'bi-collection',
      children: [
        { label: 'Universidades',       icon: 'bi-building',           route: '/staff/universities',    roles: ['ROLE_ADMIN'] },
        { label: 'Institutos',          icon: 'bi-building-gear',      route: '/staff/institutes',      roles: ['ROLE_ADMIN'] },
        { label: 'Carreras',            icon: 'bi-mortarboard',        route: '/staff/careers',         roles: ['ROLE_ADMIN'] },
        { label: 'Áreas',               icon: 'bi-diagram-3',          route: '/staff/areas',           roles: ['ROLE_ADMIN'] },
        { label: 'Periodos',            icon: 'bi-calendar3',          route: '/staff/periods',         roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        { label: 'Tipos de Documento',  icon: 'bi-file-earmark-text',  route: '/staff/document-types',  roles: ['ROLE_ADMIN'] }
      ]
    },
    {
      id: 'calendar',
      label: 'Calendario',
      icon: 'bi-calendar-event',
      roles: ['ROLE_ADMIN'],
      children: [
        { label: 'Feriados',   icon: 'bi-calendar-event', route: '/staff/holidays', roles: ['ROLE_ADMIN'] },
        { label: 'Calendario', icon: 'bi-calendar3',      route: '/staff/calendar', roles: ['ROLE_ADMIN'] }
      ]
    },
    {
      id: 'admin',
      label: 'Administración',
      icon: 'bi-shield-lock',
      roles: ['ROLE_ADMIN'],
      children: [
        { label: 'Usuarios', icon: 'bi-person-gear', route: '/staff/users', roles: ['ROLE_ADMIN'] },
        { label: 'Roles',    icon: 'bi-shield-lock', route: '/staff/roles', roles: ['ROLE_ADMIN'] }
      ]
    }
  ];

  readonly menu = computed<MenuEntry[]>(() => {
    const roles = this.userRoles();

    return this.fullMenu
      .map(entry => {
        if (entry.children) {
          const visibleChildren = entry.children.filter(child =>
            this.isVisible(child.roles, roles)
          );

          if (visibleChildren.length === 0) return null;

          return { ...entry, children: visibleChildren };
        }

        if (!this.isVisible(entry.roles, roles)) return null;

        return entry;
      })
      .filter((e): e is MenuEntry => e !== null);
  });

  private isVisible(requiredRoles: string[] | undefined, userRoles: string[]): boolean {
    if (!requiredRoles || requiredRoles.length === 0) return true;
    return requiredRoles.some(r => userRoles.includes(r));
  }

  constructor() {
    this.currentUrl.set(this.router.url);
    this.autoExpandActiveGroup(this.router.url);

    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e: any) => {
        const url = e.urlAfterRedirects as string;
        this.currentUrl.set(url);
        this.autoExpandActiveGroup(url);
      });
  }

  isExpanded(groupId: string): boolean {
    return this.expandedGroups().has(groupId);
  }

  toggleGroup(groupId: string): void {
    this.expandedGroups.update(set => {
      const newSet = new Set(set);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  }

  isGroupActive(entry: MenuEntry): boolean {
    if (!entry.children) return false;
    return entry.children.some(c =>
      this.currentUrl() === c.route || this.currentUrl().startsWith(c.route + '/')
    );
  }

  private autoExpandActiveGroup(url: string): void {
    this.menu().forEach(entry => {
      if (!entry.children || !entry.id) return;
      const hasActiveChild = entry.children.some(c =>
        url === c.route || url.startsWith(c.route + '/')
      );
      if (hasActiveChild) {
        this.expandedGroups.update(set => {
          const newSet = new Set(set);
          newSet.add(entry.id!);
          return newSet;
        });
      }
    });
  }

  onNavigate(): void {
    if (this.isMobile) this.close.emit();
  }
}