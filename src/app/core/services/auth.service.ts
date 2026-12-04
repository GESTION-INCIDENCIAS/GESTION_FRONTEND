import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { LoginResponse, User } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = `${environment.apiUrl}/auth`;   // <-- CAMBIO AQUÍ
  private TOKEN_KEY = 'gi_token';
  private USER_KEY = 'gi_user';

  private storage = sessionStorage;

  currentUser = signal<User | null>(this.loadUser());

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${this.base}/login`, { email, password }).pipe(
      tap(res => {
        this.storage.setItem(this.TOKEN_KEY, res.token);
        this.storage.setItem(this.USER_KEY, JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  logout() {
    this.storage.removeItem(this.TOKEN_KEY);
    this.storage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.router.navigateByUrl('/login');
  }

  getToken(): string | null {
    return this.storage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private loadUser(): User | null {
    const raw = this.storage.getItem(this.USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  rol(): 'admin' | 'analista' | 'viewer' | null {
    return this.currentUser()?.rol ?? null;
  }

  esAdmin(): boolean    { return this.rol() === 'admin'; }
  esAnalista(): boolean { return this.rol() === 'analista'; }
  esViewer(): boolean   { return this.rol() === 'viewer'; }

  puedeAtenderTickets(): boolean {
    return this.esAdmin() || this.esAnalista();
  }
}