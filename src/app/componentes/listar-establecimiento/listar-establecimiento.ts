import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Establecimiento, EstablecimientoModel } from '../../servicios/establecimiento';

@Component({
  selector: 'app-listar-establecimiento',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './listar-establecimiento.html',
  styleUrls: ['./listar-establecimiento.css']
})
export class ListarEstablecimiento implements OnInit {
  private establecimientoService = inject(Establecimiento);
  private location = inject(Location);
  private router = inject(Router);

  establecimientos: EstablecimientoModel[] = [];
  loading = false;
  mensaje = '';
  rawError: any = null;

  searchForm = new FormGroup({
    identificador: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  foundEstablishment: EstablecimientoModel | null = null;

  editingId: string | null = null;
  editForm = new FormGroup({
    identificador: new FormControl<string>('', { nonNullable: true }),
    nombre: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    direccion: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    capacidad: new FormControl<number | null>(null, { validators: [Validators.required] }) // 👈 puede ser null
  });

  ngOnInit(): void {
    this.cargarEstablecimientos();
  }

  cargarEstablecimientos(): void {
    this.loading = true;
    this.mensaje = '';
    this.rawError = null;

    this.establecimientoService.listarEstablecimientos().subscribe({
      next: (lista) => {
        this.establecimientos = lista ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al listar establecimientos', err);
        this.rawError = err;
        const status = err?.status ?? 'desconocido';
        const serverMsg =
          err?.error?.message ?? (typeof err?.error === 'string' ? err.error : null);

        this.mensaje = `❌ Error al cargar establecimientos (status: ${status})${
          serverMsg ? ': ' + serverMsg : ''
        }`;
        this.loading = false;
      }
    });
  }

  recargar(): void {
    this.cargarEstablecimientos();
  }

  buscarPorIdentificador(): void {
    const ident = this.searchForm.controls.identificador.value.trim();

    if (!ident) {
      this.mensaje = '⚠️ Ingresa un identificador válido.';
      return;
    }

    this.loading = true;
    this.mensaje = '';
    this.rawError = null;
    this.foundEstablishment = null;

    this.establecimientoService.obtenerEstablecimientoPorId(ident).subscribe({
      next: (res) => {
        this.foundEstablishment = res ?? null;
        this.loading = false;

        if (!this.foundEstablishment) {
          this.mensaje = '⚠️ No se encontró un establecimiento con ese identificador.';
        }
      },
      error: (err) => {
        console.error('Error buscar establecimiento', err);
        this.rawError = err;
        const status = err?.status ?? 'desconocido';
        const serverMsg =
          err?.error?.message ?? (typeof err?.error === 'string' ? err.error : null);

        this.mensaje = `❌ Error al buscar establecimiento (status: ${status})${
          serverMsg ? ': ' + serverMsg : ''
        }`;
        this.loading = false;
      }
    });
  }

  limpiarBusqueda(): void {
    this.searchForm.reset({ identificador: '' });
    this.foundEstablishment = null;
    this.rawError = null;
    this.mensaje = '';
    this.cargarEstablecimientos();
  }

  irDetalle(id: string | undefined): void {
    if (!id) {
      this.mensaje = '⚠️ No se encontró el ID del establecimiento.';
      return;
    }
    this.router.navigate(['/establecimiento-listar-bicicleta', id]);
  }

  startEdit(est: EstablecimientoModel): void {
    const id = est?._id ?? null;

    if (!id) {
      this.mensaje = '⚠️ No se pudo determinar el id del establecimiento para editar.';
      return;
    }

    this.editingId = id;

    this.editForm.patchValue({
      identificador: (est as any)?.identificador ?? '',
      nombre: est?.nombre ?? '',
      direccion: est?.direccion ?? '',
      capacidad: (est as any)?.capacidad ?? null
    });

    this.mensaje = '';
    this.rawError = null;
  }

  cancelarEdicion(): void {
    this.editingId = null;
    this.editForm.reset({
      identificador: '',
      nombre: '',
      direccion: '',
      capacidad: null
    });
    this.mensaje = '';
  }

  guardarEdicion(): void {
    if (!this.editingId) {
      this.mensaje = '⚠️ No hay un establecimiento seleccionado para editar.';
      return;
    }
    if (this.editForm.invalid) {
      this.mensaje = '⚠️ Completa los campos requeridos antes de guardar.';
      return;
    }

    // ✅ CLAVE: si capacidad es null, NO se envía (evita el error number|null -> number|undefined)
    const cap = this.editForm.controls.capacidad.value;

    const payload: Partial<EstablecimientoModel> & { [key: string]: any } = {
      identificador: this.editForm.controls.identificador.value,
      nombre: this.editForm.controls.nombre.value,
      direccion: this.editForm.controls.direccion.value,
      ...(cap !== null ? { capacidad: cap } : {}) // 👈 aquí se arregla todo
    };

    this.loading = true;
    this.rawError = null;
    this.mensaje = '';

    this.establecimientoService.actualizarEstablecimiento(this.editingId, payload).subscribe({
      next: () => {
        this.mensaje = '✅ Establecimiento actualizado correctamente.';
        this.loading = false;

        this.establecimientos = this.establecimientos.map((e) =>
          e._id === this.editingId ? ({ ...e, ...payload } as EstablecimientoModel) : e
        );

        if (this.foundEstablishment?._id === this.editingId) {
          this.foundEstablishment = { ...this.foundEstablishment, ...payload };
        }

        this.cancelarEdicion();
      },
      error: (err) => {
        console.error('Error actualizando establecimiento', err);
        this.rawError = err;
        const status = err?.status ?? 'desconocido';
        const serverMsg =
          err?.error?.message ?? (typeof err?.error === 'string' ? err.error : null);

        this.mensaje = `❌ Error al actualizar establecimiento (status: ${status})${
          serverMsg ? ': ' + serverMsg : ''
        }`;
        this.loading = false;
      }
    });
  }

  goBack(): void {
    try {
      this.location.back();
    } catch (e) {
      console.warn('goBack failed', e);
    }
  }
}
