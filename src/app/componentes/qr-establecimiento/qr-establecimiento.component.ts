import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Establecimiento, EstablecimientoModel } from '../../servicios/establecimiento';

@Component({
  selector: 'app-qr-establecimiento',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qr-establecimiento.component.html',
  styleUrls: ['./qr-establecimiento.component.css']
})
export class QrEstablecimientoComponent {

  private establecimientoService = inject(Establecimiento);

  establecimientos: EstablecimientoModel[] = [];
  loading = false;
  error = '';

  // seleccionado
  selectedEst: EstablecimientoModel | null = null;

  // input numerico (solo números)
  numero = '';

  // url final (para QR)
  qrValue = '';

  ngOnInit(): void {
    this.cargarEstablecimientos();
  }

  cargarEstablecimientos() {
    this.loading = true;
    this.error = '';
    this.establecimientoService.listarEstablecimientos().subscribe({
      next: (list) => {
        this.establecimientos = list || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Error cargando establecimientos';
        this.loading = false;
      }
    });
  }

  // cuando el usuario elige establecimiento
  onSelectEst(id: string) {
    this.selectedEst = this.establecimientos.find(e => (e._id ?? '') === id) || null;
    this.numero = '';
    this.qrValue = '';
  }

  // inicial del identificador (si existe) o del nombre
  get inicial(): string {
    const base =
      (this.selectedEst as any)?.identificador
      ?? this.selectedEst?.nombre
      ?? '';
    return ('' + base).trim().charAt(0).toUpperCase();
  }

  onNumeroChange(v: string) {
    this.numero = (v ?? '').toString().replace(/\D/g, '');
    this.qrValue = '';
  }

  encodeURIComponent(value: string) {
    return encodeURIComponent(value);
  }

  generarQR() {
    if (!this.selectedEst?._id) {
      this.error = 'Selecciona un establecimiento';
      return;
    }
    if (!this.numero) {
      this.error = 'Ingresa un número';
      return;
    }

    this.error = '';
    const estacionamiento = `${this.inicial}${this.numero}`;

    const url = new URL(`${window.location.origin}/bicicleta-estudiante-crear`);
    url.searchParams.set('estacionamiento', estacionamiento);

    // Aquí mandamos el identificador que pide tu flujo: usa _id (más seguro)
    url.searchParams.set('identificador', this.selectedEst._id);

    this.qrValue = url.toString();
  }

  copiarUrl() {
    if (!this.qrValue) return;
    navigator.clipboard.writeText(this.qrValue);
  }
}
