import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { HeaderComponent } from '../../shared/components/header/header.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  pageTitle = 'Indicadores Generales y Análisis';
  sidebarOpen = false;

  private sub?: Subscription;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.updateTitle(this.router.url);

    this.sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.updateTitle(e.urlAfterRedirects);
        this.sidebarOpen = false;
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  private updateTitle(url: string): void {
    const path = url.split('?')[0].split('#')[0];

    const titles: Record<string, string> = {
      '/dashboard': 'Indicadores Generales y Análisis',
      '/tickets': 'Bandeja de Tickets',
      '/tickets/nuevo': 'Nuevo Ticket',
      '/sla': 'Monitoreo SLA y Tiempos de Atención',
      '/evolution': 'Evolución Mensual',
      '/usuarios': 'Gestión de Usuarios',
    };

    if (titles[path]) {
      this.pageTitle = titles[path];
      return;
    }

    if (path.startsWith('/tickets/') && path !== '/tickets/nuevo') {
      this.pageTitle = 'Detalle de Ticket';
      return;
    }

    this.pageTitle = 'Dashboard';
  }
}