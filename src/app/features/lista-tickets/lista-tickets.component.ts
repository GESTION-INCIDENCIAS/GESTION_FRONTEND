import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TicketsService } from '../../core/services/tickets.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-lista-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lista-tickets.component.html',
  styleUrl: './lista-tickets.component.scss',
})
export class ListaTicketsComponent implements OnInit {
  auth = inject(AuthService);
  private svc = inject(TicketsService);
  private cdr = inject(ChangeDetectorRef);   
  tickets: any[] = [];
  total = 0;
  page = 1;
  limit = 10;
  search = '';
  estado = '';
  estados = ['Abierto', 'En Proceso', 'Resuelto', 'Cerrado', 'Cancelado'];

  private timer?: any;

  get totalPaginas() {
    return Math.ceil(this.total / this.limit) || 1;
  }

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.svc.listar({
      page: this.page,
      limit: this.limit,
      estado: this.estado || undefined,
      search: this.search || undefined,
    }).subscribe({
      next: (r) => {
        this.tickets = [...r.data];  
        this.total = r.total;
        this.cdr.detectChanges();     
      },
      error: (e) => console.error('listar:', e),
    });
  }

  onSearch() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.page = 1;
      this.cargar();
    }, 300);
  }

  cambiarPagina(d: number) {
    this.page += d;
    this.cargar();
  }
}