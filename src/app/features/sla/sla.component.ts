import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { SlaService } from '../../core/services/sla.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

Chart.register(...registerables);
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#64748b';

interface SlaResumen {
  en_plazo: number;
  vencidos: number;
  total: number;
  porcentaje: string;
}

interface TiempoItem {
  label: string;
  value: number;
}

@Component({
  selector: 'app-sla',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sla.component.html',
  styleUrl: './sla.component.scss',
})
export class SlaComponent implements OnInit, OnDestroy {
  sla: SlaResumen = {
    en_plazo: 0,
    vencidos: 0,
    total: 0,
    porcentaje: '0',
  };

  errorMsg = '';
  cargando = true;

  private charts: { sla?: Chart; time?: Chart } = {};

  constructor(
    private svc: SlaService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  load(): void {
    this.errorMsg = '';
    this.cargando = true;
    this.destroyCharts();
    this.cdr.detectChanges();

    forkJoin({
      sla: this.svc.resumen(30).pipe(
        catchError((err) => {
          console.error('/sla/resumen fallo:', err?.status);
          this.errorMsg = 'No se pudo conectar con el servidor';
          return of<SlaResumen>({
            en_plazo: 0,
            vencidos: 0,
            total: 0,
            porcentaje: '0',
          });
        }),
      ),
      tiempos: this.svc
        .tiempos()
        .pipe(catchError(() => of<TiempoItem[]>([]))),
    }).subscribe({
      next: ({ sla, tiempos }) => {
        this.sla = { ...sla };
        this.cargando = false;
        this.cdr.detectChanges();

        setTimeout(() => this.renderCharts(tiempos), 50);
      },
      error: (err) => {
        console.error('forkJoin SLA fallo:', err);
        this.errorMsg = 'Error cargando SLA';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  reintentar(): void {
    this.load();
  }

  private destroyCharts(): void {
    this.charts.sla?.destroy();
    this.charts.time?.destroy();
    this.charts = {};
  }

  private renderCharts(tiempos: TiempoItem[]): void {
    this.destroyCharts();

    const slaCanvas = document.getElementById('chartSLA') as HTMLCanvasElement | null;
    const timeCanvas = document.getElementById('chartAttentionTime') as HTMLCanvasElement | null;

    if (slaCanvas) {
      this.charts.sla = new Chart(slaCanvas, {
        type: 'doughnut',
        data: {
          labels: ['En plazo', 'Vencidos'],
          datasets: [
            {
              data: [this.sla.en_plazo, this.sla.vencidos],
              backgroundColor: ['#10b981', '#ef4444'],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '80%',
          plugins: { legend: { display: false } },
        },
      });
    }

    if (timeCanvas) {
      this.charts.time = new Chart(timeCanvas, {
        type: 'bar',
        data: {
          labels: tiempos.map((t) => t.label),
          datasets: [
            {
              label: 'Horas',
              data: tiempos.map((t) => t.value),
              backgroundColor: '#6366f1',
              borderRadius: 4,
              barPercentage: 0.6,
              maxBarThickness: 48,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
              border: { display: false },
              title: { display: true, text: 'Horas' },
            },
            x: { border: { display: false }, grid: { display: false } },
          },
        },
      });
    }
  }
}