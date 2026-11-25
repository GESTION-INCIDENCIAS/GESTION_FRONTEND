import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @Output() apply = new EventEmitter<number>();
  period = '30';
  title = 'Indicadores Generales y Análisis';

  private titles: Record<string, string> = {
    '/dashboard': 'Indicadores Generales y Análisis',
    '/sla': 'Monitoreo SLA y Tiempos de Atención',
    '/evolution': 'Evolución Mensual',
  };

  constructor(private router: Router) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.title = this.titles[e.urlAfterRedirects] || 'Dashboard';
      });
  }

  emitApply() { this.apply.emit(Number(this.period)); }
}