import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  modules = [
    { path: '/dashboard',   label: 'Indicadores Generales', icon: 'ph-chart-pie-slice', roles: ['admin','analista','viewer'] },
    { path: '/tickets',     label: 'Bandeja de Tickets',    icon: 'ph-ticket',          roles: ['admin','analista','viewer'] },
    { path: '/tickets/nuevo', label: 'Nuevo Ticket',        icon: 'ph-plus-circle',     roles: ['admin','analista','viewer'] },
    { path: '/sla',         label: 'Monitoreo SLA',         icon: 'ph-clock',           roles: ['admin','analista'] },
    { path: '/evolution',   label: 'Evolución Mensual',     icon: 'ph-trend-up',        roles: ['admin','analista'] },
    { path: '/usuarios',    label: 'Usuarios',              icon: 'ph-users',           roles: ['admin'] },
  ];

  constructor(public auth: AuthService) {}

  get modulosVisibles() {
    const rol = this.auth.currentUser()?.rol || 'viewer';
    return this.modules.filter(m => m.roles.includes(rol));
  }

  logout() { this.auth.logout(); }
}