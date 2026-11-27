import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { ChartItem, KpiResumen } from '../models/kpi.model';

@Injectable({ providedIn: 'root' })
export class KpiService {
  constructor(private api: ApiService) {}

  resumen(dias = 30) {
    return this.api.get<KpiResumen>('/kpi/resumen', { dias });
  }
  porAplicativo(dias = 30) {
    return this.api.get<ChartItem[]>('/kpi/por-aplicativo', { dias });
  }
  porCategoria(dias = 30) {
    return this.api.get<ChartItem[]>('/kpi/por-categoria', { dias });
  }
  porSede(dias = 30) {
    return this.api.get<ChartItem[]>('/kpi/por-sede', { dias });
  }
  evolucion() {
    return this.api.get<{ labels: string[]; datasets: any[] }>('/kpi/evolucion');
  }
}