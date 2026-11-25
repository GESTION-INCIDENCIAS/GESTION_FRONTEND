import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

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
  @Input() icon = 'ph-ticket';
  @Input() theme: 'primary' | 'success' | 'warning' | 'danger' = 'primary';
  @Input() showTrend = false;

  get iconBg() {
    return {
      primary: 'bg-blue-50 text-brand-primary',
      success: 'bg-emerald-50 text-brand-success',
      warning: 'bg-amber-50 text-brand-warning',
      danger:  'bg-red-50 text-brand-danger',
    }[this.theme];
  }

  get subtitleColor() {
    return {
      primary: 'text-brand-primary',
      success: 'text-brand-success',
      warning: 'text-brand-warning',
      danger:  'text-brand-danger',
    }[this.theme];
  }

  formattedValue(): string {
    return typeof this.value === 'number' ? this.value.toLocaleString('es-PE') : this.value;
  }
}