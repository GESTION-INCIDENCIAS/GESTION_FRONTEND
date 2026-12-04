import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment'; 

export interface Usuario {
  id?: number;
  nombre: string;
  email: string;
  rol: 'admin' | 'analista' | 'viewer';
  activo: number;
  created_at?: string;
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private base = `${environment.apiUrl}/usuarios`;   // 👈 CAMBIO
  constructor(private http: HttpClient) {}

  listar(params: { page?: number; limit?: number; rol?: string; search?: string; activo?: number } = {}) {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') p = p.set(k, String(v));
    });
    return this.http.get<{ data: Usuario[]; total: number; page: number; limit: number }>(
      this.base, { params: p }
    );
  }

  obtener(id: number) { return this.http.get<Usuario>(`${this.base}/${id}`); }
  crear(u: Usuario & { password: string }) { return this.http.post<Usuario>(this.base, u); }
  actualizar(id: number, u: Partial<Usuario> & { password?: string }) {
    return this.http.put(`${this.base}/${id}`, u);
  }
  eliminar(id: number) { return this.http.delete(`${this.base}/${id}`); }
  eliminarDefinitivo(id: number) { return this.http.delete(`${this.base}/${id}/hard`); }
}