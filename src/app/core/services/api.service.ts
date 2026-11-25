import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:3000/api';
  constructor(private http: HttpClient) {}
  get<T>(path: string, params?: any) {
    return this.http.get<T>(`${this.base}${path}`, { params });
  }
}