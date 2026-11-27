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
    { path: '/dashboard',  label: 'Indicadores Generales', icon: 'ph-chart-pie-slice', roles: ['admin','analista','viewer'] },
    { path: '/sla',        label: 'Monitoreo SLA y Tiempos', icon: 'ph-clock',       roles: ['admin','analista','viewer'] },
    { path: '/evolution',  label: 'Evolución Mensual',       icon: 'ph-trend-up',   roles: ['admin','analista','viewer'] },
    { path: '/usuarios',   label: 'Usuarios',                icon: 'ph-users',      roles: ['admin'] },   // ⬅️ NUEVO
  ];

  constructor(public auth: AuthService) {}

  // Filtra módulos según el rol del usuario logueado
  get modulosVisibles() {
    const rol = this.auth.currentUser()?.rol || 'viewer';
    return this.modules.filter(m => m.roles.includes(rol));
  }

  logout() { this.auth.logout(); }
}