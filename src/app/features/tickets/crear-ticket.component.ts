import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder, FormGroup, ReactiveFormsModule, Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TicketsService, Catalogos } from '../../core/services/tickets.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-crear-ticket',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-wrap">
      <h2>Nuevo ticket de soporte</h2>
      <p class="hint">El SLA se calcula automáticamente según la prioridad.</p>

      <form [formGroup]="form" (ngSubmit)="enviar()">
        <label>
          Título *
          <input formControlName="titulo" placeholder="Ej. VPN no conecta desde casa" />
          <small *ngIf="form.get('titulo')?.invalid && form.get('titulo')?.touched">
            Mínimo 5 caracteres
          </small>
        </label>

        <div class="row">
          <label>
            Aplicativo *
            <select formControlName="aplicativo_id">
              <option [ngValue]="null">— Selecciona —</option>
              <option *ngFor="let a of cat?.aplicativos" [ngValue]="a.id">{{ a.nombre }}</option>
            </select>
          </label>

          <label>
            Categoría *
            <select formControlName="categoria_id">
              <option [ngValue]="null">— Selecciona —</option>
              <option *ngFor="let c of cat?.categorias" [ngValue]="c.id">{{ c.nombre }}</option>
            </select>
          </label>
        </div>

        <div class="row">
          <label>
            Sede *
            <select formControlName="sede_id">
              <option [ngValue]="null">— Selecciona —</option>
              <option *ngFor="let s of cat?.sedes" [ngValue]="s.id">{{ s.nombre }}</option>
            </select>
          </label>

          <label>
            Prioridad *
            <select formControlName="prioridad">
              <option value="Baja">Baja (SLA 24h)</option>
              <option value="Media">Media (SLA 8h)</option>
              <option value="Alta">Alta (SLA 4h)</option>
              <option value="Crítica">Crítica (SLA 1h)</option>
            </select>
          </label>
        </div>

        <!-- Solo admin/analista puede elegir solicitante -->
        <label *ngIf="auth.puedeAtenderTickets()">
          Solicitante (usuario final)
          <select formControlName="solicitante_id">
            <option [ngValue]="null">— Yo mismo —</option>
            <option *ngFor="let u of usuarios" [ngValue]="u.id">
              {{ u.nombre }} ({{ u.email }})
            </option>
          </select>
        </label>

        <label>
          Descripción *
          <textarea formControlName="descripcion" rows="5"
            placeholder="Describe el problema con el mayor detalle posible..."></textarea>
          <small *ngIf="form.get('descripcion')?.invalid && form.get('descripcion')?.touched">
            Mínimo 10 caracteres
          </small>
        </label>

        <div class="actions">
          <button type="button" class="secondary" (click)="cancelar()">Cancelar</button>
          <button type="submit" [disabled]="form.invalid || enviando">
            {{ enviando ? 'Enviando...' : 'Crear ticket' }}
          </button>
        </div>

        <p class="ok" *ngIf="mensaje">✅ {{ mensaje }}</p>
        <p class="err" *ngIf="error">❌ {{ error }}</p>
      </form>
    </div>
  `,
  styles: [`
    .form-wrap { max-width: 720px; margin: 2rem auto; padding: 1.5rem;
                 background: #fff; border-radius: 12px; box-shadow: 0 1px 4px rgba(0,0,0,.08); }
    h2 { margin-top: 0; }
    .hint { color: #64748b; font-size: .9rem; margin-bottom: 1.2rem; }
    label { display: block; margin-bottom: 1rem; font-weight: 500; color: #334155; }
    input, select, textarea { width: 100%; padding: .6rem .8rem; margin-top: .3rem;
      border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: .95rem; }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    small { color: #dc2626; font-size: .8rem; }
    .actions { display: flex; gap: .75rem; justify-content: flex-end; margin-top: 1rem; }
    button { padding: .6rem 1.2rem; border-radius: 8px; border: none; cursor: pointer;
             font-weight: 600; }
    button[type=submit] { background: #2563eb; color: #fff; }
    button[type=submit]:disabled { opacity: .5; cursor: not-allowed; }
    button.secondary { background: #e2e8f0; color: #334155; }
    .ok { color: #15803d; background: #dcfce7; padding: .6rem; border-radius: 6px; }
    .err { color: #b91c1c; background: #fee2e2; padding: .6rem; border-radius: 6px; }
  `],
})
export class CrearTicketComponent implements OnInit {
  auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private svc = inject(TicketsService);
  private router = inject(Router);

  cat?: Catalogos;
  usuarios: any[] = [];
  enviando = false;
  mensaje = '';
  error = '';

  form: FormGroup = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(5)]],
    aplicativo_id: [null as number | null, Validators.required],
    categoria_id: [null as number | null, Validators.required],
    sede_id: [null as number | null, Validators.required],
    prioridad: ['Media', Validators.required],
    solicitante_id: [null as number | null],
    descripcion: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit() {
    this.svc.catalogos().subscribe({
      next: (c) => (this.cat = c),
      error: () => (this.error = 'No se pudieron cargar los catálogos'),
    });

    // Solo admin/analista carga la lista de usuarios
    if (this.auth.puedeAtenderTickets()) {
      fetch('http://localhost:3000/api/usuarios', {
        headers: { Authorization: `Bearer ${this.auth.getToken()}` },
      })
        .then(r => r.json())
        .then(r => (this.usuarios = r.data ?? []))
        .catch(() => {});
    }
  }

  enviar() {
    if (this.form.invalid) return;
    this.enviando = true;
    this.error = '';
    this.mensaje = '';

    this.svc.crear(this.form.value as any).subscribe({
      next: (r) => {
        this.enviando = false;
        this.mensaje = r.mensaje;
        this.form.reset({ prioridad: 'Media' });
      },
      error: (e) => {
        this.enviando = false;
        this.error = e.error?.error ?? 'Error al crear ticket';
      },
    });
  }

  cancelar() {
    this.router.navigateByUrl('/tickets');
  }
}