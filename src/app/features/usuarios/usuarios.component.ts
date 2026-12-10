import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuariosService, Usuario } from '../../core/services/usuarios.service';

type Rol = 'admin' | 'analista' | 'viewer';

interface UsuarioForm {
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
  activo: number;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss',
})
export class UsuariosComponent implements OnInit {
  private svc = inject(UsuariosService);

  usuarios = signal<Usuario[]>([]);
  total = signal(0);
  page = signal(1);
  limit = 10;
  search = '';
  rolFiltro = '';
  cargando = signal(false);

  // form
  mostrarForm = false;
  editando = false;
  editandoId: number | null = null;
  form: UsuarioForm = this.formVacio();

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.svc
      .listar({
        page: this.page(),
        limit: this.limit,
        search: this.search,
        rol: this.rolFiltro,
      })
      .subscribe({
        next: (r) => {
          this.usuarios.set(r.data);
          this.total.set(r.total);
        },
        error: (e) => console.error('Error al cargar usuarios:', e),
        complete: () => this.cargando.set(false),
      });
  }

  buscar(): void {
    this.page.set(1);
    this.cargar();
  }

  abrirCrear(): void {
    this.editando = false;
    this.editandoId = null;
    this.form = this.formVacio();
    this.mostrarForm = true;
  }

  abrirEditar(u: Usuario): void {
    this.editando = true;
    this.editandoId = u.id ?? null;
    this.form = {
      nombre: u.nombre,
      email: u.email,
      password: '',
      rol: u.rol,
      activo: u.activo ? 1 : 0,
    };
    this.mostrarForm = true;
  }

  guardar(): void {
    if (this.editando && this.editandoId !== null) {
      const body: Partial<Usuario> & { password?: string } = {
        nombre: this.form.nombre,
        email: this.form.email,
        rol: this.form.rol,
        activo: this.form.activo,
      };
      if (this.form.password) {
        body.password = this.form.password;
      }
      this.svc.actualizar(this.editandoId, body).subscribe({
        next: () => this.cerrar(),
        error: (e) => console.error('Error al actualizar:', e),
      });
    } else {
      const payload: Usuario & { password: string } = {
        id: 0,
        nombre: this.form.nombre,
        email: this.form.email,
        password: this.form.password,
        rol: this.form.rol,
        activo: this.form.activo,
      } as Usuario & { password: string };

      this.svc.crear(payload).subscribe({
        next: () => this.cerrar(),
        error: (e) => console.error('Error al crear:', e),
      });
    }
  }

  eliminar(u: Usuario): void {
    if (u.id == null) return;
    if (!confirm(`Desactivar a ${u.nombre}?`)) return;
    this.svc.eliminar(u.id).subscribe({
      next: () => this.cargar(),
      error: (e) => console.error('Error al desactivar:', e),
    });
  }

  activar(u: Usuario): void {
    if (u.id == null) return;
    this.svc.actualizar(u.id, { activo: 1 }).subscribe({
      next: () => this.cargar(),
      error: (e) => console.error('Error al activar:', e),
    });
  }

  cerrar(): void {
    this.mostrarForm = false;
    this.editandoId = null;
    this.cargar();
  }

  cambiarPagina(n: number): void {
    const maxPage = Math.max(1, Math.ceil(this.total() / this.limit));
    if (n < 1 || n > maxPage) return;
    this.page.set(n);
    this.cargar();
  }

  cerrarModalDesdeOverlay(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.mostrarForm = false;
    }
  }

  private formVacio(): UsuarioForm {
    return {
      nombre: '',
      email: '',
      password: '',
      rol: 'analista',
      activo: 1,
    };
  }
}