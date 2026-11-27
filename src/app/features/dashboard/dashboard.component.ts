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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, KpiCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  kpis = { total: 0, atendidos: 0, pendientes: 0, tasa_resolucion: '0' };
  errorMsg = '';

  private charts: { app?: Chart; cat?: Chart; loc?: Chart; evo?: Chart } = {};

  constructor(
    private kpi: KpiService,
    private cdr: ChangeDetectorRef,   // 👈 INYECTADO
  ) {}

  ngOnInit() {
    this.load(30);
  }

  ngOnDestroy() {
    this.destroyCharts();
  }

  load(dias: number) {
    this.errorMsg = '';

    forkJoin({
      resumen: this.kpi.resumen(dias).pipe(
        catchError((err) => {
          console.error('❌ /kpi/resumen falló:', err.status);
          return of({ total: 0, atendidos: 0, pendientes: 0, tasa_resolucion: '0' });
        })
      ),
      apps: this.kpi.porAplicativo(dias).pipe(
        catchError(() => of([]))
      ),
      cats: this.kpi.porCategoria(dias).pipe(
        catchError(() => of([]))
      ),
      sedes: this.kpi.porSede(dias).pipe(
        catchError(() => of([]))
      ),
      evo: this.kpi.evolucion().pipe(
        catchError(() => of({ labels: [], datasets: [] }))
      ),
    }).subscribe({
      next: ({ resumen, apps, cats, sedes, evo }) => {
        console.log('✅ DATOS RECIBIDOS:', resumen);

        // 👇 NUEVA REFERENCIA (para que OnPush lo detecte)
        this.kpis = { ...resumen };

        // 👇 FORZAR detección de cambios
        this.cdr.detectChanges();

        setTimeout(() => this.renderCharts(apps, cats, sedes), 50);
      },
      error: (err) => {
        console.error('❌ forkJoin falló:', err);
        this.errorMsg = 'Error cargando el dashboard';
        this.cdr.detectChanges();
      },
    });
  }

  private destroyCharts() {
    this.charts.app?.destroy();
    this.charts.cat?.destroy();
    this.charts.loc?.destroy();
    this.charts.evo?.destroy();
    this.charts = {};
  }

  private renderCharts(apps: any[], cats: any[], sedes: any[]) {
    this.destroyCharts();

    // Chart 1: Bar
    this.charts.app = new Chart('chartApp', {
      type: 'bar',
      data: {
        labels: apps.map((a) => a.label),
        datasets: [
          {
            label: 'Incidentes',
            data: apps.map((a) => a.value),
            backgroundColor: '#3b82f6',
            borderRadius: 4,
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

    // Chart 2: Doughnut
    this.charts.cat = new Chart('chartCategory', {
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

    // Chart 3: Pie
    this.charts.loc = new Chart('chartLocation', {
      type: 'pie',
      data: {
        labels: sedes.map((s) => s.label),
        datasets: [
          {
            data: sedes.map((s) => s.value),
            backgroundColor: [
              '#0f172a', '#2563eb', '#60a5fa', '#e2e8f0',
              '#93c5fd', '#1e40af',
            ],
            borderWidth: 1,
            borderColor: '#fff',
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