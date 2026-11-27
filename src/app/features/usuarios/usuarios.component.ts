import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuariosService, Usuario } from '../../core/services/usuarios.service';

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
  form: any = { id: null, nombre: '', email: '', password: '', rol: 'analista', activo: 1 };

  ngOnInit() { this.cargar(); }

  cargar() {
    this.cargando.set(true);
    this.svc.listar({
      page: this.page(), limit: this.limit,
      search: this.search, rol: this.rolFiltro
    }).subscribe({
      next: (r) => { this.usuarios.set(r.data); this.total.set(r.total); },
      error: (e) => console.error(e),
      complete: () => this.cargando.set(false),
    });
  }

  buscar() { this.page.set(1); this.cargar(); }

  abrirCrear() {
    this.editando = false;
    this.form = { id: null, nombre: '', email: '', password: '', rol: 'analista', activo: 1 };
    this.mostrarForm = true;
  }

  abrirEditar(u: Usuario) {
    this.editando = true;
    this.form = { ...u, password: '' };
    this.mostrarForm = true;
  }

  guardar() {
    if (this.editando) {
      const body: any = {
        nombre: this.form.nombre, email: this.form.email,
        rol: this.form.rol, activo: this.form.activo,
      };
      if (this.form.password) body.password = this.form.password;
      this.svc.actualizar(this.form.id, body).subscribe(() => this.cerrar());
    } else {
      this.svc.crear(this.form).subscribe(() => this.cerrar());
    }
  }

  eliminar(u: Usuario) {
    if (!confirm(`¿Desactivar a ${u.nombre}?`)) return;
    this.svc.eliminar(u.id!).subscribe(() => this.cargar());
  }

  activar(u: Usuario) {
    this.svc.actualizar(u.id!, { activo: 1 }).subscribe(() => this.cargar());
  }

  cerrar() {
    this.mostrarForm = false;
    this.cargar();
  }

  cambiarPagina(n: number) {
    if (n < 1 || n > Math.ceil(this.total() / this.limit)) return;
    this.page.set(n);
    this.cargar();
  }
}