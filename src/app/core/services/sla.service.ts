import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { SlaResumen, TiempoItem } from '../models/sla.model';

@Injectable({ providedIn: 'root' })
export class SlaService {
  constructor(private api: ApiService) {}
  resumen(dias = 30) { return this.api.get<SlaResumen>('/sla', { dias }); }
  tiempos() { return this.api.get<TiempoItem[]>('/sla/tiempos'); }
  evolucion() { return this.api.get<any>('/tickets/evolucion'); }
}