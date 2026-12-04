import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

interface User {
  id: number;
  nombre: string;
  email: string;
  rol: 'admin' | 'analista' | 'viewer';
}

interface LoginResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = environment.apiUrl;

  private _currentUser = signal<User | null>(this.loadUserFromStorage());
  readonly currentUser = this._currentUser.asReadonly();
  readonly rol = computed(() => this._currentUser()?.rol ?? null);

  constructor(private http: HttpClient, private router: Router) {}

  private loadUserFromStorage(): User | null {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${this.base}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem('token', res.token);
          localStorage.setItem('user', JSON.stringify(res.user));
          this._currentUser.set(res.user);
        })
      );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): User | null {
    return this._currentUser();
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  esAdmin(): boolean {
    return this.rol() === 'admin';
  }

  esAnalista(): boolean {
    return this.rol() === 'analista';
  }

  esViewer(): boolean {
    return this.rol() === 'viewer';
  }

  puedeAtenderTickets(): boolean {
    return this.esAdmin() || this.esAnalista();
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }
}