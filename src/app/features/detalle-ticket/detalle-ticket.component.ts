import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TicketsService } from '../../core/services/tickets.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-detalle-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './detalle-ticket.component.html',
  styleUrl: './detalle-ticket.component.scss',
})
export class DetalleTicketComponent implements OnInit {
  auth = inject(AuthService);
  private svc = inject(TicketsService);
  private route = inject(ActivatedRoute);

  ticket: any;
  historial: any[] = [];
  analistas: any[] = [];
  estados = ['Abierto', 'En Proceso', 'Resuelto', 'Cerrado', 'Cancelado'];

  nuevoEstado = '';
  nuevoAnalista: number | null = null;
  guardando = false;
  okMsg = '';

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.cargar(id);

    if (this.auth.puedeAtenderTickets()) {
      this.svc.catalogos().subscribe({
        next: (c) => (this.analistas = c.analistas),
      });
    }
  }

  cargar(id: number) {
    this.svc.detalle(id).subscribe({
      next: (r) => {
        this.ticket = r.ticket;
        this.historial = r.historial;
        this.nuevoEstado = r.ticket.estado;
        this.nuevoAnalista = r.ticket.analista_id;
      },
    });
  }

  guardarCambios() {
    this.guardando = true;
    this.okMsg = '';

    const body: any = {};
    if (this.nuevoEstado && this.nuevoEstado !== this.ticket.estado) {
      body.estado = this.nuevoEstado;
    }
    if (this.nuevoAnalista !== this.ticket.analista_id) {
      body.analista_id = this.nuevoAnalista;
    }
    if (!Object.keys(body).length) {
      this.guardando = false;
      return;
    }

    this.svc.actualizar(this.ticket.id, body).subscribe({
      next: () => {
        this.guardando = false;
        this.okMsg = 'Cambios guardados';
        this.cargar(this.ticket.id);
      },
      error: () => {
        this.guardando = false;
      },
    });
  }
}