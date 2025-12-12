import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';


export interface EstablecimientoModel {
  _id?: string;

  // ✅ necesarios para tu HTML/TS
  identificador?: string;
  nombre?: string;
  direccion?: string;
  capacidad?: number;

  // opcionales
  ciudad?: string;

  // permite campos extra del backend sin romper TS
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class Establecimiento {
  private apiUrl = 'https://backend-registroformulario.onrender.com/api-backend-prueba/establecimiento';
  private http = inject(HttpClient);

  listarEstablecimientos(): Observable<EstablecimientoModel[]> {
    const candidates = [
      `${this.apiUrl}/obtener`,
      `${this.apiUrl}/listar`,
      `${this.apiUrl}`
    ];

    const tryIndex = (i: number): Observable<EstablecimientoModel[]> => {
      if (i >= candidates.length) {
        return throwError(() => new Error('No se encontró una ruta válida para listar establecimientos'));
      }
      return this.http.get<EstablecimientoModel[]>(candidates[i]).pipe(
        catchError((err: any) => {
          if (err?.status === 404) return tryIndex(i + 1);
          return throwError(() => err);
        })
      );
    };

    return tryIndex(0);
  }

  obtenerEstablecimientoPorId(id: string): Observable<EstablecimientoModel> {
    const candidates = [
      `${this.apiUrl}/${id}`,
      `${this.apiUrl}/obtener/${id}`,
      `${this.apiUrl}/buscar/${id}`,
      `${this.apiUrl}/obtener?id=${id}`,
      `${this.apiUrl}?id=${id}`
    ];

    const tryIndex = (i: number): Observable<EstablecimientoModel> => {
      if (i >= candidates.length) {
        return throwError(() => new Error('No se encontró una ruta válida para obtener establecimiento por id'));
      }
      return this.http.get<EstablecimientoModel>(candidates[i]).pipe(
        catchError((err: any) => {
          if (err?.status === 404) return tryIndex(i + 1);
          return throwError(() => err);
        })
      );
    };

    return tryIndex(0);
  }

  crearEstablecimiento(data: Partial<EstablecimientoModel>): Observable<any> {
    return this.http.post(`${this.apiUrl}/crear`, data);
  }

  actualizarEstablecimiento(id: string, data: Partial<EstablecimientoModel>): Observable<any> {
    const candidates: Array<() => Observable<any>> = [
      () => this.http.put(`${this.apiUrl}/editar/${id}`, data),
      () => this.http.put(`${this.apiUrl}/${id}`, data),
      () => this.http.patch(`${this.apiUrl}/${id}`, data),
      () => this.http.patch(`${this.apiUrl}/editar/${id}`, data),
      () => this.http.put(`${this.apiUrl}/actualizar/${id}`, data),
      () => this.http.post(`${this.apiUrl}/editar`, { ...data, id }),
      () => this.http.post(`${this.apiUrl}/actualizar`, { ...data, id }),
      () => this.http.post(`${this.apiUrl}/update`, { ...data, id }),
      () => this.http.post(`${this.apiUrl}`, { ...data, id })
    ];

    const tryIndex = (i: number): Observable<any> => {
      if (i >= candidates.length) {
        return throwError(() => new Error('No se encontró una ruta válida para actualizar establecimiento'));
      }
      return candidates[i]().pipe(
        catchError((err: any) => {
          if (err?.status === 404 || err?.status === 405) return tryIndex(i + 1);
          return throwError(() => err);
        })
      );
    };

    return tryIndex(0);
  }

  eliminarEstablecimiento(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
