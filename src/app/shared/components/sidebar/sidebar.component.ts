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
    { path: '/dashboard', label: 'Indicadores Generales', icon: 'ph-chart-pie-slice' },
    { path: '/sla', label: 'Monitoreo SLA y Tiempos', icon: 'ph-clock' },
    { path: '/evolution', label: 'Evolución Mensual', icon: 'ph-trend-up' },
  ];

  constructor(public auth: AuthService) {}

  logout() { this.auth.logout(); }
}