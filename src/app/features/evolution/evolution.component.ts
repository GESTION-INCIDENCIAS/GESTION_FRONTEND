import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { SlaService } from '../../core/services/sla.service';
import { catchError, of } from 'rxjs';

Chart.register(...registerables);
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#64748b';
Chart.defaults.scale.grid.color = '#f1f5f9';

@Component({
  selector: 'app-evolution',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './evolution.component.html',
  styleUrl: './evolution.component.scss',
})
export class EvolutionComponent implements OnInit, OnDestroy {
  private chart?: Chart;
  errorMsg = '';

  constructor(
    private svc: SlaService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.load();
  }

  ngOnDestroy() {
    this.chart?.destroy();
    this.chart = undefined;
  }

  load() {
    this.svc.evolucion().pipe(
      catchError((err) => {
        console.error('❌ /sla/evolucion falló:', err.status, err.message);
        this.errorMsg = 'Error cargando la evolución';
        this.cdr.detectChanges();
        return of(null);
      })
    ).subscribe((data) => {
      if (!data) return;

      console.log('✅ EVOLUCION RECIBIDA:', data);

      // Esperar a que el canvas exista en el DOM
      setTimeout(() => {
        const canvas = document.getElementById('chartTrend') as HTMLCanvasElement | null;
        if (!canvas) {
          console.error('❌ canvas #chartTrend no existe en el DOM');
          return;
        }

        // Destruir el chart anterior si existe (evita "Canvas is already in use")
        this.chart?.destroy();

        this.chart = new Chart(canvas, {
          type: 'line',
          data: data as any,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top', align: 'end' },
              tooltip: { backgroundColor: 'rgba(15,23,42,0.9)' },
            },
            scales: {
              y: { beginAtZero: true, border: { display: false } },
              x: { border: { display: false }, grid: { display: false } },
            },
          },
        });
      }, 100);
    });
  }
}