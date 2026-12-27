import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { resourceHeaders } from '../http/resource-header';
import { CaseData, CaseDataRequest } from '../models/case-data.model';
import { EditLogEntry } from '../models/edit-log.model';

@Injectable({ providedIn: 'root' })
export class CaseDataService {
  private readonly apiUrl = `${environment.apiUrl}/case-data`;

  constructor(private readonly http: HttpClient) {}

  listByCase(legalCaseId: number): Observable<CaseData[]> {
    const params = new HttpParams().set('legalCaseId', legalCaseId);
    return this.http.get<CaseData[]>(this.apiUrl, { params, headers: resourceHeaders('menu.cases') });
  }

  listDeleted(legalCaseId: number): Observable<CaseData[]> {
    const params = new HttpParams().set('legalCaseId', legalCaseId);
    return this.http.get<CaseData[]>(`${this.apiUrl}/deleted`, { params, headers: resourceHeaders('menu.cases') });
  }

  create(request: CaseDataRequest): Observable<CaseData> {
    return this.http.post<CaseData>(this.apiUrl, request, { headers: resourceHeaders('cases.data.create') });
  }

  update(id: number, request: CaseDataRequest): Observable<CaseData> {
    return this.http.put<CaseData>(`${this.apiUrl}/${id}`, request, { headers: resourceHeaders('cases.data.update') });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: resourceHeaders('cases.data.delete') });
  }

  listLogs(id: number): Observable<EditLogEntry[]> {
    return this.http.get<EditLogEntry[]>(`${this.apiUrl}/${id}/logs`, { headers: resourceHeaders('menu.cases') });
  }
}
