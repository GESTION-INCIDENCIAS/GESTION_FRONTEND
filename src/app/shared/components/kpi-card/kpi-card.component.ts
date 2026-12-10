import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

type KpiTheme = 'primary' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss',
})
export class KpiCardComponent {
  @Input() title = '';
  @Input() value: number | string = 0;
  @Input() subtitle = '';
  @Input() theme: KpiTheme = 'primary';
  @Input() showTrend = false;

  get themeClass(): string {
    return 'kpi-card--' + this.theme;
  }

  formattedValue(): string {
    return typeof this.value === 'number'
      ? this.value.toLocaleString('es-PE')
      : this.value;
  }
}