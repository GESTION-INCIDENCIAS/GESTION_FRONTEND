import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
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
export class MainLayoutComponent implements OnDestroy {
  lastUpdate = new Date();
  pageTitle = 'Indicadores Generales y Análisis';

  private sub?: Subscription;

  constructor(private router: Router, private route: ActivatedRoute) {
    // Título inicial
    this.updateTitle(this.router.url);

    // Escuchar cambios de ruta
    this.sub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.updateTitle(e.urlAfterRedirects);
      });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  private updateTitle(url: string) {
    const path = url.split('?')[0].split('#')[0];

    const titles: Record<string, string> = {
      '/dashboard':     'Indicadores Generales y Análisis',
      '/tickets':       'Bandeja de Tickets',
      '/tickets/nuevo': 'Nuevo Ticket',
      '/sla':           'Monitoreo SLA y Tiempos de Atención',
      '/evolution':     'Evolución Mensual',
      '/usuarios':      'Gestión de Usuarios',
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