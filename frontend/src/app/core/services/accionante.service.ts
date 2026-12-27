import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Accionante, AccionanteRequest } from '../models/accionante.model';
import { LegalCase } from '../models/case.model';

@Injectable({ providedIn: 'root' })
export class AccionanteService {
  private readonly apiUrl = `${environment.apiUrl}/accionantes`;

  constructor(private readonly http: HttpClient) {}

  listAccionantes(): Observable<Accionante[]> {
    return this.http.get<Accionante[]>(this.apiUrl, { headers: resourceHeaders('menu.accionantes') });
  }

  getAccionante(accionanteId: number): Observable<Accionante> {
    return this.http.get<Accionante>(`${this.apiUrl}/${accionanteId}`, { headers: resourceHeaders('menu.accionantes') });
  }

  createAccionante(request: AccionanteRequest): Observable<Accionante> {
    return this.http.post<Accionante>(this.apiUrl, request, { headers: resourceHeaders('accionantes.create') });
  }

  updateAccionante(accionanteId: number, request: AccionanteRequest): Observable<Accionante> {
    return this.http.put<Accionante>(`${this.apiUrl}/${accionanteId}`, request, {
      headers: resourceHeaders('accionantes.update')
    });
  }

  deleteAccionante(accionanteId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${accionanteId}`, { headers: resourceHeaders('accionantes.delete') });
  }

  getCases(accionanteId: number): Observable<LegalCase[]> {
    return this.http.get<LegalCase[]>(`${this.apiUrl}/${accionanteId}/cases`, { headers: resourceHeaders('menu.accionantes') });
  }
}
