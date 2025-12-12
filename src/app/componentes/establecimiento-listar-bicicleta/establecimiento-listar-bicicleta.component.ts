import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

import { QrEstablecimientoComponent } from '../qr-establecimiento/qr-establecimiento.component';

@Component({
  selector: 'app-establecimiento-listar-bicicleta',
  standalone: true,
  imports: [CommonModule, FormsModule, QrEstablecimientoComponent],
  templateUrl: './establecimiento-listar-bicicleta.component.html',
  styleUrls: ['./establecimiento-listar-bicicleta.component.css']
})
export class EstablecimientoListarBicicletaComponent implements OnInit {

  private http = inject(HttpClient);
  private location = inject(Location);
  private route = inject(ActivatedRoute);

  establecimientoId = '';
  selectedDate = '';
  desde = '';
  hasta = '';

  bicicletas: any[] = [];
  establecimiento: any = null;

  loading = false;
  error = '';
  showBicicletas = true;

  today: string = new Date().toISOString().split('T')[0];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'No se recibió el ID del establecimiento en la URL.';
      return;
    }
    this.establecimientoId = id;
    this.loadEstablecimientoInfo();
  }

  loadEstablecimientoInfo(): void {
    this.error = '';
    this.http
      .get(`https://backend-registroformulario.onrender.com/api-backend-prueba/establecimiento/${this.establecimientoId}`)
      .subscribe({
        next: (data: any) => {
          this.establecimiento = data;
        },
        error: (err) => {
          this.error = 'Error al cargar información del establecimiento';
          console.error(err);
        }
      });
  }

  cargarBicicletas(): void {
    if (!this.selectedDate) {
      this.error = 'Por favor selecciona una fecha';
      return;
    }

    this.loading = true;
    this.error = '';
    this.bicicletas = [];

    const apiUrl =
      `https://backend-registroformulario.onrender.com/api-backend-prueba/bicicleta/establecimiento/${this.establecimientoId}/fecha/${this.selectedDate}`;

    this.http.get(apiUrl).subscribe({
      next: (data: any) => {
        this.bicicletas = Array.isArray(data) ? data : (data?.data || []);
        this.loading = false;
        if (this.bicicletas.length === 0) this.error = 'No hay bicicletas para la fecha seleccionada';
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Error al cargar las bicicletas. Intenta nuevamente.';
        console.error(err);
      }
    });
  }

  setToday(): void {
    this.selectedDate = this.today;
    this.cargarBicicletas();
  }

  setYesterday(): void {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    this.selectedDate = d.toISOString().split('T')[0];
    this.cargarBicicletas();
  }

  cargarBicicletasRango(): void {
    if (!this.desde || !this.hasta) {
      this.error = 'Debes seleccionar "desde" y "hasta".';
      return;
    }

    this.loading = true;
    this.error = '';
    this.bicicletas = [];

    const url1 =
      `https://backend-registroformulario.onrender.com/api-backend-prueba/bicicleta/establecimiento/${this.establecimientoId}/rango?desde=${this.desde}&hasta=${this.hasta}`;

    this.http.get(url1).subscribe({
      next: (data: any) => {
        this.bicicletas = Array.isArray(data) ? data : (data?.data || []);
        this.loading = false;
        if (this.bicicletas.length === 0) this.error = 'No hay bicicletas para el rango seleccionado';
      },
      error: (err1) => {
        const url2 =
          `https://backend-registroformulario.onrender.com/api-backend-prueba/bicicleta/establecimiento/${this.establecimientoId}/desde/${this.desde}/hasta/${this.hasta}`;

        this.http.get(url2).subscribe({
          next: (data: any) => {
            this.bicicletas = Array.isArray(data) ? data : (data?.data || []);
            this.loading = false;
            if (this.bicicletas.length === 0) this.error = 'No hay bicicletas para el rango seleccionado';
          },
          error: (err2) => {
            this.loading = false;
            this.error = 'Tu backend no tiene endpoint de rango (o la ruta es distinta).';
            console.error('Error rango intento 1:', err1);
            console.error('Error rango intento 2:', err2);
          }
        });
      }
    });
  }

  toggleBicicletas(): void {
    this.showBicicletas = !this.showBicicletas;
  }

  goBack(): void {
    try { this.location.back(); } catch (e) { console.warn('goBack failed', e); }
  }
}
