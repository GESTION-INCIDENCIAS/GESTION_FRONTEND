import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { KpiService } from '../../core/services/kpi.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

Chart.register(...registerables);
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#64748b';
Chart.defaults.scale.grid.color = '#f1f5f9';

interface KpiResumen {
  total: number;
  atendidos: number;
  pendientes: number;
  tasa_resolucion: string;
}

interface ChartItem {
  label: string;
  value: number;
  color?: string;
}

interface EvolucionData {
  labels: string[];
  datasets: unknown[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, KpiCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  kpis: KpiResumen = {
    total: 0,
    atendidos: 0,
    pendientes: 0,
    tasa_resolucion: '0',
  };

  errorMsg = '';
  loading = true;
  diasActuales = 30;

  private charts: {
    app?: Chart;
    cat?: Chart;
    loc?: Chart;
    evo?: Chart;
  } = {};

  constructor(
    private kpi: KpiService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.load(30);
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  load(dias: number): void {
    this.diasActuales = dias;
    this.errorMsg = '';
    this.loading = true;
    this.destroyCharts();
    this.cdr.detectChanges();

    forkJoin({
      resumen: this.kpi.resumen(dias).pipe(
        catchError((err) => {
          console.error('/kpi/resumen fallo:', err?.status);
          this.errorMsg = 'No se pudo conectar con el servidor';
          return of<KpiResumen>({
            total: 0,
            atendidos: 0,
            pendientes: 0,
            tasa_resolucion: '0',
          });
        }),
      ),
      apps: this.kpi
        .porAplicativo(dias)
        .pipe(catchError(() => of<ChartItem[]>([]))),
      cats: this.kpi
        .porCategoria(dias)
        .pipe(catchError(() => of<ChartItem[]>([]))),
      sedes: this.kpi
        .porSede(dias)
        .pipe(catchError(() => of<ChartItem[]>([]))),
      evo: this.kpi
        .evolucion()
        .pipe(catchError(() => of<EvolucionData>({ labels: [], datasets: [] }))),
    }).subscribe({
      next: ({ resumen, apps, cats, sedes }) => {
        this.kpis = { ...resumen };
        this.loading = false;
        this.cdr.detectChanges();

        setTimeout(() => this.renderCharts(apps, cats, sedes), 50);
      },
      error: (err) => {
        console.error('forkJoin fallo:', err);
        this.errorMsg = 'Error cargando el dashboard';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  reintentar(): void {
    this.load(this.diasActuales);
  }

  private destroyCharts(): void {
    this.charts.app?.destroy();
    this.charts.cat?.destroy();
    this.charts.loc?.destroy();
    this.charts.evo?.destroy();
    this.charts = {};
  }

  private renderCharts(
    apps: ChartItem[],
    cats: ChartItem[],
    sedes: ChartItem[],
  ): void {
    this.destroyCharts();

    const appCanvas = document.getElementById('chartApp') as HTMLCanvasElement | null;
    const catCanvas = document.getElementById('chartCategory') as HTMLCanvasElement | null;
    const locCanvas = document.getElementById('chartLocation') as HTMLCanvasElement | null;

    if (appCanvas) {
      this.charts.app = new Chart(appCanvas, {
        type: 'bar',
        data: {
          labels: apps.map((a) => a.label),
          datasets: [
            {
              label: 'Incidentes',
              data: apps.map((a) => a.value),
              backgroundColor: '#3b82f6',
              borderRadius: 4,
              maxBarThickness: 40,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, border: { display: false } },
            x: { border: { display: false }, grid: { display: false } },
          },
        },
      });
    }

    if (catCanvas) {
      this.charts.cat = new Chart(catCanvas, {
        type: 'doughnut',
        data: {
          labels: cats.map((c) => c.label),
          datasets: [
            {
              data: cats.map((c) => c.value),
              backgroundColor: cats.map((c) => c.color || '#3b82f6'),
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { usePointStyle: true, boxWidth: 8 },
            },
          },
        },
      });
    }

    if (locCanvas) {
      this.charts.loc = new Chart(locCanvas, {
        type: 'pie',
        data: {
          labels: sedes.map((s) => s.label),
          datasets: [
            {
              data: sedes.map((s) => s.value),
              backgroundColor: [
                '#0f172a',
                '#2563eb',
                '#60a5fa',
                '#e2e8f0',
                '#93c5fd',
                '#1e40af',
              ],
              borderWidth: 1,
              borderColor: '#ffffff',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { usePointStyle: true, boxWidth: 8 },
            },
          },
        },
      });
    }
  }
}