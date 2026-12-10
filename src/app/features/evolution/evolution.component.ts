import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { SlaService } from '../../core/services/sla.service';
import { catchError, of, Subscription } from 'rxjs';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#64748b';
Chart.defaults.scale.grid.color = '#f1f5f9';

interface EvolucionData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string;
    tension?: number;
    fill?: boolean;
  }>;
}

@Component({
  selector: 'app-evolution',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './evolution.component.html',
  styleUrl: './evolution.component.scss',
})
export class EvolutionComponent implements OnInit, OnDestroy {
  @ViewChild('chartTrend', { static: false })
  private chartTrendRef?: ElementRef<HTMLCanvasElement>;

  errorMsg = '';
  cargando = true;

  private chart?: Chart;
  private subs = new Subscription();

  constructor(
    private svc: SlaService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.chart?.destroy();
    this.chart = undefined;
  }

  load(): void {
    this.errorMsg = '';
    this.cargando = true;
    this.chart?.destroy();
    this.chart = undefined;
    this.cdr.detectChanges();

    const sub = this.svc
      .evolucion()
      .pipe(
        catchError((err) => {
          console.error('/sla/evolucion fallo:', err?.status, err?.message);
          this.errorMsg = 'Error cargando la evolución';
          return of<EvolucionData | null>(null);
        }),
      )
      .subscribe({
        next: (data) => {
          this.cargando = false;

          if (!data) {
            this.cdr.detectChanges();
            return;
          }

          this.cdr.detectChanges();

          // Esperar a que el canvas exista realmente en el DOM
          requestAnimationFrame(() => {
            this.renderChart(data);
          });
        },
        error: (err) => {
          console.error('Evolución subscribe error:', err);
          this.errorMsg = 'Error cargando la evolución';
          this.cargando = false;
          this.cdr.detectChanges();
        },
      });

    this.subs.add(sub);
  }

  reintentar(): void {
    this.load();
  }

  private renderChart(data: EvolucionData): void {
    const canvas = this.chartTrendRef?.nativeElement;
    if (!canvas) {
      console.error('canvas #chartTrend no existe en el DOM');
      return;
    }

    this.chart?.destroy();

    this.chart = new Chart(canvas, {
      type: 'line',
      data: data as unknown as Chart['data'],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', align: 'end' },
          tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)' },
        },
        scales: {
          y: { beginAtZero: true, border: { display: false } },
          x: { border: { display: false }, grid: { display: false } },
        },
      },
    });
  }
}