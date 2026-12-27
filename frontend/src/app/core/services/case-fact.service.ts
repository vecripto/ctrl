import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { CaseFact, CaseFactRequest } from '../models/case-fact.model';
import { EditLogEntry } from '../models/edit-log.model';

@Injectable({ providedIn: 'root' })
export class CaseFactService {
  private readonly apiUrl = `${environment.apiUrl}/case-facts`;

  constructor(private readonly http: HttpClient) {}

  listByCase(legalCaseId: number): Observable<CaseFact[]> {
    const params = new HttpParams().set('legalCaseId', legalCaseId);
    return this.http.get<CaseFact[]>(this.apiUrl, { params, headers: resourceHeaders('menu.cases') });
  }

  listDeleted(legalCaseId: number): Observable<CaseFact[]> {
    const params = new HttpParams().set('legalCaseId', legalCaseId);
    return this.http.get<CaseFact[]>(`${this.apiUrl}/deleted`, { params, headers: resourceHeaders('menu.cases') });
  }

  create(request: CaseFactRequest): Observable<CaseFact> {
    return this.http.post<CaseFact>(this.apiUrl, request, { headers: resourceHeaders('cases.facts.create') });
  }

  update(id: number, request: CaseFactRequest): Observable<CaseFact> {
    return this.http.put<CaseFact>(`${this.apiUrl}/${id}`, request, { headers: resourceHeaders('cases.facts.update') });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: resourceHeaders('cases.facts.delete') });
  }

  listLogs(id: number): Observable<EditLogEntry[]> {
    return this.http.get<EditLogEntry[]>(`${this.apiUrl}/${id}/logs`, { headers: resourceHeaders('menu.cases') });
  }
}
