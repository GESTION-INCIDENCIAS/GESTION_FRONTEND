import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';  

export interface CrearTicketDTO {
  titulo: string;
  aplicativo_id: number;
  categoria_id: number;
  sede_id: number;
  prioridad: 'Baja' | 'Media' | 'Alta' | 'Crítica';
  descripcion: string;
  solicitante_id?: number | null;
}

export interface Catalogos {
  aplicativos: { id: number; nombre: string }[];
  categorias: { id: number; nombre: string; color: string }[];
  sedes: { id: number; nombre: string }[];
  analistas: { id: number; nombre: string; nivel: number }[];
}

@Injectable({ providedIn: 'root' })
export class TicketsService {
  private base = `${environment.apiUrl}/tickets`;   // 👈 CAMBIO
  constructor(private http: HttpClient) {}

  catalogos() {
    return this.http.get<Catalogos>(`${this.base}/catalogos`);
  }

  crear(t: CrearTicketDTO) {
    return this.http.post<{
      ok: boolean; id: number; codigo: string; sla_horas: number; mensaje: string;
    }>(this.base, t);
  }

  listar(params: { page?: number; limit?: number; estado?: string; search?: string } = {}) {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
    });
    return this.http.get<{ data: any[]; total: number; page: number; limit: number }>(
      this.base, { params: p }
    );
  }

  detalle(id: number) {
    return this.http.get<{ ticket: any; historial: any[] }>(`${this.base}/${id}`);
  }

  actualizar(id: number, body: { estado?: string; analista_id?: number }) {
    return this.http.put<{ ok: boolean }>(`${this.base}/${id}`, body);
  }

  evolucion() {
    return this.http.get<{ labels: string[]; datasets: any[] }>(`${this.base}/evolucion`);
  }
}