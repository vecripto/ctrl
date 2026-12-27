import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { Accionante } from '../models/accionante.model';
import { LegalCase, LegalCaseRequest } from '../models/case.model';
import { EditLogEntry } from '../models/edit-log.model';

@Injectable({ providedIn: 'root' })
export class CaseService {
  private readonly apiUrl = `${environment.apiUrl}/legal-cases`;

  constructor(private readonly http: HttpClient) {}

  listCases(): Observable<LegalCase[]> {
    return this.http.get<LegalCase[]>(this.apiUrl, { headers: resourceHeaders('menu.cases') });
  }

  createCase(): Observable<LegalCase> {
    return this.http.post<LegalCase>(this.apiUrl, null, { headers: resourceHeaders('cases.create') });
  }

  updateCase(caseId: number, request: LegalCaseRequest): Observable<LegalCase> {
    return this.http.put<LegalCase>(`${this.apiUrl}/${caseId}`, request, { headers: resourceHeaders('cases.update') });
  }

  deleteCase(caseId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${caseId}`, { headers: resourceHeaders('cases.delete') });
  }

  getAccionantes(caseId: number): Observable<Accionante[]> {
    return this.http.get<Accionante[]>(`${this.apiUrl}/${caseId}/accionantes`, { headers: resourceHeaders('menu.cases') });
  }

  assignAccionante(caseId: number, accionanteId: number): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${caseId}/accionantes/${accionanteId}`,
      {},
      { headers: resourceHeaders('cases.accionantes.add') }
    );
  }

  removeAccionante(caseId: number, accionanteId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${caseId}/accionantes/${accionanteId}`, {
      headers: resourceHeaders('cases.accionantes.remove')
    });
  }

  getAccionanteLogs(caseId: number): Observable<EditLogEntry[]> {
    return this.http.get<EditLogEntry[]>(`${this.apiUrl}/${caseId}/accionantes/logs`, {
      headers: resourceHeaders('menu.cases')
    });
  }
}
