import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { SlaService } from '../../core/services/sla.service';
import { forkJoin } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-sla',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sla.component.html',
  styleUrl: './sla.component.scss',
})
export class SlaComponent implements OnInit, OnDestroy {
  sla = { en_plazo: 0, vencidos: 0, total: 0, porcentaje: '0' };

  private charts: { sla?: Chart; time?: Chart } = {};

  constructor(private svc: SlaService) {}

  ngOnInit() {
    forkJoin({
      sla: this.svc.resumen(30),
      tiempos: this.svc.tiempos(),
    }).subscribe(({ sla, tiempos }) => {
      this.sla = sla;
      setTimeout(() => this.renderCharts(tiempos), 50);
    });
  }

  ngOnDestroy() {
    this.charts.sla?.destroy();
    this.charts.time?.destroy();
    this.charts = {};
  }

  private renderCharts(tiempos: any[]) {
    // Chart 1: Doughnut SLA (cutout va en options)
    this.charts.sla = new Chart('chartSLA', {
      type: 'doughnut',
      data: {
        labels: ['En plazo', 'Vencidos'],
        datasets: [{
          data: [this.sla.en_plazo, this.sla.vencidos],
          backgroundColor: ['#10b981', '#ef4444'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '80%',
        plugins: { legend: { display: false } }
      }
    });

    // Chart 2: Bar - Tiempo promedio por nivel
    this.charts.time = new Chart('chartAttentionTime', {
      type: 'bar',
      data: {
        labels: tiempos.map(t => t.label),
        datasets: [{
          label: 'Horas',
          data: tiempos.map(t => t.value),
          backgroundColor: '#6366f1',
          borderRadius: 4,
          barPercentage: 0.6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            border: { display: false },
            title: { display: true, text: 'Horas' }
          },
          x: { border: { display: false }, grid: { display: false } }
        }
      }
    });
  }
}