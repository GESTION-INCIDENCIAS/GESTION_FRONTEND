import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { TicketsService } from '../../core/services/tickets.service';
import { AuthService } from '../../core/services/auth.service';

interface Analista {
  id: number;
  nombre: string;
  nivel: number;
}

interface Ticket {
  id: number;
  codigo: string;
  titulo: string;
  estado: string;
  aplicativo: string;
  categoria: string;
  sede: string;
  prioridad: string;
  sla_horas: number;
  creador: string;
  solicitante: string;
  analista_id: number | null;
  analista_nombre: string | null;
  fecha_apertura: string;
  fecha_cierre: string | null;
}

interface HistorialItem {
  accion: string;
  usuario: string;
  created_at: string;
  comentario?: string;
}

interface DetalleResponse {
  ticket: Ticket;
  historial: HistorialItem[];
}

interface CatalogosResponse {
  analistas: Analista[];
}

interface ActualizarTicketBody {
  estado?: string;
  analista_id?: number;
}

@Component({
  selector: 'app-detalle-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './detalle-ticket.component.html',
  styleUrl: './detalle-ticket.component.scss',
})
export class DetalleTicketComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  private svc = inject(TicketsService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  ticket: Ticket | null = null;
  historial: HistorialItem[] = [];
  analistas: Analista[] = [];
  estados = ['Abierto', 'En Proceso', 'Resuelto', 'Cerrado', 'Cancelado'];

  nuevoEstado = '';
  nuevoAnalista: number | null = null;
  guardando = false;
  okMsg = '';
  errorMsg = '';

  private subs = new Subscription();

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : NaN;

    if (Number.isNaN(id)) {
      this.errorMsg = 'Ticket no válido';
      return;
    }

    this.cargar(id);

    if (this.auth.puedeAtenderTickets()) {
      const sub = this.svc.catalogos().subscribe({
        next: (c: CatalogosResponse) => {
          this.analistas = c.analistas ?? [];
        },
        error: () => {
          this.analistas = [];
        },
      });
      this.subs.add(sub);
    }
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  cargar(id: number): void {
    this.errorMsg = '';
    const sub = this.svc.detalle(id).subscribe({
      next: (r: DetalleResponse) => {
        this.ticket = r.ticket;
        this.historial = r.historial ?? [];
        this.nuevoEstado = r.ticket.estado;
        this.nuevoAnalista = r.ticket.analista_id;
        this.cdr.detectChanges();
      },
      error: (err: unknown) => {
        console.error('Error al cargar detalle:', err);
        this.errorMsg = 'No se pudo cargar el ticket';
      },
    });
    this.subs.add(sub);
  }

  guardarCambios(): void {
    if (!this.ticket) return;

    this.guardando = true;
    this.okMsg = '';
    this.errorMsg = '';

    const body: ActualizarTicketBody = {};

    if (this.nuevoEstado && this.nuevoEstado !== this.ticket.estado) {
      body.estado = this.nuevoEstado;
    }

    if (
      this.nuevoAnalista !== null &&
      this.nuevoAnalista !== this.ticket.analista_id
    ) {
      body.analista_id = this.nuevoAnalista;
    }

    if (Object.keys(body).length === 0) {
      this.guardando = false;
      this.okMsg = 'No hay cambios que guardar';
      return;
    }

    const sub = this.svc.actualizar(this.ticket.id, body).subscribe({
      next: () => {
        this.guardando = false;
        this.okMsg = 'Cambios guardados';
        this.cargar(this.ticket!.id);
      },
      error: (err: unknown) => {
        console.error('Error al guardar cambios:', err);
        this.guardando = false;
        this.errorMsg = 'No se pudieron guardar los cambios';
      },
    });
    this.subs.add(sub);
  }

  estadoClass(estado: string): string {
    return 'badge--' + estado.replace(/\s+/g, '').toLowerCase();
  }

  prioridadClass(prioridad: string): string {
    return 'badge--' + prioridad.toLowerCase();
  }
}