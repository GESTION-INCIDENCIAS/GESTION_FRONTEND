import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

type Rol = 'admin' | 'analista' | 'viewer';

interface Modulo {
  path: string;
  label: string;
  roles: Rol[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  @Output() navigate = new EventEmitter<void>();

  modules: Modulo[] = [
    { path: '/dashboard',      label: 'Indicadores Generales', roles: ['admin', 'analista', 'viewer'] },
    { path: '/tickets',        label: 'Bandeja de Tickets',    roles: ['admin', 'analista', 'viewer'] },
    { path: '/tickets/nuevo',  label: 'Nuevo Ticket',          roles: ['admin', 'analista', 'viewer'] },
    { path: '/sla',            label: 'Monitoreo SLA',         roles: ['admin', 'analista'] },
    { path: '/evolution',      label: 'Evolución Mensual',     roles: ['admin', 'analista'] },
    { path: '/usuarios',       label: 'Usuarios',              roles: ['admin'] },
  ];

  constructor(public auth: AuthService) {}

  get modulosVisibles(): Modulo[] {
    const rol = (this.auth.currentUser()?.rol as Rol) || 'viewer';
    return this.modules.filter((m) => m.roles.includes(rol));
  }

  get inicialesUsuario(): string {
    const nombre = this.auth.currentUser()?.nombre;
    return nombre ? nombre.substring(0, 2).toUpperCase() : 'AD';
  }

  get nombreUsuario(): string {
    return this.auth.currentUser()?.nombre || 'Admin User';
  }

  get rolUsuario(): string {
    return this.auth.currentUser()?.rol || 'admin';
  }

  onNavigate(): void {
    this.navigate.emit();
  }

  logout(): void {
    this.auth.logout();
  }
}