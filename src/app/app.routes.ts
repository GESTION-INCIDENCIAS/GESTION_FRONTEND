import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        data: { title: 'Indicadores Generales y Análisis' },
      },
      {
        path: 'tickets',
        loadComponent: () =>
          import('./features/lista-tickets/lista-tickets.component')
            .then(m => m.ListaTicketsComponent),
        data: { title: 'Bandeja de Tickets' },
      },
      {
        path: 'tickets/nuevo',
        loadComponent: () =>
          import('./features/tickets/crear-ticket.component')
            .then(m => m.CrearTicketComponent),
        data: { title: 'Nuevo Ticket' },
      },
      {
        path: 'tickets/:id',
        loadComponent: () =>
          import('./features/detalle-ticket/detalle-ticket.component')
            .then(m => m.DetalleTicketComponent),
        data: { title: 'Detalle de Ticket' },
      },
      {
        path: 'sla',
        loadComponent: () =>
          import('./features/sla/sla.component').then(m => m.SlaComponent),
        data: { title: 'Monitoreo SLA y Tiempos de Atención' },
      },
      {
        path: 'evolution',
        loadComponent: () =>
          import('./features/evolution/evolution.component').then(m => m.EvolutionComponent),
        data: { title: 'Evolución Mensual' },
      },
      {
        path: 'usuarios',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/usuarios/usuarios.component').then(m => m.UsuariosComponent),
        data: { title: 'Gestión de Usuarios' },
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];