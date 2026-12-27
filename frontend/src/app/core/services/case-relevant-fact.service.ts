import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { CaseRelevantFact, CaseRelevantFactRequest } from '../models/case-relevant-fact.model';
import { EditLogEntry } from '../models/edit-log.model';

@Injectable({ providedIn: 'root' })
export class CaseRelevantFactService {
  private readonly apiUrl = `${environment.apiUrl}/case-relevant-facts`;

  constructor(private readonly http: HttpClient) {}

  listByCase(legalCaseId: number): Observable<CaseRelevantFact[]> {
    const params = new HttpParams().set('legalCaseId', legalCaseId);
    return this.http.get<CaseRelevantFact[]>(this.apiUrl, { params, headers: resourceHeaders('menu.cases') });
  }

  listDeleted(legalCaseId: number): Observable<CaseRelevantFact[]> {
    const params = new HttpParams().set('legalCaseId', legalCaseId);
    return this.http.get<CaseRelevantFact[]>(`${this.apiUrl}/deleted`, { params, headers: resourceHeaders('menu.cases') });
  }

  create(request: CaseRelevantFactRequest): Observable<CaseRelevantFact> {
    return this.http.post<CaseRelevantFact>(this.apiUrl, request, { headers: resourceHeaders('cases.relevant-facts.create') });
  }

  update(id: number, request: CaseRelevantFactRequest): Observable<CaseRelevantFact> {
    return this.http.put<CaseRelevantFact>(`${this.apiUrl}/${id}`, request, {
      headers: resourceHeaders('cases.relevant-facts.update')
    });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: resourceHeaders('cases.relevant-facts.delete') });
  }

  listLogs(id: number): Observable<EditLogEntry[]> {
    return this.http.get<EditLogEntry[]>(`${this.apiUrl}/${id}/logs`, { headers: resourceHeaders('menu.cases') });
  }
}
