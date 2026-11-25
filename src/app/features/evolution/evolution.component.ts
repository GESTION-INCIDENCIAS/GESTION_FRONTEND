import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { SlaService } from '../../core/services/sla.service';

Chart.register(...registerables);

@Component({
  selector: 'app-evolution',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './evolution.component.html',
  styleUrl: './evolution.component.scss',
})
export class EvolutionComponent implements OnInit, OnDestroy {
  private chart?: Chart;
  constructor(private svc: SlaService) {}

  ngOnInit() {
    this.svc.evolucion().subscribe(data => {
      setTimeout(() => {
        this.chart = new Chart('chartTrend', {
          type: 'line',
          data: data as any,
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top', align: 'end' },
              tooltip: { backgroundColor: 'rgba(15,23,42,0.9)' }
            },
            scales: {
              y: { beginAtZero: true, border: { display: false } },
              x: { border: { display: false }, grid: { display: false } }
            }
          }
        });
      }, 50);
    });
  }

  ngOnDestroy() { this.chart?.destroy(); }
}